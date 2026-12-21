import type { ArchivedRepo, Orphan, RepoDetail, RepoStatus, Workspace } from './repoTypes'
import type { ToolStatus, ToolVersion, ZeusVersion } from './toolTypes'

/**
 * The contract between the server and the page: what each route answers. What a repository and a
 * tool are is said beside, and taken from here like the rest.
 */
export type * from './repoTypes'
export type * from './toolTypes'

export type ToolVersionsPayload = {
  versions: Record<string, ToolVersion>
  /** Null when the running version is unknown, or npm did not answer. */
  zeus: ZeusVersion | null
}

export type RunState = 'running' | 'ok' | 'failed' | 'stopped'

/**
 * One entry of the journal the page's server keeps: its own lines, an action with the commands it
 * ran, or a tool started from the page. It lives in that server's memory and goes with it.
 */
export type JournalEntry = {
  id: number
  kind: 'zeus' | 'action' | 'tool'
  title: string
  /** The command line, for a tool; the last one run, for an action. */
  command: string | null
  /** Where it runs: a clone's path from the root, or the root itself. */
  where: string | null
  /** For a tool started from the page: which one. */
  toolId: string | null
  startedAt: string
  endedAt: string | null
  state: RunState
  /** A local page the tool announced, to open. */
  url: string | null
  /** How many lines were written so far, including those no longer kept. */
  lines: number
  lastLine: string | null
}

export type JournalPayload = { entries: JournalEntry[] }

/** The lines of one entry from `from` on, numbered from its first line ever written. */
export type JournalLines = { id: number; from: number; total: number; lines: string[] }

export type ClaudeLink = {
  /** A session opened on the root gets the Zeus server. */
  connected: boolean
  /**
   * Where it is declared: the root's `.mcp.json` (project), or `~/.claude.json` for this folder
   * (local) or for every folder (user).
   */
  scope: 'project' | 'local' | 'user' | null
  /**
   * A folder above the root whose `.mcp.json` declares it — which a session opened on the root
   * does not read. Said with `~`, when there is one and nothing else connects the root.
   */
  declaredAbove: string | null
  /** The command that declares it for every session (`-s user`): typed anywhere, no file left. */
  connectCommand: string
}

/** The parent folder Zeus works in: the one that holds `.zeus/`, with the clones beneath it. */
export type HomeInfo = {
  /** Absolute path. Never stored anywhere: it is wherever `.zeus/` happens to be. */
  root: string
  /** The same, as people write it: `~/Documents/…`. */
  label: string
  /** Its last folder: the name people call it by. */
  name: string
  /** The GitHub account `gh` is signed in as. Null when signed out. */
  login: string | null
  /** The folders under the root that already hold clones. */
  folders: string[]
  /** How new clones are fetched on this machine: ssh when GitHub knows a key here. */
  cloneProtocol: 'ssh' | 'https'
  /** The command that prints this status as a table, for an agent without the MCP tools. */
  statusCommand: string
  claude: ClaudeLink
  /** A click can open a terminal on this machine — Terminal.app, so macOS only for now. */
  terminal: boolean
  version: string
}

export type StatusPayload = {
  generatedAt: string
  home: HomeInfo
  /** Every account `gh` can see, the hidden ones included, so the page can offer them back. */
  workspaces: Workspace[]
  repos: RepoStatus[]
  orphans: Orphan[]
  tools: ToolStatus[]
  /** Archived repositories left out of `repos`, listed at the end of the page for the record. */
  archived: ArchivedRepo[]
  /** Repositories listed but not detailed yet: their CI and counts are still to come. */
  pendingDetails: number
  /** claude-context-viewer was asked about the memory: a clone without problems has none. */
  claudeMemoryRead: boolean
  /** What could not be read: an account GitHub refused, a signed-out gh. */
  warnings: string[]
}

/** The details that were still to come, by repository id. */
export type DetailsPayload = { details: Record<string, RepoDetail>; failed: number }

export type ActionOutcome =
  | 'cloned'
  /** Fast-forwarded to the upstream. */
  | 'updated'
  | 'up-to-date'
  /** Fetched, but tracked files are modified, so the branch was left where it was. */
  | 'fetched-dirty'
  | 'fetched-no-upstream'
  /** Fetched, but the branch and its upstream each hold commits the other lacks. */
  | 'diverged'
  /** Put back on its default branch. */
  | 'switched'
  /** code-atlas recorded its first baseline in the clone. */
  | 'audited'
  | 'failed'

export type ActionResult = {
  id: string
  ok: boolean
  outcome: ActionOutcome
  /** One line for the page, in French. */
  message: string
}

/** A parent folder offered on the welcome page. */
export type HomeCandidate = {
  /** Absolute path — the handle the page puts in the URL. */
  root: string
  label: string
  name: string
  /** Why it cannot be opened, when it cannot. */
  error: string | null
  /** The one Zeus was started in, or beneath. */
  isLaunch: boolean
}

/** A folder that could become a root: what stands there today. */
export type SetupTarget = {
  dir: string
  label: string
  exists: boolean
  /** It already holds a `.zeus/`. */
  isHome: boolean
  /** A folder above it is already a root, which makes this one part of that fleet. */
  insideHome: string | null
  /** How many git folders a scan finds beneath it. */
  clones: number
}

export type HomesPayload = {
  /** The root Zeus was started in or beneath, when there is one. */
  launch: string | null
  candidates: HomeCandidate[]
  /** The folder Zeus was started in: the natural place for a new root. */
  here: SetupTarget
  version: string
}

/** What Zeus needs from the machine, checked before anything is created. */
export type MachineCheck = {
  git: { ok: boolean; version: string | null }
  gh: { ok: boolean; version: string | null }
  /** The GitHub account `gh` is signed in as. Null when signed out, or without gh. */
  login: string | null
  /** Why the account could not be read, in gh's own words. */
  loginError: string | null
  /** Whether `ssh git@github.com` authenticates without asking anything. */
  ssh: boolean
  /** How new clones are fetched here: ssh when it works, https through gh otherwise. */
  protocol: 'ssh' | 'https'
  platform: string
}

export type Owner = { login: string; kind: 'user' | 'org' }

export type OwnersPayload = { owners: Owner[]; error: string | null }
