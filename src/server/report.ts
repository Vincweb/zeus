import type { Orphan, RepoStatus, StatusPayload } from '../shared/types'

const SYNC: Record<RepoStatus['sync'], string> = {
  'not-cloned': 'not cloned',
  'up-to-date': 'up to date',
  behind: 'behind',
  ahead: 'to push',
  diverged: 'diverged',
  'no-upstream': 'no upstream',
}

const ORPHAN: Record<Orphan['reason'], string> = {
  'no-remote': 'no remote',
  'not-github': 'remote outside GitHub',
  'other-account': 'another GitHub account',
  'unknown-repo': 'repository GitHub no longer lists',
  'not-followed': 'repository not followed in this folder',
  duplicate: 'another copy of a followed repository',
}

/** How one clone stands, in a few words: the sync state, its counts, and the files in progress. */
export const describeSync = (repo: RepoStatus) => {
  const parts = [SYNC[repo.sync]]
  const local = repo.local
  if (local) {
    if (local.behind) parts.push(`-${local.behind}`)
    if (local.ahead) parts.push(`+${local.ahead}`)
    if (repo.remoteHasNew && !local.behind) parts.push('(to fetch)')
    if (local.dirtyFiles > 0) parts.push(`· ${local.dirtyFiles} changed`)
  }
  return parts.join(' ')
}

const table = (rows: string[][]) => {
  const widths = rows.reduce<number[]>(
    (current, row) => row.map((cell, index) => Math.max(current[index] ?? 0, cell.length)),
    [],
  )
  return rows
    .map((row) =>
      row
        .map((cell, index) => (index === row.length - 1 ? cell : cell.padEnd(widths[index] ?? 0)))
        .join('  ')
        .trimEnd(),
    )
    .join('\n')
}

/**
 * The status as the terminal shows it: one line per repository, then what needs a look.
 * `only` keeps one workspace — an account, by its login.
 */
export const renderStatus = (status: StatusPayload, only: string | null = null) => {
  const { home, workspaces, orphans, warnings } = status
  const repos = only
    ? status.repos.filter((repo) => repo.workspace.toLowerCase() === only.toLowerCase())
    : status.repos
  const count = (test: (repo: RepoStatus) => boolean) => repos.filter(test).length
  const accounts = workspaces
    .filter((workspace) => !workspace.hidden)
    .map((workspace) =>
      workspace.kind === 'user' ? `${workspace.label} (${workspace.login})` : workspace.login,
    )
  const lines = [
    `${home.label} — ${accounts.join(', ') || 'no account'}`,
    `${repos.length} followed repos · ${count((repo) => repo.local !== null)} cloned · ${count((repo) => repo.sync === 'behind' || repo.sync === 'diverged')} behind · ${count((repo) => (repo.local?.dirtyFiles ?? 0) > 0)} with changes · ${count((repo) => repo.remote.ci === 'failure')} failing CI`,
    '',
    table([
      ['REPO', 'ACCOUNT', 'FOLDER', 'BRANCH', 'STATE', 'CI'],
      ...repos.map((repo) => [
        repo.remote.name,
        repo.workspace,
        repo.local?.relativePath ?? '—',
        repo.local ? (repo.local.branch ?? '(detached)') : '—',
        describeSync(repo),
        repo.remote.ci === 'none' ? '—' : repo.remote.ci,
      ]),
    ]),
  ]
  if (orphans.length > 0 && !only) {
    lines.push('', 'Other git folders:')
    lines.push(table(orphans.map(({ repo, reason }) => [`  ${repo.relativePath}`, ORPHAN[reason]])))
  }
  // A large account is listed before it is detailed: its "0 failing CI" is then not a fact yet.
  const unread = repos.filter((repo) => !repo.remote.detailed && !repo.remote.isArchived).length
  if (unread > 0) {
    lines.push(
      '',
      `CI and PRs not read for ${unread} uncloned repos (large account) — "zeus status --full" waits for them.`,
    )
  }
  if (status.archived.length > 0) {
    lines.push('', `${status.archived.length} archived repos not listed.`)
  }
  for (const warning of warnings) lines.push('', `⚠ ${warning}`)
  return lines.join('\n')
}
