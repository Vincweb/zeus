import type { HomeInfo } from '../../shared/types'
import { useT } from '../i18n'
import { Command, SparkIcon } from './ui'

/**
 * What is left to set up here: a Claude Code that does not see the fleet. It leaves when its
 * reason does — and sits under the table, which is what the page is opened for.
 */
export const NextSteps = ({ home }: { home: HomeInfo }) => {
  const t = useT()
  if (home.claude.connected) return null

  return (
    <section aria-labelledby="next-title">
      <h2 id="next-title" className="text-[11px] font-semibold tracking-wide text-faint uppercase">
        {t.nextSteps.title}
      </h2>
      <article className="mt-2 flex flex-col gap-2 rounded-xl border border-line bg-panel p-4 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-content-center rounded-lg bg-accent-soft text-accent">
            <SparkIcon width="16" height="16" />
          </span>
          <h3 className="text-[14px] font-semibold">{t.nextSteps.claudeTitle}</h3>
        </div>
        <p className="max-w-[90ch] text-[12.5px] leading-relaxed text-muted">
          {t.nextSteps.claudeText(home.label, home.claude.declaredAbove)}
        </p>
        <div className="pt-1">
          <Command command={home.claude.connectCommand} />
        </div>
      </article>
    </section>
  )
}
