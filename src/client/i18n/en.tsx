import type { HomeInfo } from '../../shared/types'
import type { ReactNode } from 'react'

const mono = (text: string) => <span className="font-mono">{text}</span>

/**
 * Every word the page shows, in English. The French file mirrors this object key for key — the
 * type check is what keeps the two in step. Text that needs a number or a name is a function.
 */
export const en = {
  locale: 'en-GB',
  colon: ':',
  justNow: 'just now',

  meta: {
    title: 'Zeus — your repositories, at a glance',
  },

  language: {
    label: 'Language',
  },

  welcome: {
    footer: (
      <>
        Serves this machine only. Reads GitHub with your {mono('gh')}, your clones with{' '}
        {mono('git')}, and keeps no token.
      </>
    ) as ReactNode,
  },

  hero: {
    badge: 'Repository orchestrator · runs on your machine',
    title: 'Your whole fleet of repositories,',
    titleAccent: 'at a single glance.',
    text: 'Zeus follows the repositories of your GitHub accounts and their clones on this machine. It tells you which are behind, where uncommitted work is lying around, what CI says — and lets you clone or update in one click, never forcing a merge.',
    open: 'Open your fleet',
    how: 'How it works',
  },

  fleetArt: {
    label:
      'Zeus in the middle, linked to eight repositories: five up to date, one behind, one to push, one not cloned yet',
    ok: 'up to date',
    behind: 'behind',
    ahead: 'to push',
    none: 'not cloned',
  },

  pitch: {
    featuresTitle: 'What Zeus does for you',
    features: [
      {
        title: 'Nothing to list, nothing to sort',
        text: 'You pick a parent folder. Your accounts come from gh, your repositories from GitHub, your clones from a scan: a workspace is a GitHub account, and each clone is tied to its repository by its remote.',
      },
      {
        title: 'The real state, touching nothing',
        text: 'Behind GitHub, uncommitted changes, commits to push, CI, open PRs, repositories never cloned, git folders nobody follows.',
      },
      {
        title: 'Clone and update, straight ahead',
        text: 'One repository or the whole fleet: a fetch, then a fast-forward wherever nothing stands in the way. Never a merge, a rebase or a stash.',
      },
      {
        title: 'Cross-project tools',
        text: 'code-atlas, Claude Code plugins and the others: where each one is in place, and one click to install it — on the machine, in Claude Code, or in a repository’s clone.',
      },
    ],
    stepsTitle: 'How it works',
    steps: [
      {
        title: 'A parent folder',
        text: 'The one your projects live in. Zeus puts a .zeus/ folder there and nothing else: it finds it again from any subfolder, and nothing is moved.',
      },
      {
        title: 'Zeus brings both sides together',
        text: 'GitHub, read with your gh. Your clones, read with git. Reading writes nothing, and nothing leaves your machine.',
      },
      {
        title: 'You look, then you act',
        text: 'From this page, from the terminal, or from Claude Code: a session opened on the workspace asks Zeus where to work.',
      },
    ],
    boundaryTitle: 'Zeus orchestrates, it does not analyse',
    boundaryText:
      'What shows when looking at one repository belongs to that repository’s tool. What takes several repositories belongs to Zeus. The two fit together: Zeus runs and gathers, it does not redo the analysis.',
    zeusScope: 'the fleet',
    zeusPoints: [
      'which repositories exist, and where their clones are',
      'where each one stands: behind, work in progress, CI',
      'the same move on several repositories at once',
    ],
    atlasScope: 'one project',
    atlasPoints: [
      'the architecture: features, layers, dependencies',
      'the quality: rules, score, AI audits',
      'what reads in the code of a single repository',
    ],
    nextTitle: 'Next',
    nextIntro: 'Not there yet — planned, in this order or another:',
    next: [
      'What is not on GitHub: stashes, branches with no remote',
      'Services: deployments and quotas',
    ],
    trust: [
      {
        title: 'Local',
        text: 'This page only answers this machine, and refuses any other origin.',
      },
      {
        title: 'No token kept',
        text: 'Zeus reads GitHub with your gh: it sees what that login sees, nothing more.',
      },
      {
        title: 'Always straight ahead',
        text: 'An update moves a branch forward or leaves it where it is. It never merges.',
      },
    ],
  },

  install: {
    title: 'Install Zeus on another machine',
    intro:
      'Nothing to carry over: your repositories are on GitHub, and Zeus keeps nothing else. On a new computer, three commands are enough, then all that is left is to clone.',
    steps: [
      {
        title: 'The prerequisites',
        text: 'Node 20 or later, git, and GitHub’s command line. On macOS, with Homebrew:',
        note: 'Elsewhere: nodejs.org, git-scm.com and cli.github.com.' as string | null,
      },
      {
        title: 'Sign in to GitHub',
        text: 'Once per machine. Zeus reads GitHub with this sign-in and keeps no token.',
        note: null,
      },
      {
        title: 'Start Zeus in your projects folder',
        text: 'In an empty folder or a full one: Zeus opens this page and guides you.',
        note: 'If this machine sends the @vincweb scope to another registry (~/.npmrc), the command answers 404: add --@vincweb:registry=https://registry.npmjs.org after npx.',
      },
    ],
    then: 'Then Zeus checks the machine, asks for the parent folder of your projects, and finds your accounts and repositories on its own —',
    seeSetup: 'see the setup',
  },

  homes: {
    title: 'Your projects folders',
    subtitle: 'A parent folder, your GitHub accounts inside: one workspace per account.',
    launchedHere: 'Started here',
    opened: (when: string) => `Opened ${when}`,
    workspaces: 'workspace',
    workspacesMany: 'workspaces',
    open: 'Open',
    forgetTitle: 'Forget this folder — nothing is deleted on disk',
    forgetLabel: (name: string) => `Forget the folder ${name}`,
    checkFailed: 'the check failed',
    openOther: 'Open another folder',
    pathPlaceholder: '~/Projects',
    pathHelp: 'A folder Zeus already follows, or any folder inside one.',
    notFollowed: 'Zeus does not follow this folder yet',
    gitFound: 'git folder found',
    gitFoundMany: 'git folders found',
    inside: 'inside.',
    follow: 'Follow it',
    searching: 'Looking for folders…',
    none: 'No folder followed yet. Pick the parent folder of your projects, or open one by its path.',
    newFolder: 'New folder',
    newFolderText:
      'Zeus checks the machine, asks for the parent folder of your projects, and finds your GitHub accounts on its own.',
    choose: 'Choose a folder',
  },

  footer: {
    newerTitle: 'A newer version of Zeus is published on npm',
    available: (version: string) => `${version} available`,
    whatsNew: 'what’s new',
    devTitle: 'The page comes from Vite: Zeus is under development',
    promise: (
      <>serves this machine only · reads GitHub with your {mono('gh')} · keeps no token</>
    ) as ReactNode,
    report: 'Report a problem',
  },

  setup: {
    requestFailed: 'the request failed',
    seeGh: 'see https://cli.github.com for your system',
    seeGit: 'see https://git-scm.com/downloads for your system',
    version: (version: string | null) => `version ${version ?? 'unknown'}`,
    notFound: 'not found',
    ghNotFound: 'not found — Zeus reads GitHub through it',
    account: 'GitHub account',
    signedInAs: (login: string) => `signed in as ${login}`,
    notSignedIn: 'not signed in',
    checkOnceGh: 'to check once gh is installed',
    loginHelp:
      'Run this command in a terminal, answer its questions, then come back and check. Zeus does not sign you in itself: it never sees your password or your token.',
    ghSays: 'What gh says:',
    clones: 'Clones',
    ssh: 'over SSH: GitHub knows your key',
    https: 'over HTTPS, with gh’s sign-in: no SSH key known to GitHub here',
    home: 'Home',
    back: 'Back to the welcome page',
    title: 'Choose your projects folder',
    intro: (
      <>
        Zeus asks for one thing only: the parent folder where your clones live — or will. Your
        accounts come from {mono('gh')}, your repositories from GitHub: there is nothing to list or
        sort. Nothing is created before the last button.
      </>
    ) as ReactNode,
    machineStep: 'This machine',
    checking: 'Checking git, gh and your sign-in…',
    recheck: 'Check again',
    folderStep: 'The parent folder',
    folderLabel:
      'Where your projects are — existing clones are found there, new ones will go there',
    folderPlaceholder: '~/Projects',
    folderDefault: 'The folder Zeus was started in is offered by default.',
    alreadyFollowed: 'Zeus already follows this folder.',
    openIt: 'Open it',
    insideFleet: 'This folder is already inside a fleet Zeus follows.',
    openThat: 'Open that one',
    willCreate: (label: string): ReactNode => (
      <>{mono(label)} does not exist yet: it will be created.</>
    ),
    found: (count: string, label: string): ReactNode => (
      <>
        {count} under {mono(label)}. Nothing is moved: Zeus only adds a {mono('.zeus/')} folder.
      </>
    ),
    gitFound: 'git folder found',
    gitFoundMany: 'git folders found',
    empty: (label: string): ReactNode => (
      <>
        No git folder under {mono(label)} yet: your repositories will be to clone. Zeus only adds a{' '}
        {mono('.zeus/')} folder.
      </>
    ),
    accountsStep: 'Your accounts',
    accountsLater: 'Once git and your GitHub account are in place.',
    readingAccounts: 'Reading your accounts…',
    noAccount: 'no account found',
    accountsHelp:
      'Each GitHub account is a workspace: a repository belongs to the account that owns it, and a new clone goes into a folder named after it. Uncheck an account to leave it aside; you can come back to it.',
    yourAccount: 'Your account',
    organization: 'Organization',
    follow: 'Follow this folder',
    willDo: (label: string | undefined) =>
      `Creates ${label ?? 'this folder'}/.zeus/, then opens your fleet.`,
    stepOneLeft: 'One check is left to settle in step 1.',
    takenHint: 'This folder is already followed: open it.',
    giveFolder: 'Give the parent folder of your projects.',
  },

  api: {
    failed: (status: number) => `the request failed (${status})`,
  },

  model: {
    diverged: 'the branch has diverged from GitHub: to settle by hand',
    ahead: 'up to date with GitHub — local commits are left to push',
    noUpstream: 'the branch tracks no remote branch',
    upToDate: 'already up to date with GitHub',
    rootGroup: 'At the root',
    unclonedGroup: 'Not cloned yet',
  },

  prompt: {
    orchestrator: (home: HomeInfo) =>
      `You are in ${home.root}: the parent folder of my projects. Zeus follows my GitHub repositories there — one workspace per account — and their clones.

Take stock of my fleet:

1. With Zeus's MCP tools: \`fleet\` with \`filter: "attention"\`, then \`home\` for the other git folders. If they are not available, run this command instead, which gives a table (add \`--workspace <account>\` for a single account): ${home.statusCommand}
2. Tell me in one sentence whether anything needs my attention, then, most urgent first: work that could be lost (uncommitted changes, unpushed commits), failing CI, clones that are behind, PRs that are waiting.
3. Suggest one or two concrete next steps, and wait for my answer.

Change nothing for now: no clone, no update, no change in any repository. To work in a repository, open a session in the folder of its clone (\`clone.path\`, given by the \`repo\` tool).`,
  },

  nav: {
    home: 'Home: choose a folder',
    changeFolder: 'Change folder',
  },

  opening: {
    title: 'Zeus is going round your fleet…',
    reposOf: (accounts: string) => `the repositories of ${accounts}`,
    yourAccounts: 'your accounts, and the repositories of each',
    machine: 'This machine',
    clonesUnder: (label: string) => `the clones under ${label}`,
    slow: 'GitHub is taking longer than usual to answer. Zeus is waiting for it.',
    wait: 'A few seconds: the time GitHub takes to answer. Nothing is changed while reading.',
  },

  dashboard: {
    requestFailed: 'the request failed',
    bulkUpdate: 'Updating',
    bulkClone: 'Cloning',
    unreadable: 'Zeus could not read this folder',
    retry: 'Try again',
    chooseOther: 'Choose another folder',
    signedInAs: (login: string) => ` · signed in as ${login}`,
    readAt: (time: string) => `Read at ${time}`,
    terminalTitle:
      'What Zeus’s server has run — clones, updates, installs, tools — and what it answered',
    terminal: 'Terminal',
    failedSince: (count: number) => `${count} failed since last time`,
    refresh: 'Refresh',
    claudeTitle:
      'What a Claude Code session opened here knows of the fleet, and the prompt that starts it',
    claude: 'Drive with Claude',
    all: 'All',
    accounts: 'Followed accounts…',
    repos: 'Followed repos…',
    search: 'Search for a repository',
    searchPlaceholder: 'Search a repo, a language, a folder…',
    repo: 'repo',
    reposMany: 'repos',
    of: (shown: number, total: string) => `${shown} of ${total}`,
    archived: 'archived hidden',
    archivedMany: 'archived hidden',
    notFollowed: 'not followed',
    notFollowedMany: 'not followed',
    reading: (repos: string) => `Reading CI and PRs of ${repos}…`,
    clone: 'clone',
    clonesMany: 'clones',
    updateAllTitle: (clones: string) =>
      `git fetch on the ${clones} that are behind, then a fast-forward wherever nothing stands in the way. Never a merge.`,
    nothingToUpdate: 'Nothing to update: no clone in view is behind GitHub',
    updateAll: 'Update all',
  },

  repoTable: {
    sync: {
      'not-cloned': {
        label: 'Not cloned',
        title: 'This repository has no clone under the parent folder.',
      },
      'up-to-date': { label: 'Up to date', title: 'The clone has everything GitHub has.' },
      behind: { label: 'Behind', title: 'GitHub has commits this clone does not.' },
      ahead: { label: 'To push', title: 'This clone has commits that are not on GitHub.' },
      diverged: {
        label: 'Diverged',
        title: 'The clone and GitHub each have commits the other does not.',
      },
      'no-upstream': {
        label: 'No upstream',
        title: 'The current branch tracks no remote branch.',
      },
    },
    ci: { success: 'CI green', failure: 'CI failing', pending: 'CI running' },
    behindBy: (count: number) => `${count} behind`,
    aheadBy: (count: number) => `${count} ahead`,
    dirtyTitle: 'Modified or new files, not committed yet.',
    change: 'change',
    changesMany: 'changes',
    readingCi: 'Reading CI and PRs…',
    openPr: 'open PR',
    openPrsMany: 'open PRs',
    issue: 'issue',
    issuesMany: 'issues',
    auditTitle:
      'Never audited: runs code-atlas --update-baseline --skip-commands in this clone.\nIt records the score in .code-atlas/baseline.json, a file to commit. Static rules only: no lint, no tests.',
    audit: 'Audit',
    scoreOf: (when: string | null, families: string) =>
      `Score of the code-atlas reference${when ? ` recorded on ${when}` : ''}${families ? ` — ${families}` : ''}`,
    inPlace: 'set up',
    inPlaceTitle: 'code-atlas is set up here, with no score recorded',
    runToOpen: 'Start code-atlas to open this project in one click.',
    openInAtlas: 'Open this project in code-atlas',
    memoryKinds: {
      'broken-link': 'broken links',
      orphan: 'outside the index',
      'dead-index': 'index lines with no file',
      'index-cut': 'index too long',
      'no-frontmatter': 'no frontmatter',
      'no-name': 'no name:',
      'name-not-slug': 'name: that is not a slug',
      'name-off-filename': 'name: unlike the file name',
      'no-description': 'no description:',
      'type-at-root': 'type: misplaced',
      'no-type': 'no type',
      'unknown-type': 'unknown type',
    } as Record<string, string>,
    memoryTitle: (kinds: string, path: string) =>
      `The Claude Code memory of this clone, according to claude-context-viewer${kinds ? `: ${kinds}` : ''}\nThe detail: claude-context-viewer memory ${path}`,
    memory: (problems: string) => `Memory: ${problems}`,
    problem: 'problem',
    problemsMany: 'problems',
    private: 'Private repository',
    archived: 'Archived',
    ownerTitle: 'The GitHub account that owns this repository',
    detached: 'detached HEAD',
    file: 'modified or new file',
    filesMany: 'modified or new files',
    switchBlocked: (files: string) => `Unavailable: ${files} — commit or put them away first`,
    switchTitle: (branch: string | null) =>
      `git fetch, git switch ${branch ?? ''}, then a fast-forward if it is behind. The branch left keeps its commits.`,
    backTo: (branch: string | null) => `Back to ${branch ?? ''}`,
    updateTitle: 'git fetch, then a fast-forward if nothing stands in the way. Never a merge.',
    nothingToUpdate: (why: string) => `Nothing to update: ${why}`,
    update: 'Update',
    clone: 'Clone',
    noMatch: 'No repository matches.',
    colRepo: 'Repo',
    colClone: 'Clone',
    colState: 'State',
    colGitHub: 'GitHub',
    atlasColTitle:
      'The score code-atlas recorded in the repository: its reference, not a measure of today',
    colLastCommit: 'Last commit',
  },

  tools: {
    scopes: {
      repo: 'Per project',
      machine: 'On the machine',
      'claude-plugin': 'Claude Code plugin',
    },
    onMachine: 'Installed on the machine',
    notOnMachine: 'Not installed on the machine',
    onDemand: 'On demand',
    installed: (version: string | null) => `Installed${version ? ` · ${version}` : ''}`,
    notInstalled: 'Not installed',
    copied: 'Command copied',
    copy: (command: string) => `Copy the command: ${command}`,
    requestFailed: 'the request failed',
    inRepo: (name: string) => ` in ${name}`,
    openedInTerminal: 'Opened in Terminal',
    installedVersion: (version: string | null) => `Installed: ${version ?? '?'}`,
    available: (version: string) => `${version} available`,
    latest: (version: string) => `Latest version: ${version}`,
    upToDate: 'up to date',
    running: 'Running',
    showOutput: 'Show the output',
    open: 'Open',
    stop: 'Stop',
    repoToRun: (name: string) => `Repository to run ${name} in`,
    launchTitle: (command: string, place: string) =>
      `Runs ${command}${place} — what it writes shows in Zeus’s terminal`,
    launch: 'Run',
    update: 'Update…',
    install: 'Install…',
    terminalTitle: (place: string, command: string) => `Open in Terminal${place}: ${command}`,
    terminalLabel: (name: string) => `Open ${name} in Terminal`,
    title: 'Cross-project tools',
    missing: (count: number) => `${count} not installed`,
    updateOne: 'update',
    updatesMany: 'updates',
    intro: (terminal: boolean): ReactNode => (
      <>
        Zeus’s own, plus the ones {mono('.zeus/config.json')} adds. “Run” starts it inside Zeus, and
        its terminal (top of the page) shows what it writes
        {terminal ? '; the terminal icon opens it in Terminal instead' : ''}. Installing and
        updating first show what will run.
      </>
    ),
  },

  common: {
    requestFailed: 'the request failed',
    close: 'Close',
    cancel: 'Cancel',
  },

  installDialog: {
    update: 'Update',
    install: 'Install',
    byHand: 'Zeus does not install it in one click: here is its command, to run yourself.',
    whichRepo: 'In which repository',
    willRun: 'What Zeus will run',
    perRepo:
      'Added to the chosen repository, as a development dependency — not for the whole machine. With that repository’s package manager (bun, pnpm, yarn or npm, from its lockfile); it must be clean, and the addition is left to commit there.',
    plugin: 'Restart Claude Code afterwards to load the plugin.',
    machine: 'For the whole machine.',
  },

  console: {
    states: { running: 'Running', ok: 'Done', failed: 'Failed', stopped: 'Stopped' },
    kinds: { zeus: 'Server', action: 'Action', tool: 'Tool' },
    empty:
      'Nothing yet: clones, updates, installs and tools started from here show here, with what they write.',
    close: 'Close',
    closeEntry: (title: string) => `Close ${title}`,
    output: 'Output',
    open: (url: string) => `Open ${url}`,
    stop: 'Stop',
    title: 'Terminal',
    subtitle: 'what Zeus’s server has run, and what it answered',
    closeFinished: (count: number) => `Close the finished ones (${count})`,
    closeTerminal: 'Close the terminal',
  },

  summary: {
    all: 'Followed repos',
    cloned: (count: number) => `${count} cloned on this machine`,
    toClone: 'To clone',
    toCloneHint: 'on GitHub, not local',
    behind: 'Behind',
    behindHint: 'GitHub has more commits',
    dirty: 'Changes in progress',
    dirtyHint: 'uncommitted files',
    ahead: 'To push',
    aheadHint: 'local commits not pushed',
    ci: 'Failing CI',
    ciHint: 'on the main branch',
  },

  nextSteps: {
    title: 'To do here',
    notCloned: (count: number) =>
      `${count} ${count === 1 ? 'repo not cloned yet' : 'repos not cloned yet'}`,
    wouldGo: (folder: string, login: string): ReactNode => (
      <>
        Each would go into {mono(folder)}, the folder of the {login} account: the same organisation
        as on GitHub.
      </>
    ),
    severalAccounts:
      'Across several accounts. Pick an account in the tabs to clone what it is missing, or clone one repository at a time from its row.',
    cloneAll: 'Clone all…',
    claudeTitle: 'Claude does not see this fleet yet',
    claudeText: (label: string, above: string | null): ReactNode => (
      <>
        With Zeus’s MCP server, a Claude Code session opened in {mono(label)} or in one of its
        clones knows the repositories, the path of each clone, which one is behind or being changed.{' '}
        {above !== null && (
          <>
            The {mono('.mcp.json')} in {mono(above)} is of no use here: you can delete it.{' '}
          </>
        )}
        This command declares it for all your sessions, to type anywhere: it writes nothing in{' '}
        {mono(label)}.
      </>
    ),
  },

  cloneDialog: {
    title: (name: string) => `Clone ${name}`,
    intro: (home: string): ReactNode => (
      <>
        From GitHub, under {mono(`${home}/`)}. By default in the folder of its account, as on
        GitHub.
      </>
    ),
    folder: (home: string) => `Destination folder, under ${home}/`,
    rootPlaceholder: '(root)',
    folderHelp: 'Empty for the root. A folder that does not exist yet is created.',
    clone: 'Clone',
  },

  cloneAll: {
    title: (repos: string, login: string) => `Clone ${repos} of ${login}`,
    intro: (https: boolean, folder: string): ReactNode => (
      <>
        From GitHub, over {https ? 'HTTPS with gh’s sign-in' : 'SSH'}, three at a time, into{' '}
        {mono(folder)}. A folder that already exists is never overwritten: the repository is then
        reported as failed and left as it is.
      </>
    ),
    aLot: (count: number) =>
      `${count} repositories is a sizeable download. You can also clone only the ones you need, one by one.`,
    clone: (repos: string) => `Clone ${repos}`,
  },

  reposDialog: {
    title: (login: string) => `Followed repos of ${login}`,
    intro:
      'All checked, Zeus follows the whole account, future repositories included. Otherwise only the ones you check: the others leave the table, the actions and the answers to Claude.',
    nothing: (login: string) => `GitHub listed nothing for ${login}.`,
    search: 'Search for a repository',
    searchPlaceholder: 'Search a repo…',
    checkAll: 'Check all',
    uncheckAll: 'Uncheck all',
    allFollowed: (repos: string) => `All followed: ${repos}`,
    someFollowed: (count: number, repos: string) => `${count} followed of ${repos}`,
    noMatch: 'No repository matches.',
    checkOne: (login: string) =>
      `Check at least one repository. To follow nothing of ${login}, uncheck the account in “Followed accounts”.`,
    save: 'Save',
  },

  accountsDialog: {
    title: 'Followed accounts',
    intro: (
      <>
        Each GitHub account your {mono('gh')} sees is a workspace. Uncheck the ones you do not want
        in this folder.
      </>
    ) as ReactNode,
  },

  zeusUpdate: {
    npmBefore: 'Install the new version:',
    npmAfter: 'Then stop this Zeus (Ctrl+C in the terminal it runs in) and start it again.',
    npxBefore:
      'Stop this Zeus (Ctrl+C in the terminal it runs in), then start it again asking for the latest version:',
    unknownBefore: 'Update Zeus the way you installed it, then start it again.',
    label: 'New version of Zeus',
    released: (latest: string) => `Zeus ${latest} is out`,
    runsOn: (installed: string) => ` — this page runs on ${installed}.`,
    notes: 'See what’s new',
    hide: 'Hide until the next version',
  },

  claudeDialog: {
    title: 'Drive with Claude',
    wired: (scope: 'project' | 'user' | 'local' | null): ReactNode => (
      <>
        This folder is wired to Claude Code:{' '}
        {scope === 'project' ? (
          <>its {mono('.mcp.json')} declares</>
        ) : (
          <>
            {mono('~/.claude.json')} declares,{' '}
            {scope === 'user' ? 'for all your folders' : 'for this folder'},
          </>
        )}{' '}
        Zeus’s MCP server. A session opened here asks it where to work, then opens a session in the
        repository concerned.
      </>
    ),
    knowsTitle: 'What it knows',
    knows:
      'the accounts and their repositories, the path of each clone, which are behind, changed or ready, CI, the tools in place.',
    doesTitle: 'What it does when you ask',
    does: 'update (fast-forward only), clone, put a clean clone back on its default branch, run a first code-atlas audit, install a tool.',
    doesNotTitle: 'What it does not do',
    doesNot: 'analyse a project: for that, it works in the repository, with its own tools.',
  },

  claudeActions: {
    opened: 'Opened in Claude',
    open: 'Open in Claude',
    copied: 'Copied',
    copy: 'Copy the prompt',
    hide: 'Hide the prompt',
    show: 'Show the prompt',
    help: 'Opens a new session in the Claude app, on this folder. The prompt is filled in, never sent: you read it and send it yourself.',
  },

  orphans: {
    reasons: {
      'no-remote': { label: 'No remote', hint: 'This git folder only exists on this machine.' },
      'not-github': {
        label: 'Remote outside GitHub',
        hint: 'Its origin is not a GitHub repository.',
      },
      'other-account': {
        label: 'Another GitHub account',
        hint: 'Its origin is a repository of an account that is not followed: someone else’s, or an account you left aside.',
      },
      'unknown-repo': {
        label: 'No longer listed by GitHub',
        hint: 'Its origin is a repository of one of your accounts that GitHub no longer lists: renamed, or deleted.',
      },
      'not-followed': {
        label: 'Repository not followed',
        hint: 'Its origin is a repository of a followed account, that you unchecked in “Followed repos”.',
      },
      duplicate: {
        label: 'Duplicate copy',
        hint: 'Another folder is already the clone of this repository.',
      },
    },
    title: 'Other git folders',
    busy: (count: number) => `${count} with changes`,
    intro:
      'Found under the parent folder, with no followed repository to match. Zeus does not touch them.',
  },

  archived: {
    title: 'Archived repos',
    intro:
      'Read-only on GitHub and not cloned here, so out of the table. An archived repository that has a clone stays there.',
    pushed: (when: string) => `last push ${when}`,
  },

  command: {
    copy: 'Copy the command',
    copyThis: (command: string) => `Copy the command: ${command}`,
  },

  // @@sections
}

export type Strings = typeof en
