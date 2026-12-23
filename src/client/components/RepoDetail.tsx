import { useState, type ReactNode } from 'react'
import { concernOf, type Concern } from '../../shared/triage'
import type { ActionResult, RepoStatus } from '../../shared/types'
import { openRepoInClaude } from '../api'
import { ago, plural } from '../format'
import { useT } from '../i18n'
import { serverText } from '../i18n/server'
import { AtlasFacts, ClaudeFacts, CloneFacts, GitHubFacts, Out } from './RepoFacts'
import {
  ArrowDownIcon,
  Badge,
  Button,
  CheckIcon,
  ChevronIcon,
  CloseIcon,
  DownloadIcon,
  Language,
  LockIcon,
  SparkIcon,
  cx,
} from './ui'

type Standing = Concern | 'uncloned'

const CARD: Record<Standing, { box: string; dot: string }> = {
  uncloned: { box: 'border-line bg-raised', dot: 'bg-faint' },
  update: { box: 'border-warn/40 bg-warn-soft', dot: 'bg-warn' },
  diverged: { box: 'border-danger/40 bg-danger-soft', dot: 'bg-danger' },
  dirty: { box: 'border-accent/30 bg-accent-soft', dot: 'bg-accent-fill' },
  ahead: { box: 'border-info/40 bg-info-soft', dot: 'bg-info' },
  ci: { box: 'border-danger/40 bg-danger-soft', dot: 'bg-danger' },
}

/**
 * The first thing to handle about a repository, said in a sentence, with the button that settles
 * it where there is one. A repository with nothing to handle gets no card.
 */
const StandingCard = ({
  repo,
  home,
  busy,
  onClone,
  onUpdate,
}: {
  repo: RepoStatus
  home: string
  busy: boolean
  onClone: (repo: RepoStatus) => void
  onUpdate: (repo: RepoStatus) => void
}) => {
  const t = useT()
  const { local, remote } = repo
  const standing: Standing | null = local === null ? 'uncloned' : concernOf(repo)
  if (standing === null) return null
  const say = t.detail.standing
  const files = plural(local?.dirtyFiles ?? 0, t.repoTable.file, t.repoTable.filesMany)
  const said: Record<Standing, { title: string; text: ReactNode; action?: ReactNode }> = {
    uncloned: {
      title: say.uncloned.title,
      text: say.uncloned.text(home),
      action: (
        <Button busy={busy} onClick={() => onClone(repo)}>
          {!busy && <DownloadIcon />}
          {t.repoTable.clone}
        </Button>
      ),
    },
    update: {
      title: say.update.title(local?.behind ?? 0),
      text: (
        <>
          {say.update.text(remote.defaultBranch)}
          {(local?.modifiedFiles ?? 0) > 0 && ` ${say.update.held}`}
        </>
      ),
      action: (
        <>
          <Button variant="primary" busy={busy} onClick={() => onUpdate(repo)}>
            {!busy && <ArrowDownIcon />}
            {t.repoTable.update}
          </Button>
          <span className="text-[11.5px] opacity-80">{t.repoTable.updateTitle}</span>
        </>
      ),
    },
    diverged: { title: t.repoTable.sync.diverged.label, text: t.repoTable.sync.diverged.title },
    dirty: { title: files.charAt(0).toUpperCase() + files.slice(1), text: say.dirty },
    ahead: { title: say.ahead(local?.ahead ?? 0), text: t.repoTable.sync.ahead.title },
    ci: {
      title: say.ci.title(remote.defaultBranch),
      text: say.ci.text,
      action: <Out href={`${remote.url}/actions`}>{t.detail.runs}</Out>,
    },
  }
  const { title, text, action } = said[standing]
  return (
    <div className={cx('rounded-xl border px-4 py-3', CARD[standing].box)}>
      <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-text">
        <span className={cx('size-2 shrink-0 rounded-full', CARD[standing].dot)} />
        {title}
      </h3>
      <p className="mt-1.5 text-[12.5px] leading-5 text-text">{text}</p>
      {action && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">{action}</div>
      )}
    </div>
  )
}

/**
 * A session of the Claude app on the clone, opened empty: Claude is invited, never launched. The
 * server finds the folder itself — the page only names the repository.
 */
const OpenInClaude = ({ root, id }: { root: string; id: string }) => {
  const t = useT()
  const [state, setState] = useState<'idle' | 'pending' | 'done'>('idle')
  const [error, setError] = useState<string | null>(null)
  const open = () => {
    setState('pending')
    setError(null)
    openRepoInClaude(root, id)
      .then(() => {
        setState('done')
        window.setTimeout(() => setState('idle'), 2500)
      })
      .catch((reason: unknown) => {
        setState('idle')
        setError(reason instanceof Error ? reason.message : t.common.requestFailed)
      })
  }
  return (
    <>
      <Button busy={state === 'pending'} onClick={open} title={t.detail.openInClaudeTitle}>
        {state !== 'pending' && <SparkIcon />}
        {state === 'done' ? t.detail.openedInClaude : t.detail.openInClaude}
      </Button>
      {error && (
        <p role="alert" className="order-last basis-full text-[12px] text-danger">
          {error}
        </p>
      )}
    </>
  )
}

/** A square button that says what it does to a screen reader and on hover. */
const IconButton = ({
  label,
  onClick,
  children,
}: {
  label: string
  /** Null where there is nowhere to go: the button stays in place, and says so. */
  onClick: (() => void) | null
  children: ReactNode
}) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    disabled={!onClick}
    onClick={onClick ?? undefined}
    className="inline-flex size-7 items-center justify-center rounded-md border border-line bg-panel text-text transition-colors hover:bg-raised disabled:text-faint disabled:hover:bg-panel"
  >
    {children}
  </button>
)

/**
 * One repository in full, beside the list: what there is to handle first and the button for it,
 * its clone, what GitHub says, what code-atlas and Claude Code hold on it. A column of its own on
 * a wide window, a sheet over the page on a narrow one. Everything here is read from the status
 * the list was built from — opening it asks nothing more.
 */
export const RepoDetail = ({
  root,
  repo,
  home,
  atlasUrl,
  busy,
  result,
  onPrevious,
  onNext,
  onClose,
  onClone,
  onUpdate,
  onDefaultBranch,
  onAudit,
}: {
  root: string
  repo: RepoStatus
  /** The parent folder, as the page names it: `~/Projects`. */
  home: string
  atlasUrl: string | null
  busy: boolean
  result: ActionResult | undefined
  /** Null at either end of the list. */
  onPrevious: (() => void) | null
  onNext: (() => void) | null
  onClose: () => void
  onClone: (repo: RepoStatus) => void
  onUpdate: (repo: RepoStatus) => void
  onDefaultBranch: (repo: RepoStatus) => void
  onAudit: (repo: RepoStatus) => void
}) => {
  const t = useT()
  const { remote, local } = repo
  const moved = remote.headCommittedAt ?? remote.pushedAt
  return (
    <>
      <div className="fixed inset-0 z-20 bg-black/40 xl:hidden" onClick={onClose} />
      <aside
        aria-labelledby="detail-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose()
        }}
        className="fixed inset-y-0 right-0 z-30 flex w-[min(100vw,26rem)] flex-col border-l border-line bg-panel shadow-lift xl:sticky xl:top-0 xl:z-0 xl:h-screen xl:w-[25rem] xl:shrink-0 xl:self-start xl:shadow-none"
      >
        <header className="flex items-start gap-3 border-b border-line px-5 pt-4 pb-3.5">
          <div className="min-w-0 flex-1">
            <h2 id="detail-title" className="text-[16px] leading-6 font-semibold break-words">
              <span className="font-normal text-muted">{remote.owner}/</span>
              {remote.name}
              {remote.isPrivate && (
                <span title={t.repoTable.private} className="ml-1.5 inline-block text-faint">
                  <LockIcon width="13" height="13" />
                </span>
              )}
            </h2>
            {remote.description && (
              <p className="mt-0.5 text-[12.5px] text-muted">{remote.description}</p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
              <Language name={remote.language} />
              {remote.isPrivate && <span>{t.detail.private}</span>}
              {remote.isArchived && <Badge>{t.repoTable.archived}</Badge>}
              {moved && <span title={moved}>{t.detail.lastCommit(ago(moved))}</span>}
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <IconButton label={t.detail.previous} onClick={onPrevious}>
              <ChevronIcon className="-rotate-90" />
            </IconButton>
            <IconButton label={t.detail.next} onClick={onNext}>
              <ChevronIcon className="rotate-90" />
            </IconButton>
            <IconButton label={t.detail.close} onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-6 [&>section:first-child]:mt-0">
          <StandingCard repo={repo} home={home} busy={busy} onClone={onClone} onUpdate={onUpdate} />
          {result && (
            <div
              role="status"
              className={cx(
                'mt-2.5 flex items-start gap-1.5 text-[12.5px]',
                result.ok ? 'text-ok' : 'text-danger',
              )}
            >
              {result.ok && <CheckIcon width="13" height="13" className="mt-0.5 shrink-0" />}
              {serverText(result.message)}
            </div>
          )}
          <CloneFacts repo={repo} home={home} busy={busy} onDefaultBranch={onDefaultBranch} />
          <GitHubFacts repo={repo} />
          <AtlasFacts repo={repo} atlasUrl={atlasUrl} busy={busy} onAudit={onAudit} />
          <ClaudeFacts repo={repo} />
        </div>

        <footer className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
          {local && <OpenInClaude key={repo.id} root={root} id={repo.id} />}
          <a
            href={remote.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-panel px-2.5 text-[12px] font-medium text-text hover:bg-raised"
          >
            {t.detail.onGitHub}
          </a>
        </footer>
      </aside>
    </>
  )
}
