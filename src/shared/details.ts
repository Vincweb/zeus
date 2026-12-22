import type { RepoDetail, RepoStatus } from './repoTypes'

/**
 * Fills in the detail that arrived after the status: a large account is listed at once, and its
 * CI states and counts follow in a second answer.
 */
export const withDetails = (
  repos: RepoStatus[],
  details: Record<string, RepoDetail> | undefined,
) =>
  details === undefined
    ? repos
    : repos.map((repo) => {
        const detail = details[repo.id]
        return detail && !repo.remote.detailed
          ? { ...repo, remote: { ...repo.remote, ...detail, detailed: true } }
          : repo
      })
