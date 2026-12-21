import { atlasProjectUrl } from '../../shared/routes'
import type { ActionResult, RepoStatus } from '../../shared/types'
import { ago, plural } from '../format'
import { useT } from '../i18n'
import { serverText } from '../i18n/server'
import { needsUpdate, noUpdateBecause } from '../model'
import { AtlasCell, GitHubCell, MemoryBadge, SyncCell } from './RepoCells'
import {
  ArrowDownIcon,
  Badge,
  BranchIcon,
  Button,
  CheckIcon,
  DownloadIcon,
  Language,
  LockIcon,
  cx,
} from './ui'

/** One repository of the table: what it is, its clone, how the two compare, what can be done. */
export const RepoRow = ({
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
