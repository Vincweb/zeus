import { useEffect, useRef } from 'react'
import { useT } from '../i18n'
import { Button, Kbd } from './ui'

/** The keys of the page of a fleet, in a window: what each one does, and where it counts. */
export const Shortcuts = ({
  command,
  onClose,
}: {
  /** The key for commands on this machine, as it is written: ⌘ or Ctrl. */
  command: string
  onClose: () => void
}) => {
  const t = useT()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  const rows: [string[], string][] = [
    [[`${command}K`], t.shortcuts.palette],
    [['/'], t.shortcuts.search],
    [['J', 'K'], t.shortcuts.move],
    [['↵'], t.shortcuts.open],
    [['U'], t.shortcuts.update],
    [['T'], t.shortcuts.terminal],
    [['R'], t.shortcuts.refresh],
    [['esc'], t.shortcuts.close],
    [['?'], t.shortcuts.help],
  ]
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="shortcuts-title"
      className="m-auto w-[min(420px,calc(100vw-32px))] rounded-xl border border-line bg-panel p-0 text-text shadow-lift"
    >
      <div className="p-5">
        <h2 id="shortcuts-title" className="text-[15px] font-semibold">
          {t.shortcuts.title}
        </h2>
        <dl className="mt-3 grid grid-cols-[5.5rem_minmax(0,1fr)] items-center text-[12.5px]">
          {rows.map(([keys, does]) => (
            <div
              key={does}
              className="col-span-2 grid grid-cols-subgrid border-t border-line-soft py-2"
            >
              <dt className="flex gap-1">
                {keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </dt>
              <dd className="m-0 text-text">{does}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[11.5px] text-faint">{t.shortcuts.note}</p>
        <div className="mt-4 flex justify-end">
          <Button onClick={() => ref.current?.close()}>{t.common.close}</Button>
        </div>
      </div>
    </dialog>
  )
}
