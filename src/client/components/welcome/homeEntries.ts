import type { HomeCandidate } from '../../../shared/types'
import type { RecentHome } from '../../recent'

/** A parent folder the welcome page offers, with what this browser remembers of it. */
export type Entry = { candidate: HomeCandidate; recent: RecentHome | undefined }

/** The launch root first, then the ones opened most recently, then the rest by name. */
const order = (locale: string) => (a: Entry, b: Entry) =>
  Number(b.candidate.isLaunch) - Number(a.candidate.isLaunch) ||
  (b.recent?.openedAt ?? '').localeCompare(a.recent?.openedAt ?? '') ||
  a.candidate.label.localeCompare(b.candidate.label, locale)

/** The folders to show, in the order of their cards. */
export const entriesOf = (
  candidates: HomeCandidate[],
  recents: RecentHome[],
  locale: string,
): Entry[] =>
  candidates
    .map((candidate): Entry => ({
      candidate,
      recent: recents.find((recent) => recent.root === candidate.root),
    }))
    // A remembered folder that is gone stays until forgotten; a forgotten one leaves at once.
    .filter(({ candidate, recent }) => candidate.error === null || recent !== undefined)
    .sort(order(locale))

/**
 * The folder the button of the welcome page opens: the first card that can be opened. A folder
 * that is gone keeps its card and is never the one — null when no card can be opened.
 */
export const mainEntry = (entries: Entry[]) =>
  entries.find(({ candidate }) => candidate.error === null) ?? null
