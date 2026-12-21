import path from 'path'
import type { RepoStatus, StatusPayload, ToolVersion, ZeusVersion } from '../../shared/types'
import type { FleetFilter } from './tools'

/**
 * Why a clone should not be worked in as it is — the things a person would want to know before a
 * session is opened on it. Empty when it is ready.
 */
export const notReadyBecause = (repo: RepoStatus): string[] => {
  const local = repo.local
  if (!local) return ['not cloned on this machine']
  const reasons: string[] = []
  if (local.branch === null) reasons.push('HEAD is detached')
  if (repo.sync === 'behind') reasons.push('GitHub has commits this clone lacks: update it first')
  if (repo.sync === 'diverged') {
    reasons.push('the branch and its upstream have diverged: to settle by hand')
  }
  if (local.dirtyFiles > 0) {
    reasons.push(`${local.dirtyFiles} uncommitted file${local.dirtyFiles > 1 ? 's' : ''}`)
  }
  return reasons
}

const needsAttention = (repo: RepoStatus) =>
  repo.sync === 'behind' ||
  repo.sync === 'diverged' ||
  (repo.local?.dirtyFiles ?? 0) > 0 ||
  (repo.local?.ahead ?? 0) > 0 ||
  repo.remote.ci === 'failure'

const KEEP: Record<FleetFilter, (repo: RepoStatus) => boolean> = {
  all: () => true,
  attention: needsAttention,
  cloned: (repo) => repo.local !== null,
  'to-clone': (repo) => repo.local === null,
  behind: (repo) => repo.sync === 'behind' || repo.sync === 'diverged',
  dirty: (repo) => (repo.local?.dirtyFiles ?? 0) > 0,
  ahead: (repo) => (repo.local?.ahead ?? 0) > 0,
  'ci-failing': (repo) => repo.remote.ci === 'failure',
  'claude-memory': (repo) => (repo.claudeMemory?.issues ?? 0) > 0,
}

const count = (repos: RepoStatus[], keep: (repo: RepoStatus) => boolean) =>
  repos.filter(keep).length

/** One repository as a line of the fleet: enough to choose, with the path to act. */
const line = (repo: RepoStatus) => ({
  id: repo.id,
  workspace: repo.workspace,
  path: repo.local?.path ?? null,
  branch: repo.local?.branch ?? null,
  sync: repo.sync,
  behind: repo.local?.behind ?? null,
  ahead: repo.local?.ahead ?? null,
  uncommittedFiles: repo.local?.dirtyFiles ?? null,
  // Null while GitHub has not been asked: a repository of a large account that is not cloned.
  ci: repo.remote.detailed ? repo.remote.ci : null,
  openPullRequests: repo.remote.detailed ? repo.remote.openPullRequests : null,
  ready: notReadyBecause(repo).length === 0,
  // The score code-atlas recorded in the clone — its baseline — when it is set up there.
  ...(repo.atlas ? { codeAtlasScore: repo.atlas.score?.overall ?? null } : {}),
  // What claude-context-viewer finds wrong in the clone's Claude Code memory, when it finds any.
  ...(repo.claudeMemory ? { claudeMemoryIssues: repo.claudeMemory.issues } : {}),
})

/**
 * The fleet as the `fleet` tool answers it. `repos` is the scope — the whole fleet, or one
 * workspace — which the counts are about; the filter and the search then narrow what is listed.
 */
export const fleetView = (
  status: StatusPayload,
  repos: RepoStatus[],
  { filter = 'all', search }: { filter?: FleetFilter; search?: string },
) => {
  const words = (search ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  const shown = repos.filter((repo) => {
    if (!KEEP[filter](repo)) return false
    const haystack = [
      repo.remote.name,
      repo.remote.description,
      repo.remote.language ?? '',
      repo.local?.relativePath ?? '',
    ]
      .join(' ')
      .toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
  return {
    root: status.home.root,
    workspaces: status.workspaces
      .filter((workspace) => !workspace.hidden)
      .map((workspace) => workspace.login),
    counts: {
      followed: repos.length,
      cloned: count(repos, KEEP.cloned),
      toClone: count(repos, KEEP['to-clone']),
      behind: count(repos, KEEP.behind),
      withUncommittedFiles: count(repos, KEEP.dirty),
      withUnpushedCommits: count(repos, KEEP.ahead),
      ciFailing: count(repos, KEEP['ci-failing']),
      // Repositories whose CI and counts GitHub was not asked for: `ciFailing` says nothing of them.
      ciNotRead: count(repos, (repo) => !repo.remote.detailed && !repo.remote.isArchived),
      // Null when claude-context-viewer was not there to ask: then nothing is known of it.
      withClaudeMemoryIssues: status.claudeMemoryRead ? count(repos, KEEP['claude-memory']) : null,
    },
    shown: shown.length,
    repos: shown.map(line),
    ...(status.warnings.length > 0 ? { warnings: status.warnings } : {}),
  }
}

/** One repository as the `repo` tool answers it. */
export const repoView = (status: StatusPayload, repo: RepoStatus) => {
  const reasons = notReadyBecause(repo)
  return {
    id: repo.id,
    workspace: repo.workspace,
    sync: repo.sync,
    remoteHasNew: repo.remoteHasNew,
    ready: reasons.length === 0,
    ...(reasons.length > 0 ? { notReadyBecause: reasons } : {}),
    clone: repo.local && {
      path: repo.local.path,
      relativePath: repo.local.relativePath,
      branch: repo.local.branch,
      upstream: repo.local.upstream,
      ahead: repo.local.ahead,
      behind: repo.local.behind,
      uncommittedFiles: repo.local.dirtyFiles,
      modifiedTrackedFiles: repo.local.modifiedFiles,
      lastCommitAt: repo.local.lastCommitAt,
      hasClaudeMd: repo.local.hasClaudeMd,
      hasCi: repo.local.hasCi,
    },
    github: {
      url: repo.remote.url,
      description: repo.remote.description,
      language: repo.remote.language,
      private: repo.remote.isPrivate,
      archived: repo.remote.isArchived,
      defaultBranch: repo.remote.defaultBranch,
      lastCommitOnDefaultBranchAt: repo.remote.headCommittedAt,
      lastPushAt: repo.remote.pushedAt,
      ci: repo.remote.ci,
      openPullRequests: repo.remote.openPullRequests,
      openIssues: repo.remote.openIssues,
    },
    tools: status.tools.filter((tool) => tool.repos.includes(repo.id)).map((tool) => tool.id),
    // What code-atlas recorded here: a reference accepted at `recordedAt`, not a measure of now.
    codeAtlas: repo.atlas && {
      score: repo.atlas.score?.overall ?? null,
      recordedAt: repo.atlas.score?.savedAt ?? null,
      families: repo.atlas.score?.families ?? [],
    },
    // No score recorded yet in an npm project: \`audit\` can record the first one.
    codeAtlasAuditable: repo.auditable,
    // What claude-context-viewer finds wrong in the Claude Code memory of the clone, and the
    // command that lists it file by file. Null when the tool was not there to ask.
    claudeMemory:
      repo.local && status.claudeMemoryRead
        ? {
            issues: repo.claudeMemory?.issues ?? 0,
            byKind: repo.claudeMemory?.kinds ?? {},
            ...(repo.claudeMemory
              ? { details: `claude-context-viewer memory ${repo.local.path}` }
              : {}),
          }
        : null,
  }
}

/** The parent folder as the `home` tool answers it. */
export const homeView = (
  status: StatusPayload,
  versions: Record<string, ToolVersion> = {},
  zeus: ZeusVersion | null = null,
) => ({
  root: status.home.root,
  signedInAs: status.home.login,
  cloneProtocol: status.home.cloneProtocol,
  workspaces: status.workspaces.map((workspace) => ({
    login: workspace.login,
    kind: workspace.kind,
    followed: !workspace.hidden,
    newClonesGoTo: path.join(status.home.root, workspace.folder),
    repositories: workspace.hidden
      ? null
      : status.repos.filter((repo) => repo.workspace === workspace.login).length,
    // What GitHub lists for it that this root does not follow, and so `fleet` never shows.
    repositoriesLeftOut: workspace.hidden
      ? null
      : workspace.followedRepos === null
        ? 0
        : workspace.repoNames.filter((name) => !workspace.followedRepos?.includes(name)).length,
    // Read-only on GitHub and not cloned here, so `fleet` leaves them out: named for the record.
    archived: workspace.hidden
      ? null
      : status.archived
          .filter((archived) => archived.workspace === workspace.login)
          .map((archived) => archived.name),
  })),
  archivedNotListed: status.archived.length,
  tools: status.tools.map((tool) => ({
    id: tool.id,
    scope: tool.scope,
    installed: tool.installed,
    version: versions[tool.id]?.installed ?? tool.version,
    // Machine tools and plugins only: a project's tool is kept current by that project.
    ...(versions[tool.id]
      ? { latestVersion: versions[tool.id]?.latest, upToDate: !versions[tool.id]?.outdated }
      : {}),
    inPlaceIn: tool.repos,
    ...(tool.run ? { run: tool.run } : {}),
    // What `install` would run, and — for a tool that lives in a project — where it could.
    ...(tool.installCommands.length > 0 ? { install: tool.installCommands } : {}),
    ...(tool.installable.length > 0 ? { installableIn: tool.installable } : {}),
  })),
  otherGitFolders: status.orphans.map(({ repo, reason }) => ({
    path: repo.path,
    reason,
    ...(repo.githubId ? { github: repo.githubId } : {}),
    uncommittedFiles: repo.dirtyFiles,
  })),
  // Asked with the tools' versions. This server keeps the version it started with: Claude Code
  // starts it again (a new session, or a reconnection) to take a later one. `via` says whether the
  // command installs it, or is itself a start of the page — which does not end.
  ...(zeus
    ? {
        zeus: {
          version: zeus.installed,
          latestVersion: zeus.latest,
          upToDate: !zeus.outdated,
          ...(zeus.upgrade ? { upgrade: zeus.upgrade } : {}),
        },
      }
    : {}),
  ...(status.warnings.length > 0 ? { warnings: status.warnings } : {}),
})
