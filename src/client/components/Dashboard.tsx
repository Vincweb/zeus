import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { RepoStatus } from '../../shared/types'
import { WELCOME_PATH, type FleetSection } from '../../shared/routes'
import {
  auditRepo,
  cloneRepo,
  fetchDetails,
  fetchStatus,
  fetchToolVersions,
  switchToDefault,
  updateRepo,
} from '../api'
import { withDetails } from '../../shared/details'
import { attentionCounts, needsUpdate } from '../../shared/triage'
import { countsOf, leftOutOf, ofWorkspace, select, type Filter } from '../model'
import { rememberHome } from '../recent'
import { navigate } from '../router'
import { useT } from '../i18n'
import { serverText } from '../i18n/server'
import { AccountsDialog } from './AccountsDialog'
import { Archived } from './Archived'
import { CloneAllDialog } from './CloneAllDialog'
import { ClaudeDialog } from './ClaudeDialog'
import { CloneDialog } from './CloneDialog'
import { Footer } from './Footer'
import { NextSteps } from './NextSteps'
import { Opening } from './Opening'
import { Orphans } from './Orphans'
import { RepoTable } from './RepoTable'
import { RepoCount } from './RepoCount'
import { ReposDialog } from './ReposDialog'
import { Sidebar } from './Sidebar'
import { Summary } from './Summary'
import { TerminalDock } from './TerminalDock'
import { Tools, toolsStanding } from './Tools'
import { TopBar } from './TopBar'
import { ZeusUpdate } from './ZeusUpdate'
import { Button, Link, RefreshIcon } from './ui'
import { useConsole } from './useConsole'
import { useFollowed } from './useFollowed'
import { useRepoActions } from './useRepoActions'

/** How many clones are fetched at once by « Tout mettre à jour ». */
const PARALLEL_UPDATES = 4

/** How many repositories are cloned at once by « Tout cloner » — each is a full download. */
const PARALLEL_CLONES = 3

/**
 * One parent folder: its workspaces — one per GitHub account —, their repositories, what can be
 * done to them, the tools and the stray folders. The account in view and the part of the fleet on
 * screen come from the URL.
 */
export const Dashboard = ({
  root,
  workspace,
  section: asked,
}: {
  root: string
  workspace: string | null
  section: FleetSection
}) => {
  const t = useT()
  const queryClient = useQueryClient()
  // The first read and « Actualiser » ask GitHub again; the re-read after an action does not.
  const fresh = useRef(true)
  const status = useQuery({
    queryKey: ['status', root],
    queryFn: () => {
      const askGitHub = fresh.current
      fresh.current = false
      return fetchStatus(root, askGitHub)
    },
  })
  // A large account is listed first and detailed after: its CI and counts arrive here.
  const pending = status.data?.pendingDetails ?? 0
  const details = useQuery({
    queryKey: ['details', root, status.data?.generatedAt],
    queryFn: () => fetchDetails(root),
    enabled: pending > 0,
    staleTime: Infinity,
  })
  const {
    entries,
    running,
    unseenFailures,
    atlasUrl,
    selected,
    select: selectRun,
    isOpen: consoleOpen,
    toggle: toggleConsole,
    close: closeConsole,
    show: showRun,
    stop,
    dismiss,
  } = useConsole(status.isSuccess)

  // How the installed tools compare with their latest release: npm and GitHub are asked, so it
  // comes once the page is up, and is kept a while.
  const toolVersions = useQuery({
    queryKey: ['tool-versions', root],
    queryFn: () => fetchToolVersions(root),
    enabled: status.isSuccess,
    staleTime: 10 * 60 * 1000,
  })

  const [claudeOpen, setClaudeOpen] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [cloning, setCloning] = useState<RepoStatus | null>(null)
  const [confirmingAll, setConfirmingAll] = useState(false)

  const all = useMemo(
    () => withDetails(status.data?.repos ?? [], details.data?.details),
    [status.data, details.data],
  )
  const accounts = useMemo(
    () => (status.data?.workspaces ?? []).filter((account) => !account.hidden),
    [status.data],
  )
  // An account the URL names but the fleet does not hold falls back to everything.
  const account = accounts.find((candidate) => candidate.login === workspace) ?? null
  const single = account ?? (accounts.length === 1 ? (accounts[0] ?? null) : null)

  const repos = useMemo(() => ofWorkspace(all, account?.login ?? null), [all, account])
  // What GitHub lists in the accounts shown that this root leaves out, so a partly followed
  // organization is not read as the whole of it.
  const leftOut = (account ? [account] : accounts).reduce((sum, one) => sum + leftOutOf(one), 0)
  const counts = useMemo(() => countsOf(repos), [repos])
  const attention = useMemo(() => attentionCounts(repos), [repos])
  const shown = useMemo(() => select(repos, filter, search), [repos, filter, search])
  const narrowed = filter !== 'all' || search.trim() !== ''
  // What « Tout cloner » and « Tout mettre à jour » act on is what the table shows.
  const missing = useMemo(() => shown.filter((repo) => repo.local === null), [shown])
  const names = useMemo(() => new Map(all.map((repo) => [repo.id, repo.remote.name])), [all])

  // A root that opened is one worth offering again on the welcome page.
  const name = status.data?.home.name
  const logins = accounts.map((candidate) => candidate.login).join(',')
  useEffect(() => {
    if (name !== undefined)
      rememberHome({ root, name, accounts: logins.split(',').filter(Boolean) })
  }, [root, name, logins])

  const refresh = (askGitHub = false) => {
    fresh.current = askGitHub
    // What was just done is in the journal: the console and its badge follow.
    void queryClient.invalidateQueries({ queryKey: ['journal'] })
    return queryClient.invalidateQueries({ queryKey: ['status', root] })
  }

  const { busy, results, bulk, run, runAll } = useRepoActions(refresh)
  const followed = useFollowed({ root, workspace, refresh })

  const clone = (repo: RepoStatus, folder: string) => {
    setCloning(null)
    return run(repo.id, () => cloneRepo(root, repo.id, folder))
  }

  // Only the clones GitHub is ahead of: the others have nothing to bring.
  const late = shown.filter(needsUpdate)
  const updateAll = () =>
    runAll('update', late, PARALLEL_UPDATES, (repo) => updateRepo(root, repo.id))

  /** Each missing repository goes where the server puts it: the folder of its account. */
  const cloneAll = () => {
    setConfirmingAll(false)
    setFilter('all')
    return runAll('clone', missing, PARALLEL_CLONES, (repo) => cloneRepo(root, repo.id, null))
  }

  if (status.isPending) return <Opening root={root} />

  if (status.isError) {
    return (
      <div className="grid min-h-screen place-content-center px-6">
        <div className="max-w-lg rounded-xl border border-line bg-panel p-5 shadow-card">
          <h1 className="text-[15px] font-semibold">{t.dashboard.unreadable}</h1>
          <p className="mt-1 font-mono text-[12px] break-all text-muted">{root}</p>
          <p className="mt-2 text-[13px] text-danger">{status.error.message}</p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => void refresh(true)}>
              <RefreshIcon /> {t.dashboard.retry}
            </Button>
            <Link
              to={WELCOME_PATH}
              className="inline-flex h-7 items-center rounded-md px-2.5 text-[12px] font-medium text-accent hover:underline"
            >
              {t.dashboard.chooseOther}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const { home, workspaces, orphans, tools, warnings, archived, generatedAt } = status.data
  // Like the table, the archived of the account in the tab — of every account under « Tous ».
  const archivedHere = account
    ? archived.filter((repo) => repo.workspace === account.login)
    : archived
  // A part of the fleet the URL names and this folder does not have falls back on its repositories.
  const section =
    (asked === 'tools' && tools.length === 0) || (asked === 'folders' && orphans.length === 0)
      ? 'repos'
      : asked
  const versions = toolVersions.data?.versions ?? {}
  // Another account, another part of the fleet: the same screen, looked at afresh.
  const go = (to: string) => {
    setFilter('all')
    navigate(to, { replace: true })
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="flex min-h-screen flex-col side:flex-row">
      <Sidebar
        root={root}
        home={home}
        accounts={accounts}
        account={account}
        single={single}
        repos={all}
        section={section}
        tools={toolsStanding(tools, versions)}
        folders={{
          count: orphans.length,
          busy: orphans.filter(({ repo }) => repo.dirtyFiles > 0).length,
        }}
        terminal={{ isOpen: consoleOpen, running: running.length, unseenFailures }}
        onGo={go}
        onTerminal={toggleConsole}
        onAccounts={followed.editAccounts}
        onRepos={followed.chooseRepos}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 pt-4 pb-10 sm:px-6">
          <TopBar
            section={section}
            search={search}
            onSearch={setSearch}
            generatedAt={generatedAt}
            bulk={bulk}
            refreshing={status.isFetching && !bulk}
            claude={home.claude.connected}
            onRefresh={() => void refresh(true)}
            onClaude={() => setClaudeOpen(true)}
          />

          {warnings.length > 0 && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-warn/40 bg-warn-soft px-4 py-2.5 text-[12.5px] text-warn"
            >
              {warnings.map((warning) => (
                <div key={warning}>{serverText(warning)}</div>
              ))}
            </div>
          )}

          <ZeusUpdate zeus={toolVersions.data?.zeus ?? null} />

          <main className="mt-5">
            {section === 'tools' && (
              <Tools
                root={root}
                tools={tools}
                names={names}
                terminal={home.terminal}
                versions={versions}
                onInstalled={() => {
                  void refresh()
                  void queryClient.invalidateQueries({ queryKey: ['tool-versions', root] })
                }}
                runs={entries}
                onStarted={showRun}
                onShow={showRun}
                onStop={stop}
              />
            )}

            {section === 'folders' && <Orphans orphans={orphans} />}

            {section === 'repos' && (
              <>
                <Summary
                  counts={counts}
                  attention={attention}
                  filter={filter}
                  onFilter={setFilter}
                />
                <RepoCount
                  shown={shown.length}
                  total={repos.length}
                  archived={archivedHere.length}
                  leftOut={leftOut}
                  reading={details.isFetching ? pending : null}
                />

                <div className="mt-4">
                  <RepoTable
                    repos={shown}
                    accounts={account === null && accounts.length > 1 ? accounts : []}
                    atlasUrl={atlasUrl}
                    narrowed={narrowed}
                    busy={busy}
                    results={results}
                    bulk={{
                      busy: bulk !== null,
                      late: late.length,
                      onUpdateAll: () => void updateAll(),
                      onCloneAll: single ? () => setConfirmingAll(true) : null,
                    }}
                    onClone={setCloning}
                    onUpdate={({ id }) => void run(id, () => updateRepo(root, id))}
                    onDefaultBranch={({ id }) => void run(id, () => switchToDefault(root, id))}
                    onAudit={({ id }) => void run(id, () => auditRepo(root, id))}
                  />
                </div>

                <div className="mt-8 flex flex-col gap-6 empty:hidden">
                  <NextSteps home={home} />
                  <Archived
                    archived={archivedHere}
                    accounts={account === null && accounts.length > 1 ? accounts : []}
                  />
                </div>
              </>
            )}
          </main>

          <Footer version={home.version} zeus={toolVersions.data?.zeus ?? null} />
        </div>

        {consoleOpen && (
          <TerminalDock
            entries={entries}
            selected={selected}
            onSelect={selectRun}
            onStop={stop}
            onDismiss={dismiss}
            onClose={closeConsole}
          />
        )}
      </div>

      {claudeOpen && <ClaudeDialog root={root} home={home} onClose={() => setClaudeOpen(false)} />}

      {confirmingAll && single && (
        <CloneAllDialog
          home={home}
          account={single}
          missing={missing}
          onCancel={() => setConfirmingAll(false)}
          onConfirm={() => void cloneAll()}
        />
      )}

      {followed.editingAccounts && (
        <AccountsDialog
          accounts={workspaces}
          saving={followed.savingAccounts}
          error={followed.accountsError}
          onCancel={followed.closeAccounts}
          onSave={(hidden) => void followed.saveAccounts(hidden)}
        />
      )}

      {followed.choosingRepos && (
        <ReposDialog
          key={followed.choosingRepos.login}
          account={followed.choosingRepos}
          saving={followed.savingRepos}
          error={followed.reposError}
          onCancel={followed.closeRepos}
          onSave={(repos) => void followed.saveRepos(repos)}
        />
      )}

      {cloning && (
        <CloneDialog
          key={cloning.id}
          repo={cloning}
          home={home}
          accounts={accounts}
          onCancel={() => setCloning(null)}
          onConfirm={(folder) => void clone(cloning, folder)}
        />
      )}
    </div>
  )
}
