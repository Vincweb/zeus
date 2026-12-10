import type { ReactNode } from 'react'
import { atlasProjectUrl } from '../../shared/routes'
import type { ActionResult, CiState, RepoStatus, Workspace } from '../../shared/types'
import { ago, plural } from '../format'
import { ROOT_GROUP, UNCLONED_GROUP, groupRepos, needsUpdate, noUpdateBecause } from '../model'
import { useT } from '../i18n'
import { serverText } from '../i18n/server'
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  Badge,
  BranchIcon,
  Button,
  CheckIcon,
  DownloadIcon,
  Language,
  LockIcon,
  cx,
  type Tone,
} from './ui'

const SYNC_TONE: Record<RepoStatus['sync'], Tone> = {
  'not-cloned': 'neutral',
  'up-to-date': 'ok',
  behind: 'warn',
  ahead: 'info',
  diverged: 'danger',
  'no-upstream': 'neutral',
}

const CI_DOT: Record<CiState, string | null> = {
  success: 'bg-ok',
  failure: 'bg-danger',
  pending: 'bg-warn',
  none: null,
}

const SyncCell = ({ repo }: { repo: RepoStatus }) => {
  const t = useT()
  const sync = t.repoTable.sync[repo.sync]
  const local = repo.local
  const counts = [
    local?.behind ? t.repoTable.behindBy(local.behind) : null,
    local?.ahead ? t.repoTable.aheadBy(local.ahead) : null,
  ].filter(Boolean)
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge tone={SYNC_TONE[repo.sync]} title={sync.title}>
        {sync.label}
        {counts.length > 0 && <span className="font-normal opacity-80">· {counts.join(', ')}</span>}
      </Badge>
      {local !== null && local.dirtyFiles > 0 && (
        <Badge tone="accent" title={t.repoTable.dirtyTitle}>
          {plural(local.dirtyFiles, t.repoTable.change, t.repoTable.changesMany)}
        </Badge>
      )}
    </div>
  )
}

/** What GitHub says of a repository — or that it has not said yet, for one still being read. */
const GitHubCell = ({ repo }: { repo: RepoStatus }) => {
  const t = useT()
  const { remote } = repo
  if (!remote.detailed) {
    return remote.isArchived ? (
      <span className="text-faint">—</span>
    ) : (
      <span className="skeleton block h-3 w-16" title={t.repoTable.readingCi} />
    )
  }
  const dot = CI_DOT[remote.ci]
  const ci = remote.ci === 'none' || dot === null ? null : { dot, label: t.repoTable.ci[remote.ci] }
  return (
    <div className="flex flex-col gap-0.5 text-[12px] text-muted">
      {ci && (
        <span className="inline-flex items-center gap-1.5">
          <span className={cx('size-2 rounded-full', ci.dot)} />
          {ci.label}
        </span>
      )}
      {remote.openPullRequests > 0 && (
        <a
          href={`${remote.url}/pulls`}
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          {plural(remote.openPullRequests, t.repoTable.openPr, t.repoTable.openPrsMany)}
        </a>
      )}
      {remote.openIssues > 0 && (
        <a
          href={`${remote.url}/issues`}
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          {plural(remote.openIssues, t.repoTable.issue, t.repoTable.issuesMany)}
        </a>
      )}
      {!ci && remote.openPullRequests === 0 && remote.openIssues === 0 && (
        <span className="text-faint">—</span>
      )}
    </div>
  )
}

/**
 * What code-atlas recorded in a clone: its score, a reference accepted on a given day — not a
 * measure of now — or just that it is set up there. While code-atlas runs under Zeus, it opens
 * the clone in code-atlas's page.
 */
const AtlasCell = ({
  atlas,
  href,
  auditable,
  busy,
  onAudit,
}: {
  atlas: RepoStatus['atlas']
  href: string | null
  /** No score recorded yet, in a project code-atlas reads: its first audit is a click away. */
  auditable: boolean
  busy: boolean
  onAudit: () => void
}) => {
  const t = useT()
  if (auditable && !atlas?.score) {
    return (
      <Button disabled={busy} onClick={onAudit} title={t.repoTable.auditTitle}>
        {t.repoTable.audit}
      </Button>
    )
  }
  if (!atlas) return <span className="text-faint">—</span>
  const { score } = atlas
  let shown: ReactNode
  let said: string
  if (score) {
    const tone = score.overall >= 90 ? 'ok' : score.overall >= 70 ? 'warn' : 'danger'
    const families = score.families.map((family) => `${family.family} ${family.score}`).join(' · ')
    const when = score.savedAt ? new Date(score.savedAt).toLocaleDateString(t.locale) : null
    shown = <Badge tone={tone}>{score.overall}</Badge>
    said = t.repoTable.scoreOf(when, families)
  } else {
    shown = <span className="text-[12px] text-faint">{t.repoTable.inPlace}</span>
    said = t.repoTable.inPlaceTitle
  }
  if (!href) {
    return <span title={`${said}\n${t.repoTable.runToOpen}`}>{shown}</span>
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      title={`${t.repoTable.openInAtlas}\n${said}`}
      className="group inline-flex items-center gap-1 text-accent"
    >
      {shown}
      <ArrowUpRightIcon className="opacity-60 group-hover:opacity-100" width="12" height="12" />
    </a>
  )
}

/**
 * What claude-context-viewer finds wrong in the Claude Code memory of a clone — shown only when it
 * finds something. Its detail is the tool's: the badge says where to look.
 */
const MemoryBadge = ({ memory, path }: { memory: RepoStatus['claudeMemory']; path: string }) => {
  const t = useT()
  if (!memory || memory.issues === 0) return null
  const kinds = Object.entries(memory.kinds)
    .map(([kind, count]) => `${count} ${t.repoTable.memoryKinds[kind] ?? kind}`)
    .join(' · ')
  return (
    <div className="mt-1">
      <Badge tone="warn" title={t.repoTable.memoryTitle(kinds, path)}>
        {t.repoTable.memory(plural(memory.issues, t.repoTable.problem, t.repoTable.problemsMany))}
      </Badge>
    </div>
  )
}

const Row = ({
  repo,
  account,
  atlasColumn,
  atlasUrl,
  busy,
  result,
  onClone,
  onUpdate,
  onDefaultBranch,
  onAudit,
}: {
  repo: RepoStatus
  /** The label of its account, shown when several accounts share the table. */
  account: string | null
  /** The table shows what code-atlas recorded: some repo in view has it. */
  atlasColumn: boolean
  /** The address code-atlas announced, while it runs under Zeus. */
  atlasUrl: string | null
  busy: boolean
  result: ActionResult | undefined
  onClone: (repo: RepoStatus) => void
  onUpdate: (repo: RepoStatus) => void
  onDefaultBranch: (repo: RepoStatus) => void
  onAudit: (repo: RepoStatus) => void
}) => {
  const t = useT()
  const { remote, local } = repo
  // Off the default branch — or on no branch at all — when GitHub has said which one it is.
  const offDefault =
    local !== null && remote.defaultBranch !== null && local.branch !== remote.defaultBranch
  // The last commit of the default branch when GitHub was asked; the last push otherwise.
  const moved = remote.headCommittedAt ?? remote.pushedAt
  return (
    <tr className="border-t border-line-soft align-top">
      <td className="py-2.5 pr-3 pl-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <a
            href={remote.url}
            target="_blank"
            rel="noreferrer"
            className="text-[13.5px] font-semibold text-text hover:text-accent hover:underline"
          >
            {remote.name}
          </a>
          {remote.isPrivate && (
            <span title={t.repoTable.private} className="text-faint">
              <LockIcon width="12" height="12" />
            </span>
          )}
          {remote.isArchived && <Badge>{t.repoTable.archived}</Badge>}
          {account !== null && <Badge title={t.repoTable.ownerTitle}>{account}</Badge>}
          <Language name={remote.language} />
        </div>
        {remote.description && (
          <div
            className="mt-0.5 line-clamp-1 max-w-[52ch] text-[12px] text-muted"
            title={remote.description}
          >
            {remote.description}
          </div>
        )}
      </td>
      <td className="px-3 py-2.5">
        {local ? (
          <>
            <div className="font-mono text-[12px] text-text">{local.relativePath}</div>
            <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11.5px] text-muted">
              <BranchIcon width="12" height="12" />
              {local.branch ?? t.repoTable.detached}
            </div>
            {offDefault && (
              <div className="mt-1">
                <Button
                  disabled={busy || local.dirtyFiles > 0}
                  onClick={() => onDefaultBranch(repo)}
                  title={
                    local.dirtyFiles > 0
                      ? t.repoTable.switchBlocked(
                          plural(local.dirtyFiles, t.repoTable.file, t.repoTable.filesMany),
                        )
                      : t.repoTable.switchTitle(remote.defaultBranch)
                  }
                >
                  <BranchIcon width="12" height="12" />
                  {t.repoTable.backTo(remote.defaultBranch)}
                </Button>
              </div>
            )}
            <MemoryBadge memory={repo.claudeMemory} path={local.path} />
          </>
        ) : (
          <span className="text-faint">—</span>
        )}
      </td>
      <td className="px-3 py-2.5">
        <SyncCell repo={repo} />
        {result && (
          <div
            role="status"
            className={cx(
              'mt-1 flex max-w-[44ch] items-start gap-1 text-[12px]',
              result.ok ? 'text-ok' : 'text-danger',
            )}
          >
            {result.ok && <CheckIcon width="12" height="12" className="mt-0.5 shrink-0" />}
            {serverText(result.message)}
          </div>
        )}
      </td>
      <td className="px-3 py-2.5">
        <GitHubCell repo={repo} />
      </td>
      {atlasColumn && (
        <td className="px-3 py-2.5">
          <AtlasCell
            atlas={repo.atlas}
            href={atlasUrl && local ? atlasProjectUrl(atlasUrl, local.path) : null}
            auditable={repo.auditable}
            busy={busy}
            onAudit={() => onAudit(repo)}
          />
        </td>
      )}
      <td className="px-3 py-2.5 text-[12px] whitespace-nowrap text-muted" title={moved ?? ''}>
        {ago(moved) || '—'}
      </td>
      <td className="py-2.5 pr-4 pl-3 text-right">
        {local ? (
          <Button
            variant={needsUpdate(repo) ? 'primary' : 'ghost'}
            busy={busy}
            disabled={!needsUpdate(repo)}
            onClick={() => onUpdate(repo)}
            title={
              needsUpdate(repo)
                ? t.repoTable.updateTitle
                : t.repoTable.nothingToUpdate(noUpdateBecause(repo))
            }
          >
            {!busy && <ArrowDownIcon />}
            {t.repoTable.update}
          </Button>
        ) : (
          <Button busy={busy} onClick={() => onClone(repo)}>
            {!busy && <DownloadIcon />}
            {t.repoTable.clone}
          </Button>
        )}
      </td>
    </tr>
  )
}

export const RepoTable = ({
  repos,
  accounts,
  atlasUrl,
  busy,
  results,
  onClone,
  onUpdate,
  onDefaultBranch,
  onAudit,
}: {
  repos: RepoStatus[]
  /** The accounts to name on each row; empty when the table shows a single one. */
  accounts: Workspace[]
  /** The address of the code-atlas started from the page, while it runs: each clone links to it. */
  atlasUrl: string | null
  busy: ReadonlySet<string>
  results: Readonly<Record<string, ActionResult>>
  onClone: (repo: RepoStatus) => void
  onUpdate: (repo: RepoStatus) => void
  onDefaultBranch: (repo: RepoStatus) => void
  onAudit: (repo: RepoStatus) => void
}) => {
  const t = useT()
  if (repos.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-panel px-4 py-10 text-center text-muted shadow-card">
        {t.repoTable.noMatch}
      </div>
    )
  }
  const labels = new Map(accounts.map((account) => [account.login, account.label]))
  // A column only where it says something: a fleet without code-atlas gets none.
  const atlasColumn = repos.some((repo) => repo.atlas !== null || repo.auditable)
  const columns = atlasColumn ? 7 : 6
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-panel shadow-card">
      <table
        className={cx(
          'w-full border-collapse text-left',
          atlasColumn ? 'min-w-[1000px]' : 'min-w-[920px]',
        )}
      >
        <thead>
          <tr className="text-[11px] font-semibold tracking-wide text-faint uppercase">
            <th className="py-2.5 pr-3 pl-4 font-semibold">{t.repoTable.colRepo}</th>
            <th className="px-3 py-2.5 font-semibold">{t.repoTable.colClone}</th>
            <th className="px-3 py-2.5 font-semibold">{t.repoTable.colState}</th>
            <th className="px-3 py-2.5 font-semibold">{t.repoTable.colGitHub}</th>
            {atlasColumn && (
              <th
                className="px-3 py-2.5 font-semibold whitespace-nowrap"
                title={t.repoTable.atlasColTitle}
              >
                code-atlas
              </th>
            )}
            <th className="px-3 py-2.5 font-semibold">{t.repoTable.colLastCommit}</th>
            <th className="py-2.5 pr-4 pl-3" />
          </tr>
        </thead>
        {groupRepos(repos).map((group) => (
          <tbody key={group.name}>
            <tr className="border-t border-line bg-raised">
              <th
                colSpan={columns}
                scope="colgroup"
                className="px-4 py-1.5 text-[12px] font-semibold text-muted"
              >
                {group.name === ROOT_GROUP
                  ? t.model.rootGroup
                  : group.name === UNCLONED_GROUP
                    ? t.model.unclonedGroup
                    : group.name}
                <span className="ml-1.5 font-normal text-faint">{group.repos.length}</span>
              </th>
            </tr>
            {group.repos.map((repo) => (
              <Row
                key={repo.id}
                repo={repo}
                account={labels.get(repo.workspace) ?? null}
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
        ))}
      </table>
    </div>
  )
}
