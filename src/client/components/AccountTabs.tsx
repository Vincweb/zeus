import type { RepoStatus, Workspace } from '../../shared/types'
import { useT } from '../i18n'
import { ofWorkspace } from '../model'
import { cx } from './ui'

const Tab = ({
  active,
  label,
  detail,
  count,
  onSelect,
}: {
  active: boolean
  label: string
  detail?: string
  count: number
  onSelect: () => void
}) => (
  <button
    type="button"
    role="tab"
    aria-selected={active}
    onClick={onSelect}
    className={cx(
      'inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] whitespace-nowrap transition-colors',
      active
        ? 'border-accent-fill bg-accent-soft font-semibold text-text'
        : 'border-line bg-panel text-muted hover:bg-raised hover:text-text',
    )}
  >
    {label}
    {detail && <span className="font-normal text-faint">· {detail}</span>}
    <span className={cx('tabular-nums', active ? 'text-accent' : 'text-faint')}>{count}</span>
  </button>
)

/** The accounts of a fleet, one tab each, and what opens the choice of what is followed. */
export const AccountTabs = ({
  accounts,
  account,
  single,
  repos,
  onSelect,
  onAccounts,
  onRepos,
}: {
  accounts: Workspace[]
  /** The account in view; null for all of them. */
  account: Workspace | null
  /** The same, or the only account there is. */
  single: Workspace | null
  /** Every repository of the fleet, to count those of each account. */
  repos: RepoStatus[]
  onSelect: (login: string | null) => void
  onAccounts: () => void
  onRepos: (account: Workspace) => void
}) => {
  const t = useT()
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2" role="tablist" aria-label="Workspaces">
      {accounts.length > 1 && (
        <Tab
          active={account === null}
          label={t.dashboard.all}
          count={repos.length}
          onSelect={() => onSelect(null)}
        />
      )}
      {accounts.map((candidate) => (
        <Tab
          key={candidate.login}
          active={single?.login === candidate.login && (account !== null || accounts.length === 1)}
          label={candidate.label}
          detail={candidate.kind === 'user' ? candidate.login : undefined}
          count={ofWorkspace(repos, candidate.login).length}
          onSelect={() => onSelect(candidate.login)}
        />
      ))}
      <button
        type="button"
        onClick={onAccounts}
        className="ml-1 text-[12px] text-accent hover:underline"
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
  )
}
