import { useSyncExternalStore } from 'react'

/** How the page is lit: as the system says, or one way whatever it says. */
export type Theme = 'system' | 'dark' | 'light'

export const THEMES: Theme[] = ['system', 'dark', 'light']

/** Where the choice is kept in this browser. `index.html` reads the same key before the page. */
export const THEME_KEY = 'zeus.theme'

/** The choice a stored value stands for: anything but a known one is « as the system says ». */
export const themeOf = (saved: unknown): Theme =>
  saved === 'dark' || saved === 'light' ? saved : 'system'

/** What is kept for a choice: nothing for the system's, which is what an empty browser gives. */
export const storedFor = (theme: Theme): string | null => (theme === 'system' ? null : theme)

const detect = (): Theme => {
  try {
    return themeOf(localStorage.getItem(THEME_KEY))
  } catch {
    // Storage can be off; the system's theme is a fine default.
    return 'system'
  }
}

/**
 * One theme for the whole page, kept at module level like its language. A forced theme is an
 * attribute on `<html>` that the stylesheet reads; without it the page follows the system, live,
 * with nothing here to listen to.
 */
let theme = detect()
const listeners = new Set<() => void>()

const apply = () => {
  if (typeof document === 'undefined') return
  const stored = storedFor(theme)
  if (stored === null) delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = stored
}
apply()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const setTheme = (next: Theme) => {
  if (next === theme) return
  theme = next
  apply()
  try {
    const stored = storedFor(next)
    if (stored === null) localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, stored)
  } catch {
    // Not remembering the choice is the only consequence.
  }
  for (const listener of listeners) listener()
}

export const useTheme = () => useSyncExternalStore(subscribe, () => theme)
