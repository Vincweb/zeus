import http from 'http'
import type { ActionResult, RepoStatus, StatusPayload } from '../../shared/types'
import { KNOWN_FOR_MS } from '../github'
import { loadHome, toolsOf } from '../home'
import { mayAct } from '../host'
import { Refusal, readBody, rootOf } from '../http'
import type { Journal } from '../journal'
import { asRecord, asString, type Json } from '../json'
import { collectStatus } from '../status'

/** How long GitHub's answer is reused when the page re-reads the status after an action. */
export const GITHUB_GOOD_FOR_MS = 60 * 1000

/** What the handlers of the API share: this server's own facts, and what it was last told. */
export type Context = {
  /** The root Zeus was started in or beneath, if any. */
  launchRoot: string | null
  cwd: string
  version: string
  /** The origins of the page besides this server's own: the Vite dev server. */
  trusted: string[]
  journal: Journal
  /** The status of a root, collected now; `fresh` asks GitHub again too. */
  status: (root: string, fresh: boolean) => Promise<StatusPayload>
  /** The one an action looks its repository up in: the last collected, for a few minutes. */
  knownStatus: (root: string) => Promise<StatusPayload>
  /** What was known of a root no longer holds: the next status is collected again. */
  forget: (root: string) => void
}

export const createContext = (
  facts: Pick<Context, 'launchRoot' | 'version' | 'trusted' | 'journal'>,
): Context => {
  /**
   * The config is read again on every request, so an edit to `.zeus/config.json` shows on the next
   * refresh; the status is collected afresh too, since its whole point is to say what is true now.
   */
  const known = new Map<string, { at: number; payload: StatusPayload }>()
  const status = async (root: string, fresh: boolean) => {
    const payload = await collectStatus(loadHome(root), facts.version, {
      githubMaxAgeMs: fresh ? 0 : GITHUB_GOOD_FOR_MS,
    })
    known.set(root, { at: Date.now(), payload })
    return payload
  }
  /**
   * What an action looks its repository up in. Updating thirty clones must not ask GitHub thirty
   * times who they are, so the status the page was just shown is good for a few minutes.
   */
  const knownStatus = async (root: string) => {
    const kept = known.get(root)
    return kept && Date.now() - kept.at < KNOWN_FOR_MS ? kept.payload : await status(root, false)
  }
  return { ...facts, cwd: process.cwd(), status, knownStatus, forget: (root) => known.delete(root) }
}

/** One route of the API: what it answers, or a `Refusal` thrown. */
export type Handler = (context: Context, request: http.IncomingMessage, url: URL) => unknown

/**
 * The body of a request that asks for something to be done. Every door a page on another origin
 * could use is shut before the body is even read.
 */
export const bodyOf = async (
  { trusted }: Context,
  request: http.IncomingMessage,
): Promise<Json> => {
  if (request.method !== 'POST') throw new Refusal(405, 'this route expects a POST')
  if (!mayAct(request.headers, trusted)) {
    throw new Refusal(403, 'an action only runs from the page itself')
  }
  const body = asRecord(await readBody(request))
  if (!body) throw new Refusal(400, 'the request body must be a JSON object')
  return body
}

export const findRepo = (current: StatusPayload, id: string | null) =>
  current.repos.find((repo) => repo.id === id)

/** A tool of a root, by its id. */
export const toolOf = (
  root: string,
  id: string | null,
  missing = `no tool is called ${id ?? ''}`,
) => {
  const tool = toolsOf(loadHome(root)).find((candidate) => candidate.id === id)
  if (!tool) throw new Refusal(404, missing)
  return tool
}

/**
 * An action on a repository is given a root and an id, and nothing else to trust: the repository
 * is looked up in a status this server collected itself, so the URL and the paths are never the
 * request's.
 */
export const onRepo =
  <Answer = ActionResult>(
    run: (
      context: Context,
      repo: RepoStatus,
      from: { root: string; current: StatusPayload; body: Json },
    ) => Promise<Answer>,
  ): Handler =>
  async (context, request) => {
    const body = await bodyOf(context, request)
    const id = asString(body.id)
    if (!id) throw new Refusal(400, 'the request has no "id"')
    const root = rootOf(asString(body.root))
    const current = await context.knownStatus(root)
    const repo = findRepo(current, id)
    if (!repo) throw new Refusal(404, `no followed repository is called ${id}`)
    return run(context, repo, { root, current, body })
  }
