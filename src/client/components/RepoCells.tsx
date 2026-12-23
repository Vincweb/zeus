import type { ReactNode } from 'react'
import type { CiState, RepoStatus } from '../../shared/types'
import { plural } from '../format'
import { useT } from '../i18n'
import { ArrowUpRightIcon, Badge, Button, cx, type Tone } from './ui'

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

export const SyncCell = ({ repo }: { repo: RepoStatus }) => {
  const t = useT()
  const sync = t.repoTable.sync[repo.sync]
  const local = repo.local
  const counts = [
    local?.behind ? t.repoTable.behindBy(local.behind) : null,
    local?.ahead ? t.repoTable.aheadBy(local.ahead) : null,
  ].filter((count) => count !== null)
  // A clone that diverged has two counts: the second has its own pill, so that a narrow table
  // can put it on a line of its own instead of growing wider than its place.
  const [first, ...others] = counts
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge tone={SYNC_TONE[repo.sync]} title={sync.title}>
        {sync.label}
        {first && <span className="font-normal opacity-80">· {first}</span>}
      </Badge>
      {others.map((count) => (
        <Badge key={count} tone={SYNC_TONE[repo.sync]} title={sync.title}>
          <span className="font-normal opacity-80">{count}</span>
        </Badge>
      ))}
      {local !== null && local.dirtyFiles > 0 && (
        <Badge tone="accent" title={t.repoTable.dirtyTitle}>
          {plural(local.dirtyFiles, t.repoTable.change, t.repoTable.changesMany)}
        </Badge>
      )}
    </div>
  )
}

/** What GitHub says of a repository — or that it has not said yet, for one still being read. */
export const GitHubCell = ({ repo }: { repo: RepoStatus }) => {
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
    <div className="flex flex-col gap-0.5 text-[12px] whitespace-nowrap text-muted">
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
export const AtlasCell = ({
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
export const MemoryBadge = ({
  memory,
  path,
}: {
  memory: RepoStatus['claudeMemory']
  path: string
}) => {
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
