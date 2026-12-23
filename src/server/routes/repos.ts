import { CODE_ATLAS, claudeLink } from '../../shared/routes'
import { cloneRepo, switchRepoToDefault, updateRepo } from '../actions'
import { auditRepo } from '../atlas'
import { openUrl } from '../browser'
import { loadHome } from '../home'
import { Refusal, rootOf } from '../http'
import { asString } from '../json'
import { collectDetails } from '../status'
import { onRepo, toolOf, type Handler } from './context'

/** « Actualiser » asks GitHub again; the re-read after an action only re-reads the clones. */
export const statusOf: Handler = ({ status }, _request, url) =>
  status(rootOf(url.searchParams.get('root')), url.searchParams.get('fresh') !== '0')

/** What the status left for later, asked once the page is on screen: slow on a large org. */
export const detailsOf: Handler = (_context, _request, url) =>
  collectDetails(loadHome(rootOf(url.searchParams.get('root'))))

export const clone = onRepo(({ journal }, repo, { current, body }) =>
  journal.track(`Clone of ${repo.id}`, null, () => cloneRepo(current, repo, asString(body.folder))),
)

export const update = onRepo(({ journal }, repo) =>
  journal.track(`Update of ${repo.id}`, repo.local?.relativePath ?? null, () => updateRepo(repo)),
)

/** Back on the default branch: only a clone with nothing lying around, and only forward. */
export const backToDefault = onRepo(({ journal }, repo) =>
  journal.track(`${repo.id} back on its default branch`, repo.local?.relativePath ?? null, () =>
    switchRepoToDefault(repo),
  ),
)

/**
 * The first audit of a clone by code-atlas: what runs is the recipe of this root's code-atlas, in
 * a clone this server found itself, and only where no score is recorded.
 */
export const audit = onRepo(async ({ journal, forget }, repo, { root }) => {
  const tool = toolOf(root, CODE_ATLAS, 'code-atlas is not a tool of this folder')
  const { ok, message } = await journal.track(
    `code-atlas audit of ${repo.id}`,
    repo.local?.relativePath ?? null,
    () => auditRepo(repo, tool),
  )
  forget(root)
  return { id: repo.id, ok, outcome: ok ? 'audited' : 'failed', message }
})

/**
 * A session of the Claude app on the clone of a repository, opened empty: Claude is invited, never
 * launched. The folder is the one this server found for the repository — a repository that is not
 * cloned has none.
 */
export const openInClaude = onRepo(async (_context, repo) => {
  if (!repo.local) {
    throw new Refusal(409, `${repo.id} is not cloned: there is no folder to open a session on`)
  }
  try {
    await openUrl(claudeLink('', repo.local.path))
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown error'
    throw new Refusal(502, `the Claude app did not open: ${reason}`)
  }
  return { opened: true }
})
