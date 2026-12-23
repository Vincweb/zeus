import { useState, type ReactNode } from 'react'
import { atlasProjectUrl } from '../../shared/routes'
import type { RepoStatus } from '../../shared/types'
import { plural } from '../format'
import { useT } from '../i18n'
import { ArrowUpRightIcon, Badge, BranchIcon, Button, CheckIcon, CopyIcon, cx } from './ui'

const Section = ({
  title,
  aside,
  children,
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
}) => (
  <section className="mt-6">
    <h3 className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wide text-faint uppercase">
      {title}
      {aside && <span className="font-normal tracking-normal normal-case">{aside}</span>}
    </h3>
    <dl className="mt-2.5 grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-2.5 text-[12.5px]">
      {children}
    </dl>
  </section>
)

const Fact = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <>
    <dt className="text-muted">{label}</dt>
    <dd className="min-w-0 text-text">{children}</dd>
  </>
)

/** A link that leaves the page, for GitHub or for a tool's own page. */
export const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="inline-flex items-center gap-1 text-accent hover:underline"
  >
    {children}
    <ArrowUpRightIcon width="11" height="11" />
  </a>
)

const CopyPath = ({ path }: { path: string }) => {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const copy = () => {
    void navigator.clipboard.writeText(path).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <button
      type="button"
      onClick={copy}
      title={copied ? t.detail.pathCopied : t.detail.copyPath}
      aria-label={t.detail.copyPath}
      className={cx(
        'ml-1.5 inline-flex rounded p-0.5 align-middle',
        copied ? 'text-ok' : 'text-muted hover:text-text',
      )}
    >
      {copied ? <CheckIcon width="13" height="13" /> : <CopyIcon width="13" height="13" />}
    </button>
  )
}

/** The clone of a repository: where it is, on which branch, how far from GitHub, what is changed. */
export const CloneFacts = ({
  repo,
  home,
  busy,
  onDefaultBranch,
}: {
  repo: RepoStatus
  /** The parent folder, as the page names it: `~/Projects`. */
  home: string
  busy: boolean
  onDefaultBranch: (repo: RepoStatus) => void
}) => {
  const t = useT()
  const { local, remote } = repo
  if (!local) return null
  const offDefault = remote.defaultBranch !== null && local.branch !== remote.defaultBranch
  const gap = [
    local.behind ? t.detail.toReceive(local.behind) : null,
    local.ahead ? t.detail.toPush(local.ahead) : null,
  ].filter(Boolean)
  return (
    <Section title={t.detail.clone}>
      <Fact label={t.detail.folder}>
        <span className="font-mono text-[12px] break-all">
          {home}/{local.relativePath}
        </span>
        <CopyPath path={local.path} />
      </Fact>
      <Fact label={t.detail.branch}>
        <span className="inline-flex items-center gap-1 font-mono text-[12px]">
          <BranchIcon width="12" height="12" className="text-muted" />
          {local.branch ?? t.repoTable.detached}
        </span>
        {local.upstream && (
          <span className="ml-2 text-muted">{t.detail.follows(local.upstream)}</span>
        )}
        {/* A button only where the way back is open: a clone with changes says what it waits for. */}
        {offDefault &&
          (local.dirtyFiles > 0 ? (
            <p className="mt-1 text-[12px] text-muted">
              {t.detail.backBlocked(
                remote.defaultBranch,
                plural(local.dirtyFiles, t.repoTable.file, t.repoTable.filesMany),
              )}
            </p>
          ) : (
            <div className="mt-1.5">
              <Button
                disabled={busy}
                onClick={() => onDefaultBranch(repo)}
                title={t.repoTable.switchTitle(remote.defaultBranch)}
              >
                <BranchIcon width="12" height="12" />
                {t.repoTable.backTo(remote.defaultBranch)}
              </Button>
            </div>
          ))}
      </Fact>
      <Fact label={t.detail.gap}>
        {repo.sync === 'no-upstream' ? (
          <span className="text-muted">{t.repoTable.sync['no-upstream'].title}</span>
        ) : gap.length > 0 ? (
          gap.join(' · ')
        ) : repo.sync === 'behind' ? (
          t.detail.unfetched
        ) : (
          <span className="text-muted">{t.detail.level}</span>
        )}
      </Fact>
      <Fact label={t.detail.changes}>
        {local.dirtyFiles > 0 ? (
          plural(local.dirtyFiles, t.repoTable.file, t.repoTable.filesMany)
        ) : (
          <span className="text-muted">{t.detail.none}</span>
        )}
      </Fact>
    </Section>
  )
}

const CI_DOT = { success: 'bg-ok', failure: 'bg-danger', pending: 'bg-warn', none: null } as const

/** What GitHub says of a repository — or that it has not said yet, for one still being read. */
export const GitHubFacts = ({ repo }: { repo: RepoStatus }) => {
  const t = useT()
  const { remote } = repo
  const dot = CI_DOT[remote.ci]
  const counted = (count: number, href: string) =>
    count > 0 ? (
      <Out href={href}>{t.detail.open(count)}</Out>
    ) : (
      <span className="text-muted">{t.detail.none}</span>
    )
  return (
    <Section title="GitHub">
      {remote.detailed ? (
        <>
          <Fact label={t.detail.ci}>
            {remote.ci !== 'none' && dot ? (
              <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className={cx('size-2 rounded-full', dot)} />
                  {t.repoTable.ci[remote.ci]}
                </span>
                <Out href={`${remote.url}/actions`}>{t.detail.runs}</Out>
              </span>
            ) : (
              <span className="text-muted">{t.detail.none}</span>
            )}
          </Fact>
          <Fact label={t.detail.pullRequests}>
            {counted(remote.openPullRequests, `${remote.url}/pulls`)}
          </Fact>
          <Fact label={t.detail.issues}>{counted(remote.openIssues, `${remote.url}/issues`)}</Fact>
        </>
      ) : (
        !remote.isArchived && (
          <Fact label={t.detail.ci}>
            <span className="text-muted">{t.detail.reading}</span>
          </Fact>
        )
      )}
      {remote.defaultBranch && (
        <Fact label={t.detail.defaultBranch}>
          <span className="font-mono text-[12px]">{remote.defaultBranch}</span>
        </Fact>
      )}
    </Section>
  )
}

const scoreTone = (score: number) => (score >= 90 ? 'ok' : score >= 70 ? 'warn' : 'danger')

const BAR = { ok: 'bg-ok', warn: 'bg-warn', danger: 'bg-danger' } as const

/**
 * What code-atlas recorded in a clone: its score by family, a reference accepted on a given day —
 * not a measure of now. Where it has recorded none and could, its first audit is a click away.
 */
export const AtlasFacts = ({
  repo,
  atlasUrl,
  busy,
  onAudit,
}: {
  repo: RepoStatus
  /** The address code-atlas announced, while it runs under Zeus. */
  atlasUrl: string | null
  busy: boolean
  onAudit: (repo: RepoStatus) => void
}) => {
  const t = useT()
  const { atlas, local } = repo
  const score = atlas?.score ?? null
  if (!local || (!atlas && !repo.auditable)) return null
  const when = score?.savedAt ? new Date(score.savedAt).toLocaleDateString(t.locale) : null
  const page = atlasUrl ? atlasProjectUrl(atlasUrl, local.path) : null
  return (
    <Section
      title="code-atlas"
      aside={
        score && (
          <span className="inline-flex items-center gap-2 text-[12px] text-muted">
            <Badge tone={scoreTone(score.overall)}>{score.overall}</Badge>
            {when && t.detail.recorded(when)}
          </span>
        )
      }
    >
      {score?.families.map(({ family, score: value }) => (
        <Fact key={family} label={<span className="font-mono text-[12px]">{family}</span>}>
          <span className="flex items-center gap-2.5">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-soft">
              <span
                className={cx('block h-full rounded-full', BAR[scoreTone(value)])}
                style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
              />
            </span>
            <span className="w-7 text-right tabular-nums">{value}</span>
          </span>
        </Fact>
      ))}
      <div className="col-span-2 text-[12px] text-muted">
        {!score &&
          (repo.auditable ? (
            <Button disabled={busy} onClick={() => onAudit(repo)} title={t.repoTable.auditTitle}>
              {t.repoTable.audit}
            </Button>
          ) : (
            t.repoTable.inPlaceTitle
          ))}
        {atlas &&
          (page ? (
            <Out href={page}>{t.repoTable.openInAtlas}</Out>
          ) : (
            score && <span className="text-faint">{t.repoTable.runToOpen}</span>
          ))}
      </div>
    </Section>
  )
}

/** What Claude Code finds in a clone: its CLAUDE.md, and what its memory has to look at. */
export const ClaudeFacts = ({ repo }: { repo: RepoStatus }) => {
  const t = useT()
  const { local, claudeMemory: memory } = repo
  if (!local) return null
  const kinds = Object.entries(memory?.kinds ?? {})
    .map(([kind, count]) => `${count} ${t.repoTable.memoryKinds[kind] ?? kind}`)
    .join(' · ')
  return (
    <Section title={t.detail.claude}>
      <Fact label="CLAUDE.md">
        {local.hasClaudeMd ? (
          t.detail.present
        ) : (
          <span className="text-muted">{t.detail.absent}</span>
        )}
      </Fact>
      {memory && (
        <Fact label={t.detail.memory}>
          {memory.issues > 0 ? (
            <>
              <Badge tone="warn">
                {plural(memory.issues, t.repoTable.problem, t.repoTable.problemsMany)}
              </Badge>
              {kinds && <p className="mt-1 text-[12px] text-muted">{kinds}</p>}
              <p className="mt-1 text-[11.5px] break-words text-faint">
                {t.detail.memorySource(local.path)}
              </p>
            </>
          ) : (
            <span className="text-muted">{t.detail.memoryFine}</span>
          )}
        </Fact>
      )}
    </Section>
  )
}
