import type { RepoStatus } from '../shared/types'

/**
 * How well a repository answers what was typed — lower is better, null is no answer. Every word has
 * to be found somewhere; a name that starts with what was typed comes before one that holds it,
 * and both before a description or a folder that does.
 */
const rankOf = (repo: RepoStatus, typed: string, words: string[]) => {
  const name = repo.remote.name.toLowerCase()
  const id = repo.id.toLowerCase()
  const rest = [repo.remote.description, repo.remote.language ?? '', repo.local?.relativePath ?? '']
    .join(' ')
    .toLowerCase()
  if (!words.every((word) => id.includes(word) || rest.includes(word))) return null
  if (name === typed || id === typed) return 0
  if (name.startsWith(typed) || id.startsWith(typed)) return 1
  if (name.includes(typed)) return 2
  if (id.includes(typed)) return 3
  return 4
}

/**
 * The repositories the palette offers for what was typed, the best answers first. Between two
 * equal answers the order of the list holds — what there is to handle comes first there. With
 * nothing typed, it is the head of that list.
 */
export const matchRepos = (repos: RepoStatus[], query: string, limit = 7) => {
  const typed = query.trim().toLowerCase()
  if (typed === '') return repos.slice(0, limit)
  const words = typed.split(/\s+/)
  return repos
    .map((repo, at) => ({ repo, at, rank: rankOf(repo, typed, words) }))
    .filter((one): one is { repo: RepoStatus; at: number; rank: number } => one.rank !== null)
    .sort((a, b) => a.rank - b.rank || a.at - b.at)
    .slice(0, limit)
    .map(({ repo }) => repo)
}

/** What the words of a command have to hold for it to answer what was typed. */
export const answers = (text: string, query: string) => {
  const said = text.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => said.includes(word))
}

/** What a key does on the page of a fleet. */
export type Shortcut =
  | 'palette'
  | 'search'
  | 'next'
  | 'previous'
  | 'open'
  | 'update'
  | 'terminal'
  | 'refresh'
  | 'close'
  | 'help'

/** A key as it was pressed, and where. */
export type Keystroke = {
  key: string
  meta: boolean
  ctrl: boolean
  alt: boolean
  shift: boolean
  /** Held down, or typed through an input method: not a keystroke of its own. */
  repeat: boolean
  composing: boolean
  /** A field that takes text, a link or a button with its own Enter, or the page itself. */
  target: 'field' | 'control' | 'page'
  /** A window is open over the page: its keys are its own. */
  modal: boolean
  /** ⌘ is the key for commands on this machine; Ctrl everywhere else. */
  mac: boolean
}

const LETTERS: Record<string, Shortcut> = {
  j: 'next',
  k: 'previous',
  u: 'update',
  t: 'terminal',
  r: 'refresh',
}

/**
 * The shortcut a keystroke asks for, if any. A single key only counts where it cannot be text or
 * the Enter of something else: never in a field, never under a window, never with a modifier, never
 * held down. ⌘K — Ctrl+K off a Mac — is the one that works from a field too.
 */
export const shortcutOf = (stroke: Keystroke): Shortcut | null => {
  if (stroke.repeat || stroke.composing || stroke.modal || stroke.alt) return null
  const key = stroke.key.toLowerCase()
  const command = stroke.mac ? stroke.meta && !stroke.ctrl : stroke.ctrl && !stroke.meta
  if (command) return key === 'k' && !stroke.shift ? 'palette' : null
  if (stroke.meta || stroke.ctrl || stroke.target === 'field') return null
  if (key === 'escape') return 'close'
  // Typed with Shift on more than one keyboard: only letters mind it.
  if (key === '/') return 'search'
  if (key === '?') return 'help'
  if (stroke.shift) return null
  if (key === 'enter') return stroke.target === 'page' ? 'open' : null
  return LETTERS[key] ?? null
}
