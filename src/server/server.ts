import http from 'http'
import path from 'path'
import type {
  ActionResult,
  HomesPayload,
  JournalPayload,
  RepoStatus,
  StatusPayload,
  ToolConfig,
  ToolVersionsPayload,
} from '../shared/types'
import { CODE_ATLAS, claudeLink, fleetPath } from '../shared/routes'
import { cloneRepo, switchRepoToDefault, updateRepo } from './actions'
import { auditRepo } from './atlas'
import { openInBrowser, openUrl, pageUrl } from './browser'
import { KNOWN_FOR_MS, listOwnerRepos } from './github'
import {
  ConfigError,
  checkHome,
  discoverHomes,
  loadHome,
  saveFollowedRepos,
  saveHiddenOwners,
  toolsOf,
} from './home'
import { isAllowedHost, isForeign, mayAct } from './host'
import { installTool } from './install'
import { createJournal, stopWithProcess, type Journal } from './journal'
import { asArray, asRecord, asString, parseJson, type Json } from './json'
import { checkMachine, listOwners } from './machine'
import { dependsOn } from './project'
import { headless, launchInClone, launchOf } from './recipe'
import { observeExec } from './exec'
import { createHome, describeTarget, resolveTarget } from './setup'
import { MISSING_CLIENT, clientIsBuilt, devPage, serveClientFile } from './static'
import { collectDetails, collectStatus } from './status'
import { canOpenTerminal, openTerminal } from './terminal'
import { readToolVersions, readZeusVersion } from './versions'

const json = (response: http.ServerResponse, payload: unknown, status = 200) => {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(payload))
}

/** Room for a prompt handed to Claude; every other request body is a few names. */
const MAX_BODY = 64 * 1024

const readBody = (request: http.IncomingMessage) =>
  new Promise<unknown>((resolve) => {
    let size = 0
    const chunks: Buffer[] = []
    request.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size <= MAX_BODY) chunks.push(chunk)
    })
    request.on('end', () => {
      resolve(size > MAX_BODY ? undefined : parseJson(Buffer.concat(chunks).toString('utf8')))
    })
    request.on('error', () => resolve(undefined))
  })

/** How long GitHub's answer is reused when the page re-reads the status after an action. */
const GITHUB_GOOD_FOR_MS = 60 * 1000

/** How many ports past the default to try before giving up, when the port was not asked for. */
const PORT_ATTEMPTS = 10

/**
 * The root a request names. The page always sends the absolute path it was given by this server,
 * so anything else is a request built by hand — and gets told so.
 */
const rootOf = (asked: string | null) => {
  if (!asked) throw new ConfigError('the request names no parent folder')
  if (!path.isAbsolute(asked)) throw new ConfigError(`relative path: ${asked}`)
  return path.resolve(asked)
}

/** The names a request lists: accounts, or repositories of one. */
const stringsOf = (value: unknown) =>
  asArray(value).filter((item): item is string => typeof item === 'string')

/** What a refused request is answered with: a status, and the reason in words. */
class Refusal extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

/** What the handlers of the API share: this server's own facts, and what it was last told. */
type Context = {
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

const createContext = (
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

/** One route of the API: what it answers, or a `Refusal` thrown. */
type Handler = (context: Context, request: http.IncomingMessage, url: URL) => unknown

/**
 * The body of a request that asks for something to be done. Every door a page on another origin
 * could use is shut before the body is even read.
 */
const bodyOf = async ({ trusted }: Context, request: http.IncomingMessage): Promise<Json> => {
  if (request.method !== 'POST') throw new Refusal(405, 'this route expects a POST')
  if (!mayAct(request.headers, trusted)) {
    throw new Refusal(403, 'an action only runs from the page itself')
  }
  const body = asRecord(await readBody(request))
  if (!body) throw new Refusal(400, 'the request body must be a JSON object')
  return body
}

const findRepo = (current: StatusPayload, id: string | null) =>
  current.repos.find((repo) => repo.id === id)

/** A tool of a root, by its id. */
const toolOf = (root: string, id: string | null, missing = `no tool is called ${id ?? ''}`) => {
  const tool = toolsOf(loadHome(root)).find((candidate) => candidate.id === id)
  if (!tool) throw new Refusal(404, missing)
  return tool
}

/**
 * An action on a repository is given a root and an id, and nothing else to trust: the repository
 * is looked up in a status this server collected itself, so the URL and the paths are never the
 * request's.
 */
const onRepo =
  (
    run: (
      context: Context,
      repo: RepoStatus,
      from: { root: string; current: StatusPayload; body: Json },
    ) => Promise<ActionResult>,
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

const homes: Handler = ({ launchRoot, cwd, version }, _request, url) =>
  ({
    launch: launchRoot,
    candidates: discoverHomes(launchRoot, cwd, url.searchParams.getAll('also')),
    here: describeTarget(cwd),
    version,
  }) satisfies HomesPayload

const homeAt: Handler = ({ launchRoot }, _request, url) => {
  const checked = checkHome(url.searchParams.get('dir') ?? '', launchRoot)
  if ('error' in checked) throw new Refusal(400, checked.error)
  return checked.candidate
}

/** « Actualiser » asks GitHub again; the re-read after an action only re-reads the clones. */
const statusOf: Handler = ({ status }, _request, url) =>
  status(rootOf(url.searchParams.get('root')), url.searchParams.get('fresh') !== '0')

/** What the status left for later, asked once the page is on screen: slow on a large org. */
const detailsOf: Handler = (_context, _request, url) =>
  collectDetails(loadHome(rootOf(url.searchParams.get('root'))))

const clone = onRepo(({ journal }, repo, { current, body }) =>
  journal.track(`Clone of ${repo.id}`, null, () => cloneRepo(current, repo, asString(body.folder))),
)

const update = onRepo(({ journal }, repo) =>
  journal.track(`Update of ${repo.id}`, repo.local?.relativePath ?? null, () => updateRepo(repo)),
)

/** Back on the default branch: only a clone with nothing lying around, and only forward. */
const backToDefault = onRepo(({ journal }, repo) =>
  journal.track(`${repo.id} back on its default branch`, repo.local?.relativePath ?? null, () =>
    switchRepoToDefault(repo),
  ),
)

/**
 * The first audit of a clone by code-atlas: what runs is the recipe of this root's code-atlas, in
 * a clone this server found itself, and only where no score is recorded.
 */
const audit = onRepo(async ({ journal, forget }, repo, { root }) => {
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
 * A tool installed with a click. The request names a tool and at most a repository; what is run is
 * the recipe this root holds for that tool, in a clone this server found itself.
 */
const install: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const root = rootOf(asString(body.root))
  const tool = toolOf(root, asString(body.tool))
  const repoId = asString(body.repo)
  const repo = repoId ? findRepo(await context.knownStatus(root), repoId) : undefined
  if (repoId && !repo) throw new Refusal(404, `no followed repository is called ${repoId}`)
  const isUpdate = body.update === true
  const result = await context.journal.track(
    `${isUpdate ? 'Update' : 'Installation'} of ${tool.name}`,
    repo?.local?.relativePath ?? null,
    () =>
      installTool(tool, {
        root,
        repoId: repo?.id ?? null,
        clone: repo?.local ?? null,
        update: isUpdate,
      }),
  )
  // What is in place has changed: the next status must not be the one kept from before.
  context.forget(root)
  return result
}

/** Why a tool has nothing a click could launch. */
const notLaunched = (tool: ToolConfig) => {
  if (tool.scope === 'claude-plugin') return `${tool.name} is a plugin: it runs inside Claude Code`
  if (tool.install?.kind === 'claude-code') {
    return 'Claude Code is invited, never launched: "Drive with Claude" opens a session'
  }
  return `${tool.name} does not run in one click: its command is to copy`
}

type Launch = { words: string[]; dir: string; where: string }

/**
 * What to launch, and where: a tool of the machine on the root, a project's tool only in a clone
 * where it is in place — by the clone's own copy when it has one.
 */
const launchFor = (
  tool: ToolConfig,
  words: string[],
  current: StatusPayload,
  { root, repoId }: { root: string; repoId: string | null },
): Launch => {
  const standing = current.tools.find((candidate) => candidate.id === tool.id)
  if (tool.scope !== 'repo') {
    if (standing?.installed !== true) {
      throw new Refusal(400, `${tool.name} is not installed on this machine`)
    }
    return { words, dir: root, where: current.home.label }
  }
  const repo = findRepo(current, repoId)
  if (!repo?.local || !standing?.runnable.includes(repo.id)) {
    throw new Refusal(400, `pick a cloned repository where ${tool.name} is installed`)
  }
  const dependency = tool.detect?.dependency
  const here = launchInClone(
    tool,
    dependency !== undefined && dependsOn(repo.local.path, dependency),
  )
  if (!here) {
    throw new Refusal(
      400,
      `${tool.name} is installed neither in this repository nor on the machine`,
    )
  }
  return { words: here, dir: repo.local.path, where: repo.local.relativePath }
}

/**
 * A tool launched on a click. The request names a tool and at most a repository; the line comes
 * from the tool's recipe and the folder from this server's own status. In Zeus by default: the
 * server starts it and the page shows what it prints.
 */
const runTool: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const root = rootOf(asString(body.root))
  const inTerminal = body.where === 'terminal'
  if (inTerminal && !canOpenTerminal()) {
    throw new Refusal(501, 'opening a terminal in one click only works on macOS for now')
  }
  const tool = toolOf(root, asString(body.tool))
  const launch = launchOf(tool)
  if (!launch) throw new Refusal(400, notLaunched(tool))
  const { words, dir, where } = launchFor(tool, launch, await context.knownStatus(root), {
    root,
    repoId: asString(body.repo),
  })
  if (!inTerminal) {
    return context.journal.start({
      title: tool.name,
      words: headless(words),
      cwd: dir,
      where,
      toolId: tool.id,
    })
  }
  try {
    await openTerminal(dir, words)
  } catch (error) {
    throw new Refusal(502, error instanceof Error ? error.message : 'Terminal did not open')
  }
  return { opened: true, command: words.join(' ') }
}

/** The console of the page: what this server did, and the lines of one entry. */
const journalEntries: Handler = ({ journal }) =>
  ({ entries: journal.list() }) satisfies JournalPayload

const journalLines: Handler = ({ journal }, _request, url) => {
  const lines = journal.linesOf(
    Number(url.searchParams.get('id')),
    Number(url.searchParams.get('from') ?? 0) || 0,
  )
  if (!lines) throw new Refusal(404, 'this log entry no longer exists')
  return lines
}

/** Stopping names an entry of the journal, never a process. */
const stopEntry: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  if (!context.journal.stop(Number(body.id))) {
    throw new Refusal(404, 'nothing runs under this number')
  }
  return { stopping: true }
}

/** Closing an entry that is over, or all of them: names an entry, never a process. */
const dismissEntry: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const closed = context.journal.dismiss(body.id === 'finished' ? 'finished' : Number(body.id))
  if (closed === 0 && body.id !== 'finished') {
    throw new Refusal(400, 'only a finished entry closes: stop it first')
  }
  return { closed }
}

/**
 * How the installed tools, and this Zeus, compare with their latest release: npm and GitHub are
 * asked, so it comes apart from the status, once the page is on screen.
 */
const toolVersions: Handler = async ({ version }, _request, url) => {
  const root = rootOf(url.searchParams.get('root'))
  const [versions, zeus] = await Promise.all([
    readToolVersions(toolsOf(loadHome(root))),
    readZeusVersion(version),
  ])
  return { versions, zeus } satisfies ToolVersionsPayload
}

/** Which accounts a root follows: all of them, minus the ones named here. */
const followAccounts: Handler = async (context, request) => {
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
const followRepos: Handler = async (context, request) => {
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

const setupTarget: Handler = ({ cwd }, _request, url) =>
  describeTarget(resolveTarget(url.searchParams.get('dir') ?? cwd))

const setupCreate: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const root = createHome({
    dir: resolveTarget(asString(body.dir) ?? ''),
    hiddenOwners: await knownLogins(stringsOf(body.hidden)),
  })
  return { root }
}

/** A prompt handed to the Claude desktop app, on the root. Filled in, never sent. */
const openClaude: Handler = async (context, request) => {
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

const ROUTES: ReadonlyMap<string, Handler> = new Map<string, Handler>([
  ['/api/homes', homes],
  ['/api/home', homeAt],
  ['/api/status', statusOf],
  ['/api/details', detailsOf],
  ['/api/clone', clone],
  ['/api/update', update],
  ['/api/default-branch', backToDefault],
  ['/api/atlas/audit', audit],
  ['/api/tools/install', install],
  ['/api/tools/run', runTool],
  ['/api/tools/versions', toolVersions],
  ['/api/journal', journalEntries],
  ['/api/journal/lines', journalLines],
  ['/api/journal/stop', stopEntry],
  ['/api/journal/dismiss', dismissEntry],
  ['/api/accounts', followAccounts],
  ['/api/accounts/repos', followRepos],
  // Setting a root up: what the machine has, where the projects are, who can be followed.
  ['/api/machine', () => checkMachine()],
  ['/api/owners', () => listOwners()],
  ['/api/setup/target', setupTarget],
  ['/api/setup/create', setupCreate],
  ['/api/claude/open', openClaude],
])

export const serveZeus = ({
  launchRoot,
  port,
  host = '127.0.0.1',
  version = '',
  open = false,
  fallback = false,
}: {
  /** The root Zeus was started in or beneath; null opens on the welcome page. */
  launchRoot: string | null
  port: number
  host?: string
  version?: string
  /** Hand the page to the default browser once the port is bound. */
  open?: boolean
  /** Move on to the next port when this one is held by something else. */
  fallback?: boolean
}) => {
  const built = clientIsBuilt()
  // Set by `pnpm dev`: the page then lives on the Vite dev server, not in dist/client.
  const devWeb = process.env.ZEUS_DEV ? (process.env.ZEUS_WEB ?? 'http://localhost:4901') : null

  /**
   * What this server did, for the page's console: its own lines, the commands of each action, the
   * tools started from the page. The tools stop with the server.
   */
  const journal = createJournal()
  observeExec(journal.recordCommand)
  stopWithProcess(journal)
  const context = createContext({
    launchRoot,
    version,
    trusted: devWeb ? [new URL(devWeb).origin] : [],
    journal,
  })

  const api = (request: http.IncomingMessage, url: URL): unknown => {
    const handler = ROUTES.get(url.pathname)
    // Named, so a page talking to an older server says which route that server is missing.
    if (!handler) throw new Refusal(404, `unknown API route: ${url.pathname}`)
    return handler(context, request, url)
  }

  const handle = async (request: http.IncomingMessage, response: http.ServerResponse) => {
    const url = new URL(request.url ?? '/', 'http://localhost')

    if (!isAllowedHost(request.headers.host, host)) {
      response.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' })
      response.end('This server only answers localhost.\n')
      return
    }

    if (url.pathname.startsWith('/api/')) {
      if (isForeign(request.headers)) {
        json(response, { error: 'this API only answers its own page' }, 403)
        return
      }
      json(response, await api(request, url))
      return
    }

    if (devWeb) {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      response.end(devPage(devWeb))
      return
    }
    if (!built) {
      response.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' })
      response.end(MISSING_CLIENT)
      return
    }
    // One bundle draws every screen: a path that is not a file of it is a screen of the page.
    if (!serveClientFile(url.pathname, response) && !serveClientFile('/', response)) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
      response.end('not found\n')
    }
  }

  const server = http.createServer((request, response) => {
    handle(request, response).catch((error: unknown) => {
      // A refusal carries its own status; a config the user must fix is a 400 with its message;
      // anything else is ours, and is not shown.
      const [code, message] =
        error instanceof Refusal
          ? [error.status, error.message]
          : error instanceof ConfigError
            ? [400, error.message]
            : [500, 'internal server error']
      if (code === 500)
        journal.log(
          error instanceof Error ? (error.stack ?? error.message) : String(error),
          'error',
        )
      if (response.headersSent) response.end()
      else json(response, { error: message }, code)
    })
  })

  let attempt = 0
  const listen = () => server.listen(port + attempt, host)
  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE' && fallback && attempt < PORT_ATTEMPTS) {
      attempt += 1
      listen()
      return
    }
    console.error(
      error.code === 'EADDRINUSE'
        ? `✗ port ${port + attempt} is already taken — pass --port <n>`
        : `✗ ${error.message}`,
    )
    process.exit(1)
  })
  server.on('listening', () => {
    const api = pageUrl(host, port + attempt)
    // Started in a root, or anywhere beneath one, the page opens on it; elsewhere, on the welcome page.
    const page = `${devWeb ?? api}${launchRoot ? fleetPath(launchRoot) : '/'}`
    journal.log(devWeb ? `zeus: API on ${api}, page on ${page}` : `zeus : ${page}`)
    if (!built && !devWeb) journal.log(MISSING_CLIENT, 'error')
    if (open) openInBrowser(page)
  })
  listen()
  return server
}
