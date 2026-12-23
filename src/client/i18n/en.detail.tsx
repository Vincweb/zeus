/** The words of the detail of a repository, opened beside the list. */
export const enDetail = {
  detail: {
    previous: 'Previous repository',
    next: 'Next repository',
    close: 'Close the detail',
    private: 'Private',
    lastCommit: (when: string) => `Last commit ${when}`,
    standing: {
      uncloned: {
        title: 'Not cloned on this machine',
        text: (home: string) => `On GitHub, with no clone under ${home}.`,
      },
      update: {
        title: (count: number) =>
          count > 0 ? `Behind by ${count} ${count === 1 ? 'commit' : 'commits'}` : 'Behind',
        text: (branch: string | null) =>
          `GitHub has commits${branch ? ` on ${branch}` : ''} that this clone does not have yet.`,
        held: 'Tracked files are modified: the update will fetch, and leave the branch where it is.',
      },
      dirty: 'Not committed yet.',
      ahead: (count: number) => `${count} ${count === 1 ? 'commit' : 'commits'} to push`,
      ci: {
        title: (branch: string | null) => `CI is failing${branch ? ` on ${branch}` : ''}`,
        text: 'The last commit of the default branch did not pass.',
      },
    },
    clone: 'Clone',
    folder: 'Folder',
    copyPath: 'Copy the path of the clone',
    pathCopied: 'Path copied',
    branch: 'Branch',
    follows: (upstream: string) => `follows ${upstream}`,
    backBlocked: (branch: string | null, files: string) =>
      `Going back on ${branch ?? ''} waits for a clean clone: ${files}.`,
    gap: 'Gap',
    toReceive: (count: number) => `${count} to receive`,
    toPush: (count: number) => `${count} to push`,
    level: 'level with its upstream',
    unfetched: 'new commits on GitHub, not fetched yet',
    changes: 'Changes',
    none: 'none',
    ci: 'CI',
    runs: 'See the runs',
    pullRequests: 'Pull requests',
    issues: 'Issues',
    open: (count: number) => `${count} open`,
    defaultBranch: 'Default branch',
    reading: 'being read…',
    recorded: (when: string) => `recorded on ${when}`,
    claude: 'Claude',
    present: 'present',
    absent: 'absent',
    memory: 'Memory',
    memoryFine: 'nothing to report',
    memorySource: (path: string) =>
      `According to claude-context-viewer. The detail: claude-context-viewer memory ${path}`,
    openInClaude: 'Open in Claude',
    openedInClaude: 'Opened in Claude',
    openInClaudeTitle:
      'Opens a session of the Claude app on the folder of this clone. Nothing is written in it, nothing is sent.',
    onGitHub: 'See on GitHub',
  },
}
