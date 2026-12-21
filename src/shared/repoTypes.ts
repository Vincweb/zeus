/** How the last commit of the default branch fared in CI, as GitHub rolls it up. */
export type CiState = 'success' | 'failure' | 'pending' | 'none'

/** A repository as GitHub describes it. */
export type RemoteRepo = {
  /** `owner/name`, in GitHub's own casing. */
  fullName: string
  owner: string
  name: string
  description: string
  url: string
  sshUrl: string
  isPrivate: boolean
  isArchived: boolean
  isFork: boolean
  language: string | null
  /** The last push to any branch — a pull request branch counts. */
  pushedAt: string | null
} & RepoDetail & {
    /**
     * Whether the detail below is GitHub's answer or a blank still to be filled. Listing an
     * account is quick; its detail is not, so a large organization is shown first and detailed
     * after.
     */
    detailed: boolean
  }

/** What GitHub has to work out for a repository, rather than merely look up. */
export type RepoDetail = {
  /** Its name alone doubles the time an account takes to list, so it comes with the detail. */
  defaultBranch: string | null
  /** The commit at the tip of the default branch, which is what "behind" is judged on. */
  headOid: string | null
  headCommittedAt: string | null
  ci: CiState
  openPullRequests: number
  openIssues: number
}

/** A git checkout found under the root. */
export type LocalRepo = {
  /** Absolute path. */
  path: string
  /** Path from the root, the way the page names a clone. */
  relativePath: string
  remoteUrl: string | null
  /** `owner/name` of the origin remote, lowercased, when it points at GitHub. */
  githubId: string | null
  /** Null on a detached HEAD. */
  branch: string | null
  upstream: string | null
  /** Against the upstream as of the last fetch. Null without an upstream. */
  ahead: number | null
  behind: number | null
  /** Every path `git status` lists, untracked files included. */
  dirtyFiles: number
  /** The same without untracked files: what a fast-forward must not run over. */
  modifiedFiles: number
  headOid: string | null
  lastCommitAt: string | null
  hasClaudeMd: boolean
  hasCi: boolean
}

export type SyncState =
  | 'not-cloned'
  | 'up-to-date'
  | 'behind'
  | 'ahead'
  | 'diverged'
  /** A clone whose branch follows nothing, so there is nothing to compare with. */
  | 'no-upstream'

/**
 * A workspace is a GitHub account: yours, or an organization you belong to. Nothing sorts
 * repositories into workspaces but GitHub itself — a repository is in the workspace of the
 * account that owns it, and there is no second organization to keep in step with the first.
 */
export type Workspace = {
  login: string
  kind: 'user' | 'org'
  /** How the page names it: « Perso » for your own account, the login for an organization. */
  label: string
  /** The folder under the root that new clones of its repositories go to. */
  folder: string
  /** Left out of the fleet by the config of this root. */
  hidden: boolean
  /**
   * What can be followed of it: the names of the repositories GitHub lists for it, archived ones
   * only when the root shows them. Empty for an account left out, which GitHub is not asked about.
   */
  repoNames: string[]
  /** The ones this root follows, when not all of them. Null: every one, those to come included. */
  followedRepos: string[] | null
}

/** One followed repository: GitHub's side, the clone when there is one, and how they compare. */
export type RepoStatus = {
  /** `owner/name`, in GitHub's casing. The only handle the page sends back for an action. */
  id: string
  remote: RemoteRepo
  local: LocalRepo | null
  sync: SyncState
  /** GitHub's default branch holds a commit this clone has never fetched. */
  remoteHasNew: boolean
  /** The login of the account that owns it: its workspace. */
  workspace: string
  /** The folder the clone sits in under the root, when it sits in one. */
  group: string | null
  /** code-atlas in this clone: null when it is not set up here, with its recorded score if any. */
  atlas: { score: AtlasScore | null } | null
  /**
   * A clone where code-atlas has recorded no score yet, and could: an npm project. The page offers
   * its first audit there.
   */
  auditable: boolean
  /**
   * What claude-context-viewer finds wrong in the Claude Code memory of this clone: null when it
   * finds nothing, or was not there to ask (`StatusPayload.claudeMemoryRead`).
   */
  claudeMemory: ClaudeMemory | null
}

/** The problems claude-context-viewer counted in a project's memory — read as it reports them. */
export type ClaudeMemory = {
  issues: number
  /** Files in the memory folder, when it said. */
  files: number | null
  /** Problems by kind, in its own words: `broken-link`, `orphan`, `no-type`… */
  kinds: Record<string, number>
}

/**
 * The score code-atlas recorded for a project — its baseline, written when the state of the code
 * was accepted. A reference, not a measure taken now.
 */
export type AtlasScore = {
  /** Out of 100. */
  overall: number
  savedAt: string | null
  families: { family: string; score: number }[]
}

export type OrphanReason =
  /** No `origin` remote at all. */
  | 'no-remote'
  /** An origin that is not on GitHub. */
  | 'not-github'
  /** A GitHub origin under an account that is not followed: someone else's, or one left out. */
  | 'other-account'
  /** A GitHub origin under a followed account, which GitHub no longer lists: renamed, or gone. */
  | 'unknown-repo'
  /** The repository of a followed account that this root does not follow. */
  | 'not-followed'
  /** A second checkout of a repository already matched to another folder. */
  | 'duplicate'

/**
 * An archived repository the table leaves out: read-only on GitHub and not cloned here. All of it
 * comes with the listing of its account — nothing more is asked of GitHub for it.
 */
export type ArchivedRepo = {
  /** `owner/name`, in GitHub's casing. */
  id: string
  workspace: string
  name: string
  description: string
  url: string
  language: string | null
  isPrivate: boolean
  /** The last push to any branch. */
  pushedAt: string | null
}

/** A git folder under the root that is not the clone of a followed repository. */
export type Orphan = { repo: LocalRepo; reason: OrphanReason }
