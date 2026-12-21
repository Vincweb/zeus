import type { HomesPayload } from '../../shared/types'
import { claudeLink } from '../../shared/routes'
import { openUrl } from '../browser'
import { KNOWN_FOR_MS, listOwnerRepos } from '../github'
import { checkHome, discoverHomes, loadHome, saveFollowedRepos, saveHiddenOwners } from '../home'
import { Refusal, rootOf, stringsOf } from '../http'
import { asString } from '../json'
import { listOwners } from '../machine'
import { createHome, describeTarget, resolveTarget } from '../setup'
import { GITHUB_GOOD_FOR_MS, bodyOf, type Handler } from './context'

export const homes: Handler = ({ launchRoot, cwd, version }, _request, url) =>
  ({
    launch: launchRoot,
    candidates: discoverHomes(launchRoot, cwd, url.searchParams.getAll('also')),
    here: describeTarget(cwd),
    version,
  }) satisfies HomesPayload

export const homeAt: Handler = ({ launchRoot }, _request, url) => {
  const checked = checkHome(url.searchParams.get('dir') ?? '', launchRoot)
  if ('error' in checked) throw new Refusal(400, checked.error)
  return checked.candidate
}

/**
 * The accounts this server read from `gh` itself. Leaving one out, at set-up or later, names it;
 * only a name that is in here is ever written to a config.
 */
const knownLogins = async (asked: string[]) => {
  const { owners } = await listOwners(KNOWN_FOR_MS)
  const stranger = asked.find((login) => !owners.some((owner) => owner.login === login))
  if (stranger !== undefined) {
    throw new Refusal(400, `${stranger} is not an account your gh knows`)
  }
  return asked
}

/** Which accounts a root follows: all of them, minus the ones named here. */
export const followAccounts: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const root = rootOf(asString(body.root))
  loadHome(root)
  const hidden = await knownLogins(stringsOf(body.hidden))
  saveHiddenOwners(
    root,
    hidden.map((login) => login.toLowerCase()),
  )
  context.forget(root)
  return { hidden }
}

/**
 * Which repositories of a followed account a root follows: the ones named here, or all of them
 * when every one is. Only a name GitHub lists for that account is ever written.
 */
export const followRepos: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const root = rootOf(asString(body.root))
  const home = loadHome(root)
  const [login = ''] = await knownLogins([asString(body.login) ?? ''])
  if (home.config.hiddenOwners.includes(login.toLowerCase())) {
    throw new Refusal(400, `${login} is not followed in this folder`)
  }
  const { listed, error } = await listOwnerRepos(login, GITHUB_GOOD_FOR_MS)
  if (listed.length === 0 && error) {
    throw new Refusal(502, `GitHub did not list the repositories of ${login}: ${error}`)
  }
  const names = new Map(listed.map(({ repo }) => [repo.name.toLowerCase(), repo.name]))
  const asked = stringsOf(body.repos)
  const stranger = asked.find((name) => !names.has(name.toLowerCase()))
  if (stranger !== undefined) {
    throw new Refusal(400, `${stranger} is not a repository of ${login}`)
  }
  if (asked.length === 0) {
    throw new Refusal(
      400,
      `check at least one repository — to follow nothing of ${login}, uncheck the account`,
    )
  }
  const kept = new Set(asked.map((name) => name.toLowerCase()))
  // Every repository the page offered is ticked: the whole account, those to come included.
  const { workspaces } = await context.knownStatus(root)
  const offered = workspaces.find((workspace) => workspace.login === login)?.repoNames ?? []
  const all = offered.every((name) => kept.has(name.toLowerCase()))
  const repos = all ? null : [...kept].map((name) => names.get(name) ?? name)
  saveFollowedRepos(root, login, repos)
  context.forget(root)
  return { login, repos }
}

export const setupTarget: Handler = ({ cwd }, _request, url) =>
  describeTarget(resolveTarget(url.searchParams.get('dir') ?? cwd))

export const setupCreate: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const root = createHome({
    dir: resolveTarget(asString(body.dir) ?? ''),
    hiddenOwners: await knownLogins(stringsOf(body.hidden)),
  })
  return { root }
}

/** A prompt handed to the Claude desktop app, on the root. Filled in, never sent. */
export const openClaude: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  // An empty prompt opens a session on the folder, with nothing written in it yet.
  const prompt = asString(body.prompt) ?? ''
  const root = rootOf(asString(body.root))
  loadHome(root)
  try {
    await openUrl(claudeLink(prompt, root))
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown error'
    throw new Refusal(502, `the Claude app did not open: ${reason}`)
  }
  return { opened: true }
}
