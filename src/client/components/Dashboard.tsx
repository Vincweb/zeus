import { useEffect, useMemo, useState } from 'react'
import type { RepoStatus } from '../../shared/types'
import type { FleetSection } from '../../shared/routes'
import { auditRepo, cloneRepo, switchToDefault, updateRepo } from '../api'
import { attentionCounts, needsUpdate, triage } from '../../shared/triage'
import { countsOf, leftOutOf, ofWorkspace, select, type Filter } from '../model'
import { rememberHome } from '../recent'
import { navigate } from '../router'
import { serverText } from '../i18n/server'
import { AccountsDialog } from './AccountsDialog'
import { Archived } from './Archived'
import { CloneAllDialog } from './CloneAllDialog'
import { ClaudeDialog } from './ClaudeDialog'
import { CloneDialog } from './CloneDialog'
import { Commands, type Overlay } from './Commands'
import { Footer } from './Footer'
import { NextSteps } from './NextSteps'
import { Opening } from './Opening'
import { Orphans } from './Orphans'
import { RepoCount } from './RepoCount'
import { RepoDetail } from './RepoDetail'
import { RepoTable } from './RepoTable'
import { ReposDialog } from './ReposDialog'
import { Sidebar } from './Sidebar'
import { Summary } from './Summary'
import { TerminalDock } from './TerminalDock'
import { Tools, toolsStanding } from './Tools'
import { TopBar } from './TopBar'
import { Unreadable } from './Unreadable'
import { ZeusUpdate } from './ZeusUpdate'
import { useConsole } from './useConsole'
import { useFleet } from './useFleet'
import { useFollowed } from './useFollowed'
import { useOpenInClaude } from './useOpenInClaude'
import { useRepoActions } from './useRepoActions'
import { useRepoCursor } from './useRepoCursor'

/** How many clones are fetched at once by « Tout mettre à jour ». */
const PARALLEL_UPDATES = 4

/** How many repositories are cloned at once by « Tout cloner » — each is a full download. */
const PARALLEL_CLONES = 3

/**
 * One parent folder: its workspaces — one per GitHub account —, their repositories, what can be
 * done to them, the tools and the stray folders. The account in view, the part of the fleet on
 * screen and the repository whose detail is open come from the URL.
 */
export const Dashboard = ({
  root,
  workspace,
  section: asked,
  repo: opened,
}: {
  root: string
  workspace: string | null
  section: FleetSection
  repo: string | null
}) => {
  const { status, all, reading, toolVersions, refresh, refreshTools } = useFleet(root)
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

  const [claudeOpen, setClaudeOpen] = useState(false)
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [cloning, setCloning] = useState<RepoStatus | null>(null)
  const [confirmingAll, setConfirmingAll] = useState(false)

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
  // In the order of the table: its three piles, one after the other.
  const listed = useMemo(() => triage(shown).flatMap((pile) => pile.repos), [shown])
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

  const { busy, results, bulk, run, runAll } = useRepoActions(refresh)
  const claude = useOpenInClaude(root)
  // A part of the fleet the URL names and this folder does not have falls back on its repositories.
  const section =
    (asked === 'tools' && !status.data?.tools.length) ||
    (asked === 'folders' && !status.data?.orphans.length)
      ? 'repos'
      : asked
  const cursor = useRepoCursor({
    root,
    workspace,
    listing: section === 'repos',
    opened,
    all,
    listed,
  })
  const { detailed } = cursor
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
      <Unreadable root={root} message={status.error.message} onRetry={() => void refresh(true)} />
    )
  }

  const { home, workspaces, orphans, tools, warnings, archived, generatedAt } = status.data
  // Like the table, the archived of the account in the tab — of every account under « Tous ».
  const archivedHere = account
    ? archived.filter((repo) => repo.workspace === account.login)
    : archived
  const versions = toolVersions?.versions ?? {}
  // Another account, another part of the fleet: the same screen, looked at afresh.
  const go = (to: string) => {
    setFilter('all')
    navigate(to, { replace: true })
    window.scrollTo({ top: 0 })
  }

  const owned = account === null && accounts.length > 1
  const onRepo = {
    onClone: setCloning,
    onUpdate: ({ id }: RepoStatus) => void run(id, () => updateRepo(root, id)),
    onDefaultBranch: ({ id }: RepoStatus) => void run(id, () => switchToDefault(root, id)),
    onAudit: ({ id }: RepoStatus) => void run(id, () => auditRepo(root, id)),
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
        <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-4 pt-4 pb-10 sm:px-6">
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
            onCommands={() => setOverlay('palette')}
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

          <ZeusUpdate zeus={toolVersions?.zeus ?? null} />

          {/* It takes the height the page has left: the footer stays at the bottom of the window. */}
          <main className="mt-5 flex-1">
            {section === 'tools' && (
              <Tools
                root={root}
                tools={tools}
                names={names}
                terminal={home.terminal}
                versions={versions}
                onInstalled={refreshTools}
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
                  reading={reading}
                />

                <div className="mt-4">
                  <RepoTable
                    repos={shown}
                    owned={owned}
                    atlasUrl={atlasUrl}
                    narrowed={narrowed}
                    selected={detailed?.id ?? null}
                    marked={detailed ? null : (cursor.current?.id ?? null)}
                    detailOf={cursor.detailOf}
                    busy={busy}
                    results={results}
                    bulk={{
                      busy: bulk !== null,
                      late: late.length,
                      onUpdateAll: () => void updateAll(),
                      onCloneAll: single ? () => setConfirmingAll(true) : null,
                    }}
                    onOpen={cursor.open}
                    {...onRepo}
                  />
                </div>

                <div className="mt-8 flex flex-col gap-6 empty:hidden">
                  <NextSteps home={home} />
                  <Archived archived={archivedHere} accounts={owned ? accounts : []} />
                </div>
              </>
            )}
          </main>

          <Footer version={home.version} zeus={toolVersions?.zeus ?? null} />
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

      {detailed && (
        <RepoDetail
          repo={detailed}
          home={home.label}
          atlasUrl={atlasUrl}
          busy={busy.has(detailed.id)}
          result={results[detailed.id]}
          claude={claude.opening?.id === detailed.id ? claude.opening : null}
          onPrevious={cursor.before && (() => cursor.move(-1))}
          onNext={cursor.after && (() => cursor.move(1))}
          onClose={cursor.close}
          onClaude={claude.open}
          {...onRepo}
        />
      )}

      <Commands
        overlay={overlay}
        onOverlay={setOverlay}
        root={root}
        workspace={account?.login ?? null}
        home={home}
        accounts={accounts}
        has={{ tools: tools.length > 0, folders: orphans.length > 0 }}
        repos={all}
        listed={listed}
        current={cursor.current}
        detail={detailed !== null}
        busy={busy}
        late={bulk ? 0 : late.length}
        terminalOpen={consoleOpen}
        act={{
          ...onRepo,
          open: cursor.open,
          go,
          move: cursor.move,
          close: cursor.close,
          onClaude: claude.open,
          refresh: () => void refresh(true),
          terminal: toggleConsole,
          updateAll: () => void updateAll(),
          drive: () => setClaudeOpen(true),
          accounts: followed.editAccounts,
        }}
      />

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
