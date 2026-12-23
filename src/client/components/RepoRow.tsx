import { useEffect, useRef } from 'react'
import { atlasProjectUrl } from '../../shared/routes'
import type { ActionResult, RepoStatus } from '../../shared/types'
import { ago, plural } from '../format'
import { useT } from '../i18n'
import { serverText } from '../i18n/server'
import { needsUpdate } from '../../shared/triage'
import { AtlasCell, GitHubCell, MemoryBadge, SyncCell } from './RepoCells'
import {
  ArrowDownIcon,
  Badge,
  BranchIcon,
  Button,
  CheckIcon,
  DownloadIcon,
  Language,
  Link,
  LockIcon,
  Spinner,
  cx,
} from './ui'

/**
 * The columns a narrow table leaves to the detail of a repository: where the clone is, what
 * code-atlas recorded, the last commit. They come back once the table has the room.
 */
export const WIDE = 'hidden @min-[940px]:table-cell'

/**
 * What GitHub says, and a column of its own for the state, stay until the table is as narrow as a
 * phone: there the state is said under the name.
 */
export const ROOMY = 'hidden @min-[520px]:table-cell'

/**
 * One repository of the table: what it is, its clone, how the two compare, what can be done. Its
 * name — or anywhere on its row that is not a button — opens its detail beside the list.
 */
export const RepoRow = ({
  repo,
  owned,
  selected,
  marked,
  to,
  onOpen,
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
  /** Several accounts share the table: each repository is named with the account that owns it. */
  owned: boolean
  /** Its detail is the one open beside the list. */
  selected: boolean
  /** The keys are on this row: Enter opens its detail. */
  marked: boolean
  /** The address of the fleet with its detail open. */
  to: string
  onOpen: (id: string) => void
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
  // The row whose detail opens from elsewhere — the next one, a link — comes into view.
  const row = useRef<HTMLTableRowElement>(null)
  useEffect(() => {
    if (selected || marked) row.current?.scrollIntoView({ block: 'nearest' })
  }, [selected, marked])
  const state = (
    <>
      <SyncCell repo={repo} />
      {/* Where the clone column is away, a branch that is not the default one is said here. */}
      {offDefault && (
        <div className="mt-1 @min-[940px]:hidden">
          <Badge>
            <BranchIcon width="11" height="11" />
            {local.branch ?? t.repoTable.detached}
          </Badge>
        </div>
      )}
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
    </>
  )
  return (
    <tr
      ref={row}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a, button')) return
        onOpen(repo.id)
      }}
      className={cx(
        'cursor-pointer border-t border-line-soft align-top',
        selected ? 'bg-accent-soft' : 'hover:bg-raised',
        marked && 'shadow-[inset_3px_0_0_var(--color-accent-fill)]',
      )}
    >
      <td className="py-2.5 pr-3 pl-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <Link
            to={to}
            onGo={() => onOpen(repo.id)}
            aria-current={selected ? 'true' : undefined}
            className="text-[13.5px] font-semibold text-text hover:text-accent hover:underline"
          >
            {owned && (
              <span className="font-normal text-muted" title={t.repoTable.ownerTitle}>
                {remote.owner}/
              </span>
            )}
            {remote.name}
          </Link>
          {remote.isPrivate && (
            <span title={t.repoTable.private} className="text-faint">
              <LockIcon width="12" height="12" />
            </span>
          )}
          {remote.isArchived && <Badge>{t.repoTable.archived}</Badge>}
          <span className="hidden @min-[520px]:contents">
            <Language name={remote.language} />
          </span>
        </div>
        <div className="mt-1 @min-[520px]:hidden">{state}</div>
        {remote.description && (
          <div
            className="mt-0.5 line-clamp-1 max-w-[52ch] text-[12px] text-muted"
            title={remote.description}
          >
            {remote.description}
          </div>
        )}
      </td>
      <td className={cx('px-3 py-2.5', WIDE)}>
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
      <td className={cx('px-3 py-2.5', ROOMY)}>{state}</td>
      <td className={cx('px-3 py-2.5', ROOMY)}>
        <GitHubCell repo={repo} />
      </td>
      {atlasColumn && (
        <td className={cx('px-3 py-2.5', WIDE)}>
          <AtlasCell
            atlas={repo.atlas}
            href={atlasUrl && local ? atlasProjectUrl(atlasUrl, local.path) : null}
            auditable={repo.auditable}
            busy={busy}
            onAudit={() => onAudit(repo)}
          />
        </td>
      )}
      <td
        className={cx('px-3 py-2.5 text-[12px] whitespace-nowrap text-muted', WIDE)}
        title={moved ?? ''}
      >
        {ago(moved) || '—'}
      </td>
      {/* A button only where there is something to do: the state says why there is none. */}
      <td className="py-2.5 pr-4 pl-3 text-right">
        {local === null ? (
          <Button busy={busy} onClick={() => onClone(repo)}>
            {!busy && <DownloadIcon />}
            {t.repoTable.clone}
          </Button>
        ) : needsUpdate(repo) ? (
          <Button
            variant="primary"
            busy={busy}
            onClick={() => onUpdate(repo)}
            title={t.repoTable.updateTitle}
          >
            {!busy && <ArrowDownIcon />}
            {t.repoTable.update}
          </Button>
        ) : (
          busy && <Spinner className="inline-block" />
        )}
      </td>
    </tr>
  )
}
