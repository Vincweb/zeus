import { useState } from 'react'
import { fleetPath } from '../../shared/routes'
import type { RepoStatus } from '../../shared/types'
import { navigate } from '../router'

/**
 * Which repository the page is on. The detail open beside the list is named by the address — a
 * name the fleet does not hold opens nothing —, and the keys move a mark from row to row: with a
 * detail open it follows, without one the mark shows where Enter would open it.
 */
export const useRepoCursor = ({
  root,
  workspace,
  listing,
  opened,
  all,
  listed,
}: {
  root: string
  workspace: string | null
  /** The repositories are what is on screen: beside the tools, no detail is open. */
  listing: boolean
  /** The repository the address names. */
  opened: string | null
  all: RepoStatus[]
  /** The repositories in view, in the order of the table. */
  listed: RepoStatus[]
}) => {
  const [marked, setMarked] = useState<string | null>(null)
  const detailed = listing ? (all.find((repo) => repo.id === opened) ?? null) : null
  const current = detailed ?? listed.find((repo) => repo.id === marked) ?? null
  const at = current ? listed.findIndex((repo) => repo.id === current.id) : -1

  const detailOf = (id: string | null) => fleetPath(root, workspace, { repo: id })
  const open = (id: string) => {
    setMarked(id)
    navigate(detailOf(id), { replace: true })
  }
  const close = () => {
    if (!detailed) return false
    setMarked(detailed.id)
    navigate(detailOf(null), { replace: true })
  }
  /** One row down or up, held at either end; from nowhere, the first row. */
  const move = (step: 1 | -1) => {
    const to = listed[at === -1 ? 0 : at + step]
    if (!listing || !to) return false
    if (detailed) open(to.id)
    else setMarked(to.id)
  }

  return {
    detailed,
    /** The repository the keys act on: the one whose detail is open, else the marked row. */
    current: listing ? current : null,
    before: detailed ? (listed[at - 1] ?? null) : null,
    after: detailed ? (listed[at + 1] ?? null) : null,
    detailOf,
    open,
    close,
    move,
  }
}
