import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useRef } from 'react'
import { withDetails } from '../../shared/details'
import { fetchDetails, fetchStatus, fetchToolVersions } from '../api'

/**
 * What the server reads of a root: its status, the detail GitHub gives after the list on a large
 * account, and how the tools compare with their latest release. `refresh` reads the fleet again —
 * asking GitHub only when told to.
 */
export const useFleet = (root: string) => {
  const queryClient = useQueryClient()
  // The first read and « Actualiser » ask GitHub again; the re-read after an action does not.
  const fresh = useRef(true)
  const status = useQuery({
    queryKey: ['status', root],
    queryFn: () => {
      const askGitHub = fresh.current
      fresh.current = false
      return fetchStatus(root, askGitHub)
    },
  })
  // A large account is listed first and detailed after: its CI and counts arrive here.
  const pending = status.data?.pendingDetails ?? 0
  const details = useQuery({
    queryKey: ['details', root, status.data?.generatedAt],
    queryFn: () => fetchDetails(root),
    enabled: pending > 0,
    staleTime: Infinity,
  })
  // How the installed tools compare with their latest release: npm and GitHub are asked, so it
  // comes once the page is up, and is kept a while.
  const toolVersions = useQuery({
    queryKey: ['tool-versions', root],
    queryFn: () => fetchToolVersions(root),
    enabled: status.isSuccess,
    staleTime: 10 * 60 * 1000,
  })

  const all = useMemo(
    () => withDetails(status.data?.repos ?? [], details.data?.details),
    [status.data, details.data],
  )

  const refresh = (askGitHub = false) => {
    fresh.current = askGitHub
    // What was just done is in the journal: the console and its badge follow.
    void queryClient.invalidateQueries({ queryKey: ['journal'] })
    return queryClient.invalidateQueries({ queryKey: ['status', root] })
  }
  const refreshTools = () => {
    void refresh()
    void queryClient.invalidateQueries({ queryKey: ['tool-versions', root] })
  }

  return {
    status,
    all,
    /** Repositories whose detail is still being read, while it is. */
    reading: details.isFetching ? pending : null,
    toolVersions: toolVersions.data ?? null,
    refresh,
    refreshTools,
  }
}
