import { useState, type ReactNode } from 'react'
import { triage, type TriageGroup } from '../../shared/triage'
import type { ActionResult, RepoStatus } from '../../shared/types'
import { plural } from '../format'
import { useT } from '../i18n'
import { ROOMY, RepoRow, WIDE } from './RepoRow'
import { ArrowDownIcon, Button, ChevronIcon, DownloadIcon, cx } from './ui'

/** What acts on a whole pile of the table, from the line that names it. */
export type BulkActions = {
  /** An action on many repositories is under way. */
  busy: boolean
  /** The clones in the table GitHub is ahead of. */
  late: number
  onUpdateAll: () => void
  /** Null when several accounts are in view: cloning everything is done one account at a time. */
  onCloneAll: (() => void) | null
}

/**
 * The repositories in view, in three piles: what is to handle on this machine, what is up to
 * date, what is not cloned yet. The last one stays folded while there are clones to look at — on a
 * large organization, most of the fleet is in it. Where the table is narrow — a small window, or
 * the detail of a repository open beside it — it keeps what there is to handle and leaves the rest
 * to that detail.
 */
export const RepoTable = ({
  repos,
  owned,
  atlasUrl,
  narrowed,
  selected,
  marked,
  detailOf,
  busy,
  results,
  bulk,
  onOpen,
  onClone,
  onUpdate,
  onDefaultBranch,
  onAudit,
}: {
  repos: RepoStatus[]
  /** Several accounts share the table: each repository is named with the account that owns it. */
  owned: boolean
  /** The address of the code-atlas started from the page, while it runs: each clone links to it. */
  atlasUrl: string | null
  /** A filter or a search is on: what it found is shown, whatever pile it is in. */
  narrowed: boolean
  /** The repository whose detail is open beside the list. */
  selected: string | null
  /** The repository the keys are on. */
  marked: string | null
  /** The address of the fleet with the detail of a repository open. */
  detailOf: (id: string) => string
  busy: ReadonlySet<string>
  results: Readonly<Record<string, ActionResult>>
  bulk: BulkActions
  onOpen: (id: string) => void
  onClone: (repo: RepoStatus) => void
  onUpdate: (repo: RepoStatus) => void
  onDefaultBranch: (repo: RepoStatus) => void
  onAudit: (repo: RepoStatus) => void
}) => {
  const t = useT()
  // What was folded or unfolded by hand holds for one way of looking: a new filter starts afresh.
  const [toggles, setToggles] = useState<{
    narrowed: boolean
    open: Partial<Record<TriageGroup, boolean>>
  }>({ narrowed, open: {} })
  const [revealed, setRevealed] = useState<string | null>(null)

  const piles = triage(repos)
  const chosen = toggles.narrowed === narrowed ? toggles.open : {}
  const isOpen = (group: TriageGroup) =>
    chosen[group] ?? (narrowed || group !== 'uncloned' || piles.length === 1)
  const toggle = (group: TriageGroup) =>
    setToggles({ narrowed, open: { ...chosen, [group]: !isOpen(group) } })

  // A repository whose detail opens, or that the keys reach, is shown: its pile unfolds, once.
  const reached = selected ?? marked
  if (reached !== revealed) {
    setRevealed(reached)
    const pile = piles.find((one) => one.repos.some((repo) => repo.id === reached))
    if (pile && !isOpen(pile.group)) {
      setToggles({ narrowed, open: { ...chosen, [pile.group]: true } })
    }
  }

  if (repos.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-panel px-4 py-10 text-center text-muted shadow-card">
        {t.repoTable.noMatch}
      </div>
    )
  }

  const actions: Record<TriageGroup, ReactNode> = {
    attention: bulk.late > 0 && (
      <Button
        variant="primary"
        busy={bulk.busy}
        onClick={bulk.onUpdateAll}
        title={t.dashboard.updateAllTitle(
          plural(bulk.late, t.dashboard.clone, t.dashboard.clonesMany),
        )}
      >
        {!bulk.busy && <ArrowDownIcon />}
        {t.dashboard.updateAll} ({bulk.late})
      </Button>
    ),
    current: null,
    uncloned: bulk.onCloneAll ? (
      <Button busy={bulk.busy} onClick={bulk.onCloneAll}>
        {!bulk.busy && <DownloadIcon />}
        {t.repoTable.cloneAll}
      </Button>
    ) : (
      <span className="text-[12px] font-normal text-faint">{t.repoTable.cloneAllPick}</span>
    ),
  }

  // A column only where it says something: a fleet without code-atlas gets none.
  const atlasColumn = repos.some((repo) => repo.atlas !== null || repo.auditable)
  const columns = atlasColumn ? 7 : 6
  return (
    <div className="@container overflow-x-auto rounded-xl border border-line bg-panel shadow-card">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="text-[11px] font-semibold tracking-wide text-faint uppercase">
            <th className="py-2.5 pr-3 pl-4 font-semibold">{t.repoTable.colRepo}</th>
            <th className={cx('px-3 py-2.5 font-semibold', WIDE)}>{t.repoTable.colClone}</th>
            <th className={cx('px-3 py-2.5 font-semibold', ROOMY)}>{t.repoTable.colState}</th>
            <th className={cx('px-3 py-2.5 font-semibold', ROOMY)}>{t.repoTable.colGitHub}</th>
            {atlasColumn && (
              <th
                className={cx('px-3 py-2.5 font-semibold whitespace-nowrap', WIDE)}
                title={t.repoTable.atlasColTitle}
              >
                code-atlas
              </th>
            )}
            <th className={cx('px-3 py-2.5 font-semibold', WIDE)}>{t.repoTable.colLastCommit}</th>
            <th className="py-2.5 pr-4 pl-3" />
          </tr>
        </thead>
        {piles.map(({ group, repos: members }) => {
          const open = isOpen(group)
          return (
            <tbody key={group} data-pile={group}>
              <tr className="border-t border-line bg-raised">
                <th colSpan={columns} scope="colgroup" className="p-0 font-normal">
                  {/* As wide as what is seen of the table, and held there: on a narrow window the
                      table scrolls sideways, and the action of a pile must not leave with it. */}
                  <div className="sticky left-0 flex min-h-10 w-[100cqw] max-w-full flex-wrap items-center gap-x-2 gap-y-1 px-4 py-1.5">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => toggle(group)}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-text"
                    >
                      <ChevronIcon
                        width="12"
                        height="12"
                        className={cx('text-faint transition-transform', open && 'rotate-90')}
                      />
                      {t.repoTable.groups[group].title}
                    </button>
                    <span className="text-[12px] text-muted tabular-nums">{members.length}</span>
                    <span className="text-[12px] text-faint">{t.repoTable.groups[group].hint}</span>
                    <span className="ml-auto inline-flex items-center">{actions[group]}</span>
                  </div>
                </th>
              </tr>
              {open &&
                members.map((repo) => (
                  <RepoRow
                    key={repo.id}
                    repo={repo}
                    owned={owned}
                    selected={repo.id === selected}
                    marked={repo.id === marked}
                    to={detailOf(repo.id)}
                    onOpen={onOpen}
                    atlasColumn={atlasColumn}
                    atlasUrl={atlasUrl}
                    busy={busy.has(repo.id)}
                    result={results[repo.id]}
                    onClone={onClone}
                    onUpdate={onUpdate}
                    onDefaultBranch={onDefaultBranch}
                    onAudit={onAudit}
                  />
                ))}
            </tbody>
          )
        })}
      </table>
    </div>
  )
}
