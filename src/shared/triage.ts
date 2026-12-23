import type { RepoStatus } from './repoTypes'

/**
 * What there is to do about a repository — the one reading of it the page and the MCP server
 * share: « behind », « dirty », « to push » and « failing CI » mean the same thing in a table and in
 * an agent's answer. The MCP filter `attention` keeps whatever needs a look, cloned or not; the
 * page's first pile is narrower — what is to handle on this machine, so clones only (`triageOf`).
 */

/** GitHub holds commits this clone lacks, whether or not the clone has some of its own. */
export const isBehind = (repo: RepoStatus) => repo.sync === 'behind' || repo.sync === 'diverged'

export const isDirty = (repo: RepoStatus) => (repo.local?.dirtyFiles ?? 0) > 0

export const isAhead = (repo: RepoStatus) => (repo.local?.ahead ?? 0) > 0

export const hasFailingCi = (repo: RepoStatus) => repo.remote.ci === 'failure'

/**
 * Whether « Update » has something to bring: GitHub holds commits this clone lacks. A clone that is
 * up to date, that diverged — to settle by hand — or whose branch follows nothing has none.
 */
export const needsUpdate = (repo: RepoStatus) => repo.local !== null && repo.sync === 'behind'

/** Something to look at: behind or diverged, uncommitted files, unpushed commits, a failing CI. */
export const needsAttention = (repo: RepoStatus) =>
  isBehind(repo) || isDirty(repo) || isAhead(repo) || hasFailingCi(repo)

/** The three piles of a fleet, in the order they are shown. */
export const TRIAGE_GROUPS = ['attention', 'current', 'uncloned'] as const

export type TriageGroup = (typeof TRIAGE_GROUPS)[number]

/**
 * The pile a repository belongs to. Only a clone can be « to handle »: there is nothing to do here
 * about a repository that is not on this machine, whatever its CI says — and the CI of such a
 * repository may not have been read yet (a large account is detailed after it is listed), so
 * counting it would move rows from one pile to another while the page is being read.
 */
export const triageOf = (repo: RepoStatus): TriageGroup =>
  repo.local === null ? 'uncloned' : needsAttention(repo) ? 'attention' : 'current'

/** What there can be to handle about a clone, the most pressing first. */
export const CONCERNS = ['update', 'diverged', 'dirty', 'ahead', 'ci'] as const

export type Concern = (typeof CONCERNS)[number]

/**
 * The first thing to handle about a repository: what one click settles, then what is to settle by
 * hand, then what is only to know. Null when there is nothing.
 */
export const concernOf = (repo: RepoStatus): Concern | null =>
  needsUpdate(repo)
    ? 'update'
    : repo.sync === 'diverged'
      ? 'diverged'
      : isDirty(repo)
        ? 'dirty'
        : isAhead(repo)
          ? 'ahead'
          : hasFailingCi(repo)
            ? 'ci'
            : null

/** Among what is to handle: the order of its first concern. */
const urgency = (repo: RepoStatus) => {
  const concern = concernOf(repo)
  return concern === null ? CONCERNS.length : CONCERNS.indexOf(concern)
}

/**
 * A fleet in its piles, the empty ones left out. What is to handle comes sorted by what is the
 * quickest to settle; the other piles keep the order they came in.
 */
export const triage = (repos: RepoStatus[]) =>
  TRIAGE_GROUPS.map((group) => {
    const members = repos.filter((repo) => triageOf(repo) === group)
    return {
      group,
      repos:
        group === 'attention'
          ? members
              .map((repo, index) => ({ repo, index }))
              .sort((a, b) => urgency(a.repo) - urgency(b.repo) || a.index - b.index)
              .map(({ repo }) => repo)
          : members,
    }
  }).filter(({ repos: members }) => members.length > 0)

/** How many clones a fleet has, and how many are to handle — whole at the first read. */
export const attentionCounts = (repos: RepoStatus[]) => {
  const clones = repos.filter((repo) => repo.local !== null)
  return { clones: clones.length, attention: clones.filter(needsAttention).length }
}
