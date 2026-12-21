import type { HomeInfo } from '../../shared/types'
import { enWelcome } from './en.welcome'
import { enFleet } from './en.fleet'
import { enActions } from './en.actions'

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

  common: {
    requestFailed: 'the request failed',
    close: 'Close',
    cancel: 'Cancel',
  },

  command: {
    copy: 'Copy the command',
    copyThis: (command: string) => `Copy the command: ${command}`,
  },

  ...enWelcome,
  ...enFleet,
  ...enActions,
}

export type Strings = typeof en
