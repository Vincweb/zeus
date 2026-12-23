import { checkMachine, listOwners } from '../machine'
import type { Handler } from './context'
import {
  followAccounts,
  followRepos,
  homeAt,
  homes,
  openClaude,
  setupCreate,
  setupTarget,
} from './homes'
import { dismissEntry, journalEntries, journalLines, stopEntry } from './journal'
import { audit, backToDefault, clone, detailsOf, openInClaude, statusOf, update } from './repos'
import { install, runTool, toolVersions } from './tools'

/** Every route of the API, by its path. */
export const ROUTES: ReadonlyMap<string, Handler> = new Map<string, Handler>([
  ['/api/homes', homes],
  ['/api/home', homeAt],
  ['/api/status', statusOf],
  ['/api/details', detailsOf],
  ['/api/clone', clone],
  ['/api/update', update],
  ['/api/default-branch', backToDefault],
  ['/api/atlas/audit', audit],
  ['/api/tools/install', install],
  ['/api/tools/run', runTool],
  ['/api/tools/versions', toolVersions],
  ['/api/journal', journalEntries],
  ['/api/journal/lines', journalLines],
  ['/api/journal/stop', stopEntry],
  ['/api/journal/dismiss', dismissEntry],
  ['/api/accounts', followAccounts],
  ['/api/accounts/repos', followRepos],
  // Setting a root up: what the machine has, where the projects are, who can be followed.
  ['/api/machine', () => checkMachine()],
  ['/api/owners', () => listOwners()],
  ['/api/setup/target', setupTarget],
  ['/api/setup/create', setupCreate],
  ['/api/claude/open', openClaude],
  ['/api/claude/open-repo', openInClaude],
])
