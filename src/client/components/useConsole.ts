import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { CODE_ATLAS } from '../../shared/routes'
import { dismissRun, fetchJournal, stopRun } from '../api'

/**
 * The console: what the server did. Asked again every second while it is open or something runs;
 * otherwise once, and after each action of this page.
 */
export const useConsole = (enabled: boolean) => {
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const [selected, select] = useState<number | null>(null)
  const [seenUpTo, setSeenUpTo] = useState(0)
  const journal = useQuery({
    queryKey: ['journal'],
    queryFn: fetchJournal,
    enabled,
    refetchInterval: (query) =>
      isOpen ||
      (query.state.data?.entries ?? []).some(
        (entry) => entry.kind !== 'zeus' && entry.state === 'running',
      )
        ? 1000
        : false,
  })
  const entries = useMemo(() => journal.data?.entries ?? [], [journal.data])
  const lastEntry = entries[0]?.id ?? 0
  // A failure counts until the console has been looked at: open, everything in it is seen.
  const unseenFailures = isOpen
    ? 0
    : entries.filter((entry) => entry.state === 'failed' && entry.id > seenUpTo).length
  const toggle = () => {
    setSeenUpTo(lastEntry)
    setIsOpen((open) => !open)
  }
  const show = (id: number) => {
    setSeenUpTo(lastEntry)
    select(id)
    setIsOpen(true)
    void queryClient.invalidateQueries({ queryKey: ['journal'] })
  }
  const stop = (id: number) => {
    void stopRun(id)
      .catch(() => {})
      .finally(() => void queryClient.invalidateQueries({ queryKey: ['journal'] }))
  }
  const dismiss = (id: number | 'finished') => {
    if (id === 'finished' || id === selected) select(null)
    void dismissRun(id)
      .catch(() => {})
      .finally(() => void queryClient.invalidateQueries({ queryKey: ['journal'] }))
  }
  const running = entries.filter((entry) => entry.kind !== 'zeus' && entry.state === 'running')
  // code-atlas started from the page, once it said where it serves: each clone can open in it.
  const atlasUrl =
    running.find((entry) => entry.kind === 'tool' && entry.toolId === CODE_ATLAS && entry.url)
      ?.url ?? null

  return {
    entries,
    running,
    unseenFailures,
    atlasUrl,
    selected,
    select,
    isOpen,
    toggle,
    close: () => setIsOpen(false),
    show,
    stop,
    dismiss,
  }
}
