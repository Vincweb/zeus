import { plural } from '../format'
import { useT } from '../i18n'
import { SearchIcon, Spinner } from './ui'

/** Above the table: the search, and how much of the fleet the table shows. */
export const RepoToolbar = ({
  search,
  onSearch,
  shown,
  total,
  archived,
  leftOut,
  reading,
}: {
  search: string
  onSearch: (search: string) => void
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
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <label className="relative block w-full max-w-xs">
        <span className="sr-only">{t.dashboard.search}</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-faint" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={t.dashboard.searchPlaceholder}
          className="h-8 w-full rounded-md border border-line bg-panel pr-2 pl-8 text-[12.5px] text-text placeholder:text-faint"
        />
      </label>
      <span className="text-[12px] text-muted">
        {shown === total
          ? plural(total, t.dashboard.repo, t.dashboard.reposMany)
          : t.dashboard.of(shown, plural(total, t.dashboard.repo, t.dashboard.reposMany))}
        {archived > 0 && ` · ${plural(archived, t.dashboard.archived, t.dashboard.archivedMany)}`}
        {leftOut > 0 &&
          ` · ${plural(leftOut, t.dashboard.notFollowed, t.dashboard.notFollowedMany)}`}
      </span>
      {reading !== null && (
        <span className="inline-flex items-center gap-1.5 text-[12px] text-faint" role="status">
          <Spinner />{' '}
          {t.dashboard.reading(plural(reading, t.dashboard.repo, t.dashboard.reposMany))}
        </span>
      )}
    </div>
  )
}
