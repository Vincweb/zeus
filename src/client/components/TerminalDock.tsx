import type { JournalEntry } from '../../shared/types'
import { Console } from './Console'
import { Button, ChevronIcon, TerminalIcon } from './ui'
import { useT } from '../i18n'

/**
 * Zeus's terminal: the journal of its server, held at the bottom of the page and under it — the
 * repositories stay in view and in reach above. Escape, from inside it, or its chevron puts it
 * away. What has ended can be closed, one entry or all of them; what runs is stopped first.
 */
export const TerminalDock = ({
  entries,
  selected,
  onSelect,
  onStop,
  onDismiss,
  onClose,
}: {
  entries: JournalEntry[]
  selected: number | null
  onSelect: (id: number) => void
  onStop: (id: number) => void
  onDismiss: (id: number | 'finished') => void
  onClose: () => void
}) => {
  const t = useT()
  const ended = entries.filter((entry) => entry.kind !== 'zeus' && entry.state !== 'running').length

  return (
    <section
      aria-labelledby="terminal-title"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        // Its own Escape: the page is not asked to close anything else with it.
        event.preventDefault()
        onClose()
      }}
      className="sticky bottom-0 z-10 flex h-[min(44vh,420px)] animate-sheet flex-col border-t border-line bg-panel shadow-dock"
    >
      <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-line px-4 py-2 sm:px-6">
        <TerminalIcon className="text-muted" />
        <h2 id="terminal-title" className="text-[13.5px] font-semibold">
          {t.console.title}
        </h2>
        <span className="hidden text-[12px] text-faint sm:inline">{t.console.subtitle}</span>
        <span className="ml-auto flex items-center gap-1.5">
          {ended > 0 && (
            <Button onClick={() => onDismiss('finished')}>{t.console.closeFinished(ended)}</Button>
          )}
          <Button
            onClick={onClose}
            title={t.console.closeTerminal}
            aria-label={t.console.closeTerminal}
          >
            <ChevronIcon className="rotate-90" />
          </Button>
        </span>
      </header>
      <div className="min-h-0 flex-1">
        <Console
          entries={entries}
          selected={selected}
          onSelect={onSelect}
          onStop={onStop}
          onDismiss={onDismiss}
        />
      </div>
    </section>
  )
}
