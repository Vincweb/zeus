import { useState } from 'react'
import type { ActionResult, RepoStatus } from '../../shared/types'
import { currentT } from '../i18n'

const failure = (id: string, error: unknown): ActionResult => ({
  id,
  ok: false,
  outcome: 'failed',
  message: error instanceof Error ? error.message : currentT().dashboard.requestFailed,
})

/** An action under way on many repositories. */
export type Bulk = { label: 'update' | 'clone'; done: number; total: number }

/**
 * The actions run on repositories: which are busy, what each answered, how far the one on many has
 * got. `refresh` reads the fleet again once an action is over.
 */
export const useRepoActions = (refresh: () => Promise<void>) => {
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set())
  const [results, setResults] = useState<Readonly<Record<string, ActionResult>>>({})
  const [bulk, setBulk] = useState<Bulk | null>(null)

  /** Runs one action on one repository, and keeps what it answered next to its row. */
  const act = async (id: string, action: () => Promise<ActionResult>) => {
    setBusy((current) => new Set(current).add(id))
    const result = await action().catch((error: unknown) => failure(id, error))
    setResults((current) => ({ ...current, [id]: result }))
    setBusy((current) => {
      const next = new Set(current)
      next.delete(id)
      return next
    })
  }

  /** The same, then the fleet as it is after. */
  const run = async (id: string, action: () => Promise<ActionResult>) => {
    await act(id, action)
    await refresh()
  }

  /** The same action on many repositories, a few at a time, each result landing on its own row. */
  const runAll = async (
    label: 'update' | 'clone',
    targets: RepoStatus[],
    parallel: number,
    action: (repo: RepoStatus) => Promise<ActionResult>,
  ) => {
    const queue = [...targets]
    setBulk({ label, done: 0, total: queue.length })
    const worker = async () => {
      for (let repo = queue.shift(); repo; repo = queue.shift()) {
        const target = repo
        await act(target.id, () => action(target))
        setBulk((current) => current && { ...current, done: current.done + 1 })
      }
    }
    await Promise.all(Array.from({ length: parallel }, worker))
    setBulk(null)
    await refresh()
  }

  return { busy, results, bulk, run, runAll }
}
