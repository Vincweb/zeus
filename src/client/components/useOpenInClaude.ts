import { useState } from 'react'
import { openRepoInClaude } from '../api'
import { currentT } from '../i18n'

/** Where the opening of a session on a clone stands: asked, done, or refused — and why. */
export type ClaudeOpening = { id: string; phase: 'pending' | 'done' | 'failed'; error?: string }

/**
 * A session of the Claude app on the clone of a repository, opened empty: Claude is invited, never
 * launched. The page only names the repository — the server finds the folder itself.
 */
export const useOpenInClaude = (root: string) => {
  const [opening, setOpening] = useState<ClaudeOpening | null>(null)
  const open = (id: string) => {
    setOpening({ id, phase: 'pending' })
    openRepoInClaude(root, id)
      .then(() => {
        setOpening({ id, phase: 'done' })
        window.setTimeout(
          () => setOpening((now) => (now?.id === id && now.phase === 'done' ? null : now)),
          2500,
        )
      })
      .catch((reason: unknown) =>
        setOpening({
          id,
          phase: 'failed',
          error: reason instanceof Error ? reason.message : currentT().common.requestFailed,
        }),
      )
  }
  return { opening, open }
}
