import type { ReactNode } from 'react'
import type { HomeInfo, RepoStatus, Workspace } from '../../shared/types'
import { useT } from '../i18n'
import { Button, Command, DownloadIcon, SparkIcon } from './ui'

const Card = ({
  icon,
  title,
  text,
  children,
}: {
  icon: ReactNode
  title: string
  text: ReactNode
  children?: ReactNode
}) => (
  <article className="flex flex-col gap-2 rounded-xl border border-line bg-panel p-4 shadow-card">
    <div className="flex items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-content-center rounded-lg bg-accent-soft text-accent">
        {icon}
      </span>
      <h3 className="text-[14px] font-semibold">{title}</h3>
    </div>
    <p className="text-[12.5px] leading-relaxed text-muted">{text}</p>
    {children && <div className="mt-auto pt-1">{children}</div>}
  </article>
)

/**
 * What is left to do here: repositories with no clone yet, a Claude Code that does not see the
 * fleet. Each card leaves when its reason does.
 */
export const NextSteps = ({
  home,
  account,
  missing,
  busy,
  onCloneAll,
}: {
  home: HomeInfo
  /** The account in view, when a single one is: cloning everything is done one account at a time. */
  account: Workspace | null
  /** The repositories in view with no clone under the root. */
  missing: RepoStatus[]
  busy: boolean
  onCloneAll: () => void
}) => {
  const t = useT()
  const unconnected = !home.claude.connected
  if (missing.length === 0 && !unconnected) return null

  return (
    <section aria-labelledby="next-title">
      <h2 id="next-title" className="text-[11px] font-semibold tracking-wide text-faint uppercase">
        {t.nextSteps.title}
      </h2>
      <div className="mt-2 grid gap-2.5 md:grid-cols-2">
        {missing.length > 0 && (
          <Card
            icon={<DownloadIcon width="16" height="16" />}
            title={t.nextSteps.notCloned(missing.length)}
            text={
              account
                ? t.nextSteps.wouldGo(`${home.name}/${account.folder}/`, account.login)
                : t.nextSteps.severalAccounts
            }
          >
            {account && (
              <Button variant="primary" busy={busy} onClick={onCloneAll}>
                {!busy && <DownloadIcon />}
                {t.nextSteps.cloneAll}
              </Button>
            )}
          </Card>
        )}

        {unconnected && (
          <Card
            icon={<SparkIcon width="16" height="16" />}
            title={t.nextSteps.claudeTitle}
            text={t.nextSteps.claudeText(home.label, home.claude.declaredAbove)}
          >
            <Command command={home.claude.connectCommand} />
          </Card>
        )}
      </div>
    </section>
  )
}
