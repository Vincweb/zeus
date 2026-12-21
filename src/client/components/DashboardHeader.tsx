import { WELCOME_PATH } from '../../shared/routes'
import type { HomeInfo } from '../../shared/types'
import { clock } from '../format'
import { useT } from '../i18n'
import { BoltIcon, Button, Link, RefreshIcon, SparkIcon, Spinner, TerminalIcon } from './ui'
import type { Bulk } from './useRepoActions'

/** The top of a fleet: which folder it is, when it was read, and what acts on the whole of it. */
export const DashboardHeader = ({
  home,
  generatedAt,
  bulk,
  refreshing,
  terminal,
  onConsole,
  onRefresh,
  onClaude,
}: {
  home: HomeInfo
  generatedAt: string
  bulk: Bulk | null
  refreshing: boolean
  /** Whether the console is open, how many things run, and the failures not looked at yet. */
  terminal: { isOpen: boolean; running: number; unseenFailures: number }
  onConsole: () => void
  onRefresh: () => void
  onClaude: () => void
}) => {
  const t = useT()
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex items-center gap-2.5">
        <Link
          to={WELCOME_PATH}
          title={t.nav.home}
          aria-label={t.nav.home}
          className="grid size-8 place-content-center rounded-lg bg-text text-accent-fill"
        >
          <BoltIcon width="18" height="18" />
        </Link>
        <div>
          <div className="flex items-baseline gap-2">
            <h1 className="text-[17px] leading-5 font-semibold tracking-tight">{home.name}</h1>
            <Link to={WELCOME_PATH} className="text-[12px] text-accent hover:underline">
              {t.nav.changeFolder}
            </Link>
          </div>
          <div className="text-[12px] break-all text-muted">
            <span className="font-mono text-[11.5px]">{home.label}</span>
            {home.login && t.dashboard.signedInAs(home.login)}
          </div>
        </div>
      </div>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <span className="text-[12px] text-faint" aria-live="polite">
          {bulk
            ? `${bulk.label === 'update' ? t.dashboard.bulkUpdate : t.dashboard.bulkClone} ${bulk.done}/${bulk.total}…`
            : t.dashboard.readAt(clock(generatedAt))}
        </span>
        <Button
          onClick={onConsole}
          aria-expanded={terminal.isOpen}
          title={t.dashboard.terminalTitle}
        >
          <TerminalIcon />
          {t.dashboard.terminal}
          {terminal.running > 0 && (
            <span className="inline-flex items-center gap-1 text-info">
              <Spinner className="size-3" />
              {terminal.running}
            </span>
          )}
          {terminal.unseenFailures > 0 && (
            <span
              className="rounded-full bg-danger-soft px-1.5 text-[11px] text-danger"
              title={t.dashboard.failedSince(terminal.unseenFailures)}
            >
              {terminal.unseenFailures}
            </span>
          )}
        </Button>
        <Button busy={refreshing} onClick={onRefresh}>
          {!refreshing && <RefreshIcon />}
          {t.dashboard.refresh}
        </Button>
        {home.claude.connected && (
          <Button variant="primary" onClick={onClaude} title={t.dashboard.claudeTitle}>
            <SparkIcon />
            {t.dashboard.claude}
          </Button>
        )}
      </div>
    </header>
  )
}
