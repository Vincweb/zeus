import path from 'path'
import type {
  ArchivedRepo,
  DetailsPayload,
  LocalRepo,
  RemoteRepo,
  RepoStatus,
  StatusPayload,
  ToolStatus,
  Workspace,
} from '../shared/types'
import { isAuditable, readAtlas } from './atlas'
import { readClaudeLink } from './claudeConfig'
import { memoryOf, readClaudeMemory, type MemoryReading } from './claudeMemory'
import { mapLimit } from './exec'
import { tilde } from './folders'
import { KNOWN_FOR_MS, fetchDetails, knownDetail, listOwnerRepos, type ListedRepo } from './github'
import { folderFor, followsRepo, toolsOf, type Home } from './home'
import { findRepos, hasCommit, readLocalRepo } from './local'
import { cloneProtocol, listOwners } from './machine'
import { sortClones, syncOf } from './reconcile'
import { connectCommand, statusCommandFor } from './selfCommand'
import { canOpenTerminal } from './terminal'
import { readTools } from './tools'

/** The folder a clone sits in under the root: `AtelierPerso/Agenda` is in `AtelierPerso`. */
const folderOf = (relativePath: string) => {
  const cut = relativePath.lastIndexOf('/')
  return cut === -1 ? null : relativePath.slice(0, cut)
}

/** How the page names an account: your own is « Perso », an organization keeps its name. */
const toWorkspace = (home: Home, login: string, kind: 'user' | 'org'): Workspace => ({
  login,
  kind,
  label: kind === 'user' ? 'Perso' : login,
  folder: folderFor(home, login),
  hidden: home.config.hiddenOwners.includes(login.toLowerCase()),
  repoNames: [],
  followedRepos: null,
})

const byName = (a: string, b: string) => a.localeCompare(b, 'fr', { sensitivity: 'base' })

/**
 * What a listing offers to follow of an account — what the table could show: an archived
 * repository only when the root shows them or it has a clone — and what the root follows of it.
 * `cloned` are the lowercased ids of the clones found under the root.
 */
const withRepos = (
  home: Home,
  workspace: Workspace,
  listed: ListedRepo[],
  cloned: ReadonlySet<string>,
): Workspace => {
  const only = home.config.followedRepos[workspace.login.toLowerCase()]
  return {
    ...workspace,
    repoNames: listed
      .filter(
        ({ repo }) =>
          home.config.includeArchived ||
          !repo.isArchived ||
          cloned.has(repo.fullName.toLowerCase()),
      )
      .map(({ repo }) => repo.name)
      .sort(byName),
    // A name GitHub no longer lists is not followed: it goes at the next save.
    followedRepos:
      only === undefined
        ? null
        : listed
            .filter(({ repo }) => followsRepo(home, repo.owner, repo.name))
            .map(({ repo }) => repo.name)
            .sort(byName),
  }
}

/**
 * Up to this many repositories, an account is detailed whole and at once. Beyond, only its clones
 * are — what "behind" needs — and the rest is left for a second request, so a large organization
 * does not hold the page for ten seconds.
 */
const DETAILED_AT_ONCE = 60

type Listed = {
  home: Home
  /** The accounts, without what can be followed of them: that depends on the clones too. */
  workspaces: Workspace[]
  /** Everything GitHub lists for each followed account, by login. */
  listings: ReadonlyMap<string, ListedRepo[]>
  /** The repositories the root follows — and only those: nothing is asked about the others. */
  listed: ListedRepo[]
  /** Lowercased ids of what GitHub lists for a followed account that the root does not follow. */
  leftOut: Set<string>
  readable: Set<string>
  warnings: string[]
}

/** The accounts `gh` can see and what GitHub lists for those a root follows. No detail yet. */
const listFleet = async (home: Home, githubMaxAgeMs: number): Promise<Listed> => {
  const owners = await listOwners(githubMaxAgeMs > 0 ? KNOWN_FOR_MS : 0)
  const warnings = owners.error ? [`GitHub did not answer: ${owners.error}`] : []
  const workspaces = owners.owners.map(({ login, kind }) => toWorkspace(home, login, kind))
  const answers = new Map(
    await Promise.all(
      workspaces
        .filter((workspace) => !workspace.hidden)
        .map(
          async (workspace) =>
            [workspace.login, await listOwnerRepos(workspace.login, githubMaxAgeMs)] as const,
        ),
    ),
  )
  const readable = new Set<string>()
  const listed: ListedRepo[] = []
  const leftOut = new Set<string>()
  const listings = new Map<string, ListedRepo[]>()
  for (const [login, { owner, listed: ofOwner, error }] of answers) {
    listings.set(login, ofOwner)
    if (error) warnings.push(`GitHub, for ${owner}: ${error}`)
    // A listing that came back, even cut short, is enough to sort the clones on.
    if (ofOwner.length > 0 || !error) readable.add(owner.toLowerCase())
    for (const entry of ofOwner) {
      if (followsRepo(home, entry.repo.owner, entry.repo.name)) listed.push(entry)
      else leftOut.add(entry.repo.fullName.toLowerCase())
    }
  }
  return { home, workspaces, listings, listed, leftOut, readable, warnings }
}

/** A repository with its detail filled in when it is known, blank and marked so when it is not. */
const withDetail = ({ nodeId, repo }: ListedRepo): RemoteRepo => {
  const detail = knownDetail(nodeId, KNOWN_FOR_MS)
  return detail ? { ...repo, ...detail, detailed: true } : repo
}

/** The clone of each followed repository that has one, by the repository's lowercased id. */
type Clones = ReadonlyMap<string, LocalRepo>

/**
 * What the table shows, and what is only listed at the end of the page with what the listing
 * already says of it. An archived repository still shows when it has a clone: that folder is yours
 * to tidy.
 */
const splitArchived = (home: Home, listed: ListedRepo[], clones: Clones) => {
  const isShown = ({ repo }: ListedRepo) =>
    home.config.includeArchived || !repo.isArchived || clones.has(repo.fullName.toLowerCase())
  const archived = listed
    .filter((entry) => !isShown(entry))
    .map(({ repo }): ArchivedRepo => ({
      id: repo.fullName,
      workspace: repo.owner,
      name: repo.name,
      description: repo.description,
      url: repo.url,
      language: repo.language,
      isPrivate: repo.isPrivate,
      pushedAt: repo.pushedAt,
    }))
    .sort((a, b) => byName(a.name, b.name))
  return { shown: listed.filter(isShown), archived }
}

/**
 * The node ids whose detail is asked of GitHub now: every repository of a small account, the
 * clones of a large one — all of them when the status must be `complete`.
 */
const toDetail = (
  shown: ListedRepo[],
  clones: Clones,
  { githubMaxAgeMs, complete }: { githubMaxAgeMs: number; complete: boolean },
): string[] => {
  const size = new Map<string, number>()
  for (const { repo } of shown) size.set(repo.owner, (size.get(repo.owner) ?? 0) + 1)
  const isWanted = ({ repo }: ListedRepo) =>
    complete ||
    (size.get(repo.owner) ?? 0) <= DETAILED_AT_ONCE ||
    clones.has(repo.fullName.toLowerCase())
  // A fresh read asks again; otherwise what was read a moment ago will do.
  const isStale = (nodeId: string) =>
    githubMaxAgeMs === 0 || knownDetail(nodeId, KNOWN_FOR_MS) === null
  return shown.flatMap((entry) =>
    entry.nodeId !== null && isWanted(entry) && isStale(entry.nodeId) ? [entry.nodeId] : [],
  )
}

/** Each repository beside its clone, and how the two compare. What the tools say comes after. */
const readRepos = async (shown: ListedRepo[], clones: Clones): Promise<RepoStatus[]> => {
  const repos = await mapLimit(shown, 8, async (entry): Promise<RepoStatus> => {
    const remote = withDetail(entry)
    const local = clones.get(remote.fullName.toLowerCase()) ?? null
    const remoteHasNew =
      local !== null && remote.headOid !== null && !(await hasCommit(local.path, remote.headOid))
    return {
      id: remote.fullName,
      remote,
      local,
      sync: syncOf(local, remoteHasNew),
      remoteHasNew,
      workspace: remote.owner,
      group: local ? folderOf(local.relativePath) : null,
      atlas: null,
      auditable: false,
      claudeMemory: null,
    }
  })
  return repos.sort((a, b) => byName(a.remote.name, b.remote.name))
}

/**
 * What the tools left behind in each clone, read as it is (see CLAUDE.md, « Frontière »): the score
 * code-atlas recorded, what claude-context-viewer finds wrong in its Claude Code memory. Filled in
 * on the repositories; what comes back is where each tool is in place.
 */
const addToolResults = (home: Home, repos: RepoStatus[], memory: MemoryReading): ToolStatus[] => {
  const tools = readTools(toolsOf(home), repos)
  for (const repo of repos) {
    if (!repo.local) continue
    repo.atlas = readAtlas(repo.local.path)
    repo.auditable = isAuditable(repo.local.path, repo.atlas)
    repo.claudeMemory = memoryOf(memory, repo.local.path)
  }
  return tools
}

/** The root itself, and what this machine lets one do from it. */
const describeRoot = (
  home: Home,
  version: string,
  {
    workspaces,
    locals,
    protocol,
  }: { workspaces: Workspace[]; locals: LocalRepo[]; protocol: 'ssh' | 'https' },
): StatusPayload['home'] => {
  // Where a new clone may go besides its account's folder: the root, and every folder that
  // already holds one.
  const folders = new Set([''])
  for (const local of locals) {
    const folder = folderOf(local.relativePath)
    if (folder !== null) folders.add(folder)
  }
  return {
    root: home.root,
    label: tilde(home.root),
    name: path.basename(home.root),
    login: workspaces.find((workspace) => workspace.kind === 'user')?.login ?? null,
    folders: [...folders].sort(),
    cloneProtocol: protocol,
    statusCommand: statusCommandFor(home.root),
    claude: { ...readClaudeLink(home.root), connectCommand: connectCommand() },
    terminal: canOpenTerminal(),
    version,
  }
}

/**
 * The whole picture of a root: the accounts `gh` can see — each one a workspace —, what GitHub
 * lists for them, what git says of the clones under the root, and how the two line up. Nothing of
 * it is configured: who you are, what you own and what is cloned are all read where they live.
 *
 * `complete` waits for the detail of every repository; without it, a large account is detailed
 * only where it is cloned, and `collectDetails` brings the rest.
 */
export const collectStatus = async (
  home: Home,
  version = '',
  { githubMaxAgeMs = 0, complete = false }: { githubMaxAgeMs?: number; complete?: boolean } = {},
): Promise<StatusPayload> => {
  // Asked at once, beside GitHub: it reads only `~/.claude`, and takes a moment on a large one.
  const memory = readClaudeMemory()
  const [fleet, locals, protocol] = await Promise.all([
    listFleet(home, githubMaxAgeMs),
    mapLimit(findRepos(home.root, home.config.scanDepth), 8, (dir) =>
      readLocalRepo(home.root, dir),
    ),
    cloneProtocol(),
  ])
  const { listings, listed, leftOut, warnings, readable } = fleet
  const cloned = new Set(locals.flatMap((local) => local.githubId ?? []))
  const workspaces = fleet.workspaces.map((workspace) => {
    const listing = listings.get(workspace.login)
    return listing ? withRepos(home, workspace, listing, cloned) : workspace
  })
  const followed = workspaces.filter((workspace) => !workspace.hidden)

  const remotes = new Map<string, RemoteRepo>()
  for (const { repo } of listed) remotes.set(repo.fullName.toLowerCase(), repo)
  const { clones, orphans } = sortClones(locals, {
    remotes,
    followed: new Set(followed.map((workspace) => workspace.login.toLowerCase())),
    readable,
    leftOut,
  })

  const { shown, archived } = splitArchived(home, listed, clones)
  const failed = await fetchDetails(toDetail(shown, clones, { githubMaxAgeMs, complete }))
  if (failed > 0) {
    warnings.push(`GitHub: details unreadable for ${failed} repos (CI, PRs, last commit)`)
  }
  const repos = await readRepos(shown, clones)

  const reading = await memory
  if (!reading.read && reading.warning) warnings.push(reading.warning)
  const tools = addToolResults(home, repos, reading)

  return {
    generatedAt: new Date().toISOString(),
    home: describeRoot(home, version, { workspaces, locals, protocol }),
    workspaces,
    repos,
    orphans,
    tools,
    archived,
    pendingDetails: repos.filter((repo) => !repo.remote.detailed && !repo.remote.isArchived).length,
    claudeMemoryRead: reading.read,
    warnings,
  }
}

/**
 * The detail a status left for later: every followed repository that is neither archived nor
 * detailed yet. Slow on a large organization — which is why it is its own request, answered while
 * the page is already on screen.
 */
export const collectDetails = async (home: Home): Promise<DetailsPayload> => {
  // The listing may be a few minutes old: it was read for the status this follows.
  const { listed } = await listFleet(home, KNOWN_FOR_MS)
  const pending = listed.filter(
    ({ nodeId, repo }) =>
      nodeId !== null && !repo.isArchived && knownDetail(nodeId, KNOWN_FOR_MS) === null,
  )
  const failed = await fetchDetails(pending.flatMap(({ nodeId }) => nodeId ?? []))
  const details: DetailsPayload['details'] = {}
  for (const { nodeId, repo } of pending) {
    const detail = knownDetail(nodeId, KNOWN_FOR_MS)
    if (detail) details[repo.fullName] = detail
  }
  return { details, failed }
}
