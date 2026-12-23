import type { ReactNode } from 'react'
import { WELCOME_PATH, fleetPath, type FleetSection } from '../../shared/routes'
import type { HomeInfo, RepoStatus, Workspace } from '../../shared/types'
import { plural } from '../format'
import { useT } from '../i18n'
import { ofWorkspace } from '../model'
import {
  Badge,
  BoltIcon,
  BoxIcon,
  ChevronIcon,
  FolderIcon,
  LayersIcon,
  Link,
  Spinner,
  TerminalIcon,
  cx,
} from './ui'

/** One place of a fleet: a real link, so it opens in a new tab like any other. */
const Place = ({
  to,
  active,
  icon,
  label,
  detail,
  note,
  count,
  onGo,
}: {
  to: string
  active: boolean
  icon?: ReactNode
  label: string
  detail?: string
  note?: ReactNode
  count: number
  onGo: (to: string) => void
}) => (
  <Link
    to={to}
    onGo={onGo}
    aria-current={active ? 'page' : undefined}
    className={cx(
      'flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] whitespace-nowrap transition-colors side:gap-2 side:px-2.5',
      active
        ? 'bg-accent-soft font-semibold text-text'
        : 'text-muted hover:bg-raised hover:text-text',
    )}
  >
    {/* An account sits under « All repos », in line with its label. */}
    {icon ?? <span className="hidden w-3.5 shrink-0 side:block" />}
    <span className="truncate">{label}</span>
    {detail && <span className="font-normal text-faint">· {detail}</span>}
    {note}
    <span className={cx('ml-auto pl-1 tabular-nums', active ? 'text-accent' : 'text-faint')}>
      {count}
    </span>
  </Link>
)

const Heading = ({ children }: { children: ReactNode }) => (
  <h2 className="hidden px-2.5 pb-1.5 text-[11px] font-semibold tracking-wide text-faint uppercase side:block">
    {children}
  </h2>
)

/**
 * The way around a fleet: its accounts, what the folder holds besides its repositories, and Zeus's
 * terminal. A column beside the page on a wide window; a band above it on a narrow one.
 */
export const Sidebar = ({
  root,
  home,
  accounts,
  account,
  single,
  repos,
  section,
  tools,
  folders,
  terminal,
  onGo,
  onTerminal,
  onAccounts,
  onRepos,
}: {
  root: string
  home: HomeInfo
  accounts: Workspace[]
  /** The account in view; null for all of them. */
  account: Workspace | null
  /** The same, or the only account there is. */
  single: Workspace | null
  /** Every repository of the fleet, to count those of each account. */
  repos: RepoStatus[]
  section: FleetSection
  /** The tools of the folder: how many, how many are missing, how many have a later release. */
  tools: { count: number; missing: number; late: number }
  /** The git folders that are no clone of a followed repository, and those that hold changes. */
  folders: { count: number; busy: number }
  /** Whether the terminal is open, how many things run, and the failures not looked at yet. */
  terminal: { isOpen: boolean; running: number; unseenFailures: number }
  /** Moves inside the fleet: another account or another part of it is not a place to come back to. */
  onGo: (to: string) => void
  onTerminal: () => void
  onAccounts: () => void
  onRepos: (account: Workspace) => void
}) => {
  const t = useT()
  const onRepos_ = section === 'repos'
  const login = account?.login ?? null
  return (
    <aside className="border-b border-line bg-panel side:sticky side:top-0 side:h-screen side:w-64 side:shrink-0 side:self-start side:overflow-y-auto side:border-r side:border-b-0">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 px-4 py-2.5 sm:px-6 side:h-full side:flex-col side:flex-nowrap side:items-stretch side:gap-0 side:px-3 side:py-4">
        <Link
          to={WELCOME_PATH}
          title={t.nav.changeFolder}
          className="group mr-2 flex min-w-0 items-center gap-2.5 side:mr-0 side:px-1 side:pb-5"
        >
          <span className="grid size-8 shrink-0 place-content-center rounded-lg bg-text text-accent-fill">
            <BoltIcon width="18" height="18" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h1 className="truncate text-[15px] leading-5 font-semibold tracking-tight">
                {home.name}
              </h1>
              <ChevronIcon
                width="11"
                height="11"
                className="shrink-0 rotate-90 text-faint group-hover:text-text"
              />
            </div>
            <div className="hidden truncate font-mono text-[11.5px] text-muted side:block">
              {home.label}
            </div>
          </div>
        </Link>

        <nav aria-label={t.sidebar.fleet} className="contents side:block">
          <Heading>{t.sidebar.fleet}</Heading>
          {accounts.length > 1 && (
            <Place
              to={fleetPath(root)}
              active={onRepos_ && account === null}
              icon={<LayersIcon className="shrink-0" />}
              label={t.sidebar.allRepos}
              count={repos.length}
              onGo={onGo}
            />
          )}
          {accounts.map((candidate) => (
            <Place
              key={candidate.login}
              to={fleetPath(root, candidate.login)}
              active={onRepos_ && single?.login === candidate.login}
              icon={accounts.length === 1 ? <LayersIcon className="shrink-0" /> : undefined}
              label={candidate.label}
              detail={candidate.kind === 'user' ? candidate.login : undefined}
              count={ofWorkspace(repos, candidate.login).length}
              onGo={onGo}
            />
          ))}
          <div className="flex flex-wrap items-center gap-x-3 px-1 side:px-2.5 side:pt-2">
            <button
              type="button"
              onClick={onAccounts}
              className="text-[12px] text-accent hover:underline"
            >
              {t.dashboard.accounts}
            </button>
            {single && (
              <button
                type="button"
                onClick={() => onRepos(single)}
                className="text-[12px] text-accent hover:underline"
              >
                {t.dashboard.repos}
              </button>
            )}
          </div>
        </nav>

        {(tools.count > 0 || folders.count > 0) && (
          <nav aria-label={t.sidebar.alsoHere} className="contents side:mt-6 side:block">
            <Heading>{t.sidebar.alsoHere}</Heading>
            {tools.count > 0 && (
              <Place
                to={fleetPath(root, login, { section: 'tools' })}
                active={section === 'tools'}
                icon={<BoxIcon className="shrink-0" />}
                label={t.sidebar.tools}
                note={
                  tools.missing > 0 ? (
                    <Badge tone="warn">{t.sidebar.toInstall(tools.missing)}</Badge>
                  ) : (
                    tools.late > 0 && (
                      <Badge tone="info">
                        {plural(tools.late, t.tools.updateOne, t.tools.updatesMany)}
                      </Badge>
                    )
                  )
                }
                count={tools.count}
                onGo={onGo}
              />
            )}
            {folders.count > 0 && (
              <Place
                to={fleetPath(root, login, { section: 'folders' })}
                active={section === 'folders'}
                icon={<FolderIcon className="shrink-0" />}
                label={t.orphans.title}
                note={
                  folders.busy > 0 && <Badge tone="accent">{t.orphans.busy(folders.busy)}</Badge>
                }
                count={folders.count}
                onGo={onGo}
              />
            )}
          </nav>
        )}

        <button
          type="button"
          onClick={onTerminal}
          aria-expanded={terminal.isOpen}
          title={t.dashboard.terminalTitle}
          className={cx(
            'ml-auto flex h-8 items-center gap-2 rounded-lg border border-line px-2.5 text-[13px] font-medium text-text hover:bg-raised side:mt-auto side:ml-0 side:h-9',
            terminal.isOpen ? 'bg-raised' : 'bg-panel',
          )}
        >
          <TerminalIcon className="shrink-0 text-muted" />
          {t.dashboard.terminal}
          <span className="ml-auto flex items-center gap-1.5 pl-1 text-[12px] font-normal">
            {terminal.unseenFailures > 0 && (
              <span
                className="rounded-full bg-danger-soft px-1.5 text-[11px] text-danger"
                title={t.dashboard.failedSince(terminal.unseenFailures)}
              >
                {terminal.unseenFailures}
              </span>
            )}
            {terminal.running > 0 ? (
              <span className="inline-flex items-center gap-1 text-info">
                <Spinner className="size-3" />
                {t.sidebar.running(terminal.running)}
              </span>
            ) : (
              terminal.unseenFailures === 0 && (
                <span className="hidden text-faint side:inline">{t.sidebar.idle}</span>
              )
            )}
          </span>
        </button>
        <p className="hidden truncate px-1 pt-3 text-[11.5px] text-faint side:block">
          Zeus {home.version || __APP_VERSION__}
          {home.login && t.dashboard.signedInAs(home.login)}
        </p>
      </div>
    </aside>
  )
}
