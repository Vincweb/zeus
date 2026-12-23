import { useEffect, useRef } from 'react'
import { shortcutOf, type Keystroke, type Shortcut } from '../palette'

/** ⌘ is the key for commands on a Mac; Ctrl everywhere else. */
export const MAC = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform)

/** The key for commands, as it is written before a letter: `⌘K`, `Ctrl K`. */
export const COMMAND_KEY = MAC ? '⌘' : 'Ctrl '

const placeOf = (target: EventTarget | null): Keystroke['target'] => {
  if (!(target instanceof HTMLElement)) return 'page'
  if (target.isContentEditable || target.matches('input, textarea, select')) return 'field'
  return target.closest('a, button, summary, [role="button"], [role="option"]') ? 'control' : 'page'
}

/**
 * The keys of the page: each keystroke that asks for a shortcut is handed over, and kept from the
 * browser unless the page answers `false` — it had nothing to do with it. A key something on the
 * page already took is left alone.
 */
export const useShortcuts = (on: (shortcut: Shortcut) => boolean | void) => {
  const latest = useRef(on)
  useEffect(() => {
    latest.current = on
  })
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      const shortcut = shortcutOf({
        key: event.key,
        meta: event.metaKey,
        ctrl: event.ctrlKey,
        alt: event.altKey,
        shift: event.shiftKey,
        repeat: event.repeat,
        composing: event.isComposing,
        target: placeOf(event.target),
        modal: document.querySelector('dialog[open]') !== null,
        mac: MAC,
      })
      if (shortcut && latest.current(shortcut) !== false) event.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
