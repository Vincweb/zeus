import type { LocalRepo, Orphan, RemoteRepo, SyncState } from '../shared/types'
import { ownerOf } from './remoteUrl'

/**
 * How a clone compares with GitHub. `remoteHasNew` comes first: the counts are against the upstream
 * as of the last fetch, so a clone nobody fetched for a month still says "0 behind".
 */
export const syncOf = (local: LocalRepo | null, remoteHasNew: boolean): SyncState => {
  if (!local) return 'not-cloned'
  if (remoteHasNew) return 'behind'
  if (local.ahead === null || local.behind === null) return 'no-upstream'
  if (local.ahead > 0 && local.behind > 0) return 'diverged'
  if (local.behind > 0) return 'behind'
  if (local.ahead > 0) return 'ahead'
  return 'up-to-date'
}

/** A real checkout before a worktree or a submodule, then the shortest path. */
const preferred = (a: LocalRepo, b: LocalRepo) =>
  a.relativePath.length - b.relativePath.length || a.relativePath.localeCompare(b.relativePath)

/** What clones are matched against. Logins and ids are lowercased. */
type GitHubSide = {
  /** The followed repositories, by id. */
  remotes: ReadonlyMap<string, RemoteRepo>
  /** The accounts in the fleet. */
  followed: ReadonlySet<string>
  /** Those among them GitHub answered for. */
  readable: ReadonlySet<string>
  /** What GitHub lists for a followed account that the root does not follow. */
  leftOut?: ReadonlySet<string>
}

/**
 * Sorts the git folders found under a root: the clone of each followed repository, and the rest
 * with the reason it is not one. A clone is matched by its origin remote, never by its folder
 * name — `Autres/Essais` is whatever its remote says it is.
 *
 * A clone of an account that could not be read is left out of both lists: nothing true can be said
 * of it until GitHub answers.
 */
export const sortClones = (
  locals: LocalRepo[],
  { remotes, followed, readable, leftOut = new Set() }: GitHubSide,
) => {
  const clones = new Map<string, LocalRepo>()
  const orphans: Orphan[] = []
  for (const local of [...locals].sort(preferred)) {
    if (!local.remoteUrl) orphans.push({ repo: local, reason: 'no-remote' })
    else if (!local.githubId) orphans.push({ repo: local, reason: 'not-github' })
    else if (!followed.has(ownerOf(local.githubId))) {
      orphans.push({ repo: local, reason: 'other-account' })
    } else if (!readable.has(ownerOf(local.githubId))) continue
    else if (leftOut.has(local.githubId)) orphans.push({ repo: local, reason: 'not-followed' })
    else if (!remotes.has(local.githubId)) orphans.push({ repo: local, reason: 'unknown-repo' })
    else if (clones.has(local.githubId)) orphans.push({ repo: local, reason: 'duplicate' })
    else clones.set(local.githubId, local)
  }
  orphans.sort((a, b) => a.repo.relativePath.localeCompare(b.repo.relativePath))
  return { clones, orphans }
}
