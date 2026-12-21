import type { ActionResult, RepoStatus, Workspace } from '../../shared/types'
import { useT } from '../i18n'
import { ROOT_GROUP, UNCLONED_GROUP, groupRepos } from '../model'
import { RepoRow } from './RepoRow'
import { cx } from './ui'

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
              <RepoRow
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
