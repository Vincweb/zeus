import type { ReactNode } from 'react'
import { mono } from './mono'

/** The words of the welcome page and the set-up of a parent folder. */
export const enWelcome = {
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
    openHome: (name: string) => `Open ${name}`,
    enter: 'Enter opens it too',
    choose: 'Choose your projects folder',
    orAccount: 'or straight to an account',
    account: (home: string, account: string) => `Open ${home} on the account ${account}`,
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
}
