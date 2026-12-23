import type { HomeInfo } from '../../shared/types'
import { enWelcome } from './en.welcome'
import { enFleet } from './en.fleet'
import { enActions } from './en.actions'
import { enDetail } from './en.detail'
import { enCommands } from './en.commands'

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

  theme: {
    label: 'Theme',
    name: { system: 'System', dark: 'Dark', light: 'Light' },
    title: {
      system: 'As the system says',
      dark: 'Dark, whatever the system says',
      light: 'Light, whatever the system says',
    },
  },

  api: {
    failed: (status: number) => `the request failed (${status})`,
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
  ...enDetail,
  ...enCommands,
}

export type Strings = typeof en
