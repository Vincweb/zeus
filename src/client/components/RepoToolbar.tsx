import { plural } from '../format'
import { useT } from '../i18n'
import { ArrowDownIcon, Button, SearchIcon, Spinner } from './ui'

/** Above the table: the search, how much of the fleet it shows, and « Tout mettre à jour ». */
export const RepoToolbar = ({
  search,
  onSearch,
  shown,
  total,
  archived,
  leftOut,
  reading,
  late,
  busy,
  onUpdateAll,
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
  /** Clones GitHub is ahead of. */
  late: number
  /** An action on many repositories is under way. */
  busy: boolean
  onUpdateAll: () => void
}) => {
  const t = useT()
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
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
      <span className="ml-auto">
        <Button
          variant={late > 0 ? 'primary' : 'ghost'}
          busy={busy}
          disabled={late === 0}
          onClick={onUpdateAll}
          title={
            late > 0
              ? t.dashboard.updateAllTitle(plural(late, t.dashboard.clone, t.dashboard.clonesMany))
              : t.dashboard.nothingToUpdate
          }
        >
          {!busy && <ArrowDownIcon />}
          {t.dashboard.updateAll}
          {late > 0 && ` (${late})`}
        </Button>
      </span>
    </div>
  )
}
