import type { attentionCounts } from '../../shared/triage'
import type { Counts, Filter } from '../model'
import { useT } from '../i18n'
import { cx } from './ui'

type Chip = { filter: Filter; label: string; hint: string; count: number; dot: string | null }

/**
 * The fleet in one sentence — what there is to handle on this machine — and the six filters that
 * narrow the table to one kind of thing. The sentence counts clones only: it is whole at the first
 * read, before GitHub has detailed what is not cloned.
 */
export const Summary = ({
  counts,
  attention,
  filter,
  onFilter,
}: {
  counts: Counts
  attention: ReturnType<typeof attentionCounts>
  filter: Filter
  onFilter: (filter: Filter) => void
}) => {
  const t = useT()
  const headline =
    counts.all === 0
      ? t.summary.noRepo
      : attention.clones === 0
        ? t.summary.nothingCloned
        : attention.attention === 0
          ? t.summary.allCurrent
          : t.summary.toHandle(attention.attention)
  const chips: Chip[] = [
    { filter: 'all', label: t.summary.all, hint: t.summary.allHint, count: counts.all, dot: null },
    {
      filter: 'behind',
      label: t.summary.behind,
      hint: t.summary.behindHint,
      count: counts.behind,
      dot: 'bg-warn',
    },
    {
      filter: 'dirty',
      label: t.summary.dirty,
      hint: t.summary.dirtyHint,
      count: counts.dirty,
      dot: 'bg-accent-fill',
    },
    {
      filter: 'ahead',
      label: t.summary.ahead,
      hint: t.summary.aheadHint,
      count: counts.ahead,
      dot: 'bg-info',
    },
    {
      filter: 'ci',
      label: t.summary.ci,
      hint: t.summary.ciHint,
      count: counts.ci,
      dot: 'bg-danger',
    },
    {
      filter: 'to-clone',
      label: t.summary.toClone,
      hint: t.summary.toCloneHint,
      count: counts['to-clone'],
      dot: 'border border-faint',
    },
  ]
  return (
    <section aria-labelledby="fleet-title">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h2 id="fleet-title" className="text-[20px] leading-7 font-semibold tracking-tight">
          {headline}
        </h2>
        {counts.all > 0 && (
          <p className="text-[12.5px] text-muted">{t.summary.scope(counts.all, counts.cloned)}</p>
        )}
      </div>
      <div role="group" aria-label={t.summary.filters} className="mt-2.5 flex flex-wrap gap-2">
        {chips.map((chip) => {
          const active = filter === chip.filter
          return (
            <button
              key={chip.filter}
              type="button"
              aria-pressed={active}
              // Nothing to show behind an empty filter — unless it is the one in force.
              disabled={chip.count === 0 && !active}
              title={chip.hint}
              onClick={() => onFilter(active ? 'all' : chip.filter)}
              className={cx(
                'group inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors disabled:text-faint',
                active
                  ? 'border-accent-fill bg-accent-soft text-text'
                  : 'border-line bg-panel text-text enabled:hover:bg-raised',
              )}
            >
              {chip.dot && (
                <span
                  className={cx('size-2 rounded-full group-disabled:opacity-40', chip.dot)}
                  aria-hidden="true"
                />
              )}
              {chip.label}
              <span className="font-normal text-muted tabular-nums group-disabled:text-faint">
                {chip.count}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
