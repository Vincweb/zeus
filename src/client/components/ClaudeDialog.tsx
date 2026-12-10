import { useEffect, useRef } from 'react'
import type { HomeInfo } from '../../shared/types'
import { orchestratorPrompt } from '../claudePrompt'
import { ClaudeActions } from './ClaudeActions'
import { Button, SparkIcon } from './ui'
import { useT } from '../i18n'

/**
 * Driving the fleet from Claude, explained in a window: what a session opened on this folder can
 * ask Zeus, and the prompt that starts one — opened in the app, filled in and never sent, or
 * copied.
 */
export const ClaudeDialog = ({
  root,
  home,
  onClose,
}: {
  root: string
  home: HomeInfo
  onClose: () => void
}) => {
  const t = useT()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="claude-title"
      className="m-auto w-[min(600px,calc(100vw-32px))] rounded-xl border border-line bg-panel p-0 text-text shadow-lift"
    >
      <div className="p-5">
        <h2 id="claude-title" className="flex items-center gap-2 text-[15px] font-semibold">
          <SparkIcon className="text-accent" />
          {t.claudeDialog.title}
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
          {t.claudeDialog.wired(home.claude.scope)}
        </p>
        <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0 text-[12.5px] text-muted">
          <li>
            <span className="font-medium text-text">{t.claudeDialog.knowsTitle}</span> —{' '}
            {t.claudeDialog.knows}
          </li>
          <li>
            <span className="font-medium text-text">{t.claudeDialog.doesTitle}</span> —{' '}
            {t.claudeDialog.does}
          </li>
          <li>
            <span className="font-medium text-text">{t.claudeDialog.doesNotTitle}</span> —{' '}
            {t.claudeDialog.doesNot}
          </li>
        </ul>
        <div className="mt-4 rounded-xl border border-line bg-raised p-4">
          <ClaudeActions root={root} prompt={orchestratorPrompt(home)} />
        </div>
        <div className="mt-5 flex justify-end">
          <Button onClick={() => ref.current?.close()}>{t.common.close}</Button>
        </div>
      </div>
    </dialog>
  )
}
