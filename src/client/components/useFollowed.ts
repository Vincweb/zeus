import { useState } from 'react'
import { fleetPath } from '../../shared/routes'
import type { Workspace } from '../../shared/types'
import { saveAccounts, saveFollowedRepos } from '../api'
import { useT } from '../i18n'
import { navigate } from '../router'

/**
 * What a root follows, as the two dialogs change it: its accounts, then the repositories of one.
 * `refresh` reads the fleet again once a choice is saved, asking GitHub too when told to.
 */
export const useFollowed = ({
  root,
  workspace,
  refresh,
}: {
  root: string
  /** The account in view, from the URL: left when it is no longer followed. */
  workspace: string | null
  refresh: (askGitHub?: boolean) => Promise<void>
}) => {
  const t = useT()
  const [editingAccounts, setEditingAccounts] = useState(false)
  const [savingAccounts, setSavingAccounts] = useState(false)
  const [accountsError, setAccountsError] = useState<string | null>(null)
  const [choosingRepos, setChoosingRepos] = useState<Workspace | null>(null)
  const [savingRepos, setSavingRepos] = useState(false)
  const [reposError, setReposError] = useState<string | null>(null)

  const saveHidden = async (hidden: string[]) => {
    setSavingAccounts(true)
    setAccountsError(null)
    try {
      await saveAccounts(root, hidden)
      setEditingAccounts(false)
      if (workspace !== null && hidden.includes(workspace))
        navigate(fleetPath(root), { replace: true })
      await refresh(true)
    } catch (error) {
      setAccountsError(error instanceof Error ? error.message : t.dashboard.requestFailed)
    } finally {
      setSavingAccounts(false)
    }
  }

  const saveRepos = async (repos: string[]) => {
    if (!choosingRepos) return
    setSavingRepos(true)
    setReposError(null)
    try {
      await saveFollowedRepos(root, choosingRepos.login, repos)
      setChoosingRepos(null)
      await refresh()
    } catch (error) {
      setReposError(error instanceof Error ? error.message : t.dashboard.requestFailed)
    } finally {
      setSavingRepos(false)
    }
  }

  return {
    editingAccounts,
    savingAccounts,
    accountsError,
    editAccounts: () => {
      setAccountsError(null)
      setEditingAccounts(true)
    },
    closeAccounts: () => setEditingAccounts(false),
    saveAccounts: saveHidden,
    choosingRepos,
    savingRepos,
    reposError,
    chooseRepos: (account: Workspace) => {
      setReposError(null)
      setChoosingRepos(account)
    },
    closeRepos: () => setChoosingRepos(null),
    saveRepos,
  }
}
