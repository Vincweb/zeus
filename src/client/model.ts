import type { RepoStatus, Workspace } from '../shared/types'
import { hasFailingCi, isAhead, isBehind, isDirty } from '../shared/triage'

/** How many repositories GitHub lists for an account that the root does not follow. */
export const leftOutOf = (workspace: Workspace) => {
  if (workspace.followedRepos === null) return 0
  const followed = new Set(workspace.followedRepos)
  return workspace.repoNames.filter((name) => !followed.has(name)).length
}

/** What the filters above the table narrow it to. */
export type Filter = 'all' | 'to-clone' | 'behind' | 'dirty' | 'ahead' | 'ci'

const TESTS: Record<Filter, (repo: RepoStatus) => boolean> = {
  all: () => true,
  'to-clone': (repo) => repo.local === null,
  behind: isBehind,
  dirty: isDirty,
  ahead: isAhead,
  ci: hasFailingCi,
}

export const countsOf = (repos: RepoStatus[]) => ({
  all: repos.length,
  cloned: repos.filter((repo) => repo.local !== null).length,
  'to-clone': repos.filter(TESTS['to-clone']).length,
  behind: repos.filter(isBehind).length,
  dirty: repos.filter(isDirty).length,
  ahead: repos.filter(isAhead).length,
  ci: repos.filter(TESTS.ci).length,
})

export type Counts = ReturnType<typeof countsOf>

/** The repositories of one account — or all of them, for no account. */
export const ofWorkspace = (repos: RepoStatus[], workspace: string | null) =>
  workspace === null ? repos : repos.filter((repo) => repo.workspace === workspace)

/** A search matches the name, the description, the language or the folder — any of its words. */
export const select = (repos: RepoStatus[], filter: Filter, search: string) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  return repos.filter((repo) => {
    if (!TESTS[filter](repo)) return false
    const haystack = [
      repo.remote.name,
      repo.remote.description,
      repo.remote.language ?? '',
      repo.local?.relativePath ?? '',
      repo.workspace,
    ]
      .join(' ')
      .toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
