import type { ReactNode } from 'react'
import { mono } from './mono'

/** The words of a fleet: its repositories, their state, what is left aside. */
export const enFleet = {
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
      `git fetch on the ${clones} in the table that are behind, then a fast-forward wherever nothing stands in the way. Never a merge.`,
    updateAll: 'Update all',
  },

  sidebar: {
    fleet: 'Fleet',
    allRepos: 'All repos',
    alsoHere: 'Also in this folder',
    tools: 'Tools',
    toInstall: (count: number) => `${count} to install`,
    running: (count: number) => `${count} running`,
    idle: 'nothing running',
  },

  summary: {
    toHandle: (count: number) => `${count} ${count === 1 ? 'repo' : 'repos'} to handle`,
    allCurrent: 'Everything is up to date',
    nothingCloned: 'Nothing is cloned on this machine yet',
    noRepo: 'No repository followed',
    scope: (followed: number, cloned: number) =>
      `of ${followed} followed · ${cloned} cloned on this machine`,
    filters: 'Filter the repositories',
    all: 'All',
    allHint: 'Every followed repository',
    toClone: 'To clone',
    toCloneHint: 'On GitHub, not on this machine',
    behind: 'Behind',
    behindHint: 'GitHub has commits the clone does not',
    dirty: 'Changes in progress',
    dirtyHint: 'Uncommitted files',
    ahead: 'To push',
    aheadHint: 'Local commits not pushed',
    ci: 'Failing CI',
    ciHint: 'On the main branch',
  },

  nextSteps: {
    title: 'To do here',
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
        title:
          'The clone and GitHub each have commits the other does not: to settle by hand, Zeus never merges.',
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
    update: 'Update',
    clone: 'Clone',
    noMatch: 'No repository matches.',
    groups: {
      attention: { title: 'To handle', hint: 'behind, changed, to push or failing CI' },
      current: { title: 'Up to date', hint: 'nothing to do' },
      uncloned: { title: 'Not cloned yet', hint: 'on GitHub, not on this machine' },
    },
    cloneAll: 'Clone all…',
    cloneAllPick: 'pick an account to clone them all',
    colRepo: 'Repo',
    colClone: 'Clone',
    colState: 'State',
    colGitHub: 'GitHub',
    atlasColTitle:
      'The score code-atlas recorded in the repository: its reference, not a measure of today',
    colLastCommit: 'Last commit',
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
}
