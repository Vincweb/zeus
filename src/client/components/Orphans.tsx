import type { Orphan } from '../../shared/types'
import { plural } from '../format'
import { Badge } from './ui'
import { useT } from '../i18n'

/**
 * Git folders under the root that are not the clone of a followed repository: a part of the fleet
 * of its own, whose title says when some hold work in progress.
 */
export const Orphans = ({ orphans }: { orphans: Orphan[] }) => {
  const t = useT()
  if (orphans.length === 0) return null
  const busy = orphans.filter(({ repo }) => repo.dirtyFiles > 0).length
  return (
    <section aria-labelledby="orphans-title">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <h2 id="orphans-title" className="text-[20px] leading-7 font-semibold tracking-tight">
          {t.orphans.title}
        </h2>
        <span className="text-[12.5px] text-muted tabular-nums">{orphans.length}</span>
        {busy > 0 && <Badge tone="accent">{t.orphans.busy(busy)}</Badge>}
      </div>
      <p className="mt-1.5 text-[12.5px] text-muted">{t.orphans.intro}</p>
      <ul className="m-0 mt-4 list-none divide-y divide-line-soft rounded-xl border border-line bg-panel p-0 shadow-card">
        {orphans.map(({ repo, reason }) => (
          <li key={repo.path} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
            <span className="font-mono text-[12.5px]">{repo.relativePath}</span>
            <Badge title={t.orphans.reasons[reason].hint}>{t.orphans.reasons[reason].label}</Badge>
            {repo.dirtyFiles > 0 && (
              <Badge tone="accent">
                {plural(repo.dirtyFiles, t.repoTable.change, t.repoTable.changesMany)}
              </Badge>
            )}
            <span className="min-w-0 flex-1 truncate text-right font-mono text-[11.5px] text-faint">
              {repo.remoteUrl ?? ''}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
