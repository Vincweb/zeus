import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useT } from '../i18n'
import { Kbd, SearchIcon, cx } from './ui'

/** One line of the palette: what it says, and what choosing it does. */
export type Command = {
  id: string
  icon?: ReactNode
  label: ReactNode
  /** Said at the end of the line: a state, what Enter does. */
  note?: ReactNode
  /** The key that does the same from the page. */
  keys?: string
  run: () => void
}

export type CommandGroup = { title: string; commands: Command[] }

/**
 * The command palette: one field for the whole fleet — a repository to open, an action on it,
 * something to do with the page. The arrows move through what answers, Enter chooses, Escape
 * closes. Choosing closes the palette first: what a command opens comes after it.
 */
export const Palette = ({
  build,
  onClose,
}: {
  /** What answers what was typed, group by group. */
  build: (query: string) => CommandGroup[]
  onClose: () => void
}) => {
  const t = useT()
  const ref = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const groups = build(query).filter((group) => group.commands.length > 0)
  const flat = groups.flatMap((group) => group.commands)
  const index = Math.min(at, flat.length - 1)
  const pointed = flat[index]
  useEffect(() => {
    if (pointed)
      document.getElementById(`palette-${pointed.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [pointed])

  const choose = (command: Command) => {
    ref.current?.close()
    command.run()
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={t.palette.openTitle}
      onClick={(event) => {
        // The window itself is only hit beside its content: on what dims the page.
        if (event.target === ref.current) ref.current.close()
      }}
      className="mx-auto mt-[12vh] mb-auto w-[min(600px,calc(100vw-24px))] rounded-xl border border-line bg-panel p-0 text-text shadow-lift"
    >
      <div className="flex items-center gap-2.5 border-b border-line px-4">
        <SearchIcon className="shrink-0 text-faint" />
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={pointed ? `palette-${pointed.id}` : undefined}
          aria-label={t.palette.openTitle}
          autoFocus
          value={query}
          placeholder={t.palette.placeholder}
          onChange={(event) => {
            setQuery(event.target.value)
            setAt(0)
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              if (flat.length === 0) return
              const step = event.key === 'ArrowDown' ? 1 : -1
              setAt((index + step + flat.length) % flat.length)
            } else if (event.key === 'Enter') {
              event.preventDefault()
              if (pointed) choose(pointed)
            } else if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              ref.current?.close()
            }
          }}
          className="h-12 min-w-0 flex-1 bg-transparent text-[14px] text-text outline-none placeholder:text-faint"
        />
        <Kbd>esc</Kbd>
      </div>

      <div id="palette-list" role="listbox" className="max-h-[min(56vh,26rem)] overflow-y-auto p-2">
        {groups.map((group) => (
          <div key={group.title} role="group" aria-label={group.title}>
            <div className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-faint uppercase">
              {group.title}
            </div>
            {group.commands.map((command) => {
              const here = command === pointed
              return (
                <div
                  key={command.id}
                  id={`palette-${command.id}`}
                  role="option"
                  aria-selected={here}
                  onMouseMove={() => setAt(flat.indexOf(command))}
                  onClick={() => choose(command)}
                  className={cx(
                    'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px]',
                    here ? 'bg-accent-soft text-text' : 'text-text',
                  )}
                >
                  <span className="flex w-4 shrink-0 justify-center text-muted">
                    {command.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{command.label}</span>
                  {command.note && (
                    <span className="shrink-0 text-[12px] text-muted">{command.note}</span>
                  )}
                  {command.keys && <Kbd>{command.keys}</Kbd>}
                </div>
              )
            })}
          </div>
        ))}
        {flat.length === 0 && (
          <p className="px-2.5 py-6 text-center text-[13px] text-muted">{t.palette.nothing}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-2 text-[11.5px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          {t.palette.navigate}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>↵</Kbd>
          {t.palette.choose}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>esc</Kbd>
          {t.palette.close}
        </span>
      </div>
    </dialog>
  )
}
