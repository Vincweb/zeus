import { plural } from '../format'
import { useT } from '../i18n'
import { Spinner } from './ui'

/**
 * Above the table, what the sentence of the fleet does not say: how much of it a filter or a
 * search keeps, what is left out of it, and what is still being read. Nothing when there is none.
 */
export const RepoCount = ({
  shown,
  total,
  archived,
  leftOut,
  reading,
}: {
  /** Repositories in the table, out of those in view. */
  shown: number
  total: number
  archived: number
  /** What GitHub lists in the accounts in view that this root does not follow. */
  leftOut: number
  /** How many repositories are still being detailed; null when none is. */
  reading: number | null
}) => {
  const t = useT()
  const repos = plural(total, t.dashboard.repo, t.dashboard.reposMany)
  const said = [
    shown === total ? null : t.dashboard.of(shown, repos),
    archived > 0 ? plural(archived, t.dashboard.archived, t.dashboard.archivedMany) : null,
    leftOut > 0 ? plural(leftOut, t.dashboard.notFollowed, t.dashboard.notFollowedMany) : null,
  ].filter((part) => part !== null)
  if (said.length === 0 && reading === null) return null
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
      {said.length > 0 && <span className="text-[12px] text-muted">{said.join(' · ')}</span>}
      {reading !== null && (
        <span className="inline-flex items-center gap-1.5 text-[12px] text-faint" role="status">
          <Spinner />{' '}
          {t.dashboard.reading(plural(reading, t.dashboard.repo, t.dashboard.reposMany))}
        </span>
      )}
    </div>
  )
}
