import type { HomeInfo } from '../shared/types'
import { currentT } from './i18n'

/**
 * What the orchestrating session is opened with: read the fleet through Zeus, say what needs a
 * look, and stop there. The prompt is shown before it is used and never sent for the person —
 * they read it, change it, and send it themselves. It is in the page's language.
 */
export const orchestratorPrompt = (home: HomeInfo) => currentT().prompt.orchestrator(home)
