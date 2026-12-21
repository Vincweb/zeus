import type { ReactNode } from 'react'
import { mono } from './mono'

/** The words of what is done from the page: tools, dialogs, the terminal, Claude. */
export const enActions = {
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
}
