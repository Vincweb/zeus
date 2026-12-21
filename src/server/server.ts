import http from 'http'
import { fleetPath } from '../shared/routes'
import { openInBrowser, pageUrl } from './browser'
import { ConfigError } from './errors'
import { observeExec } from './exec'
import { isAllowedHost, isForeign } from './host'
import { Refusal, json } from './http'
import { createJournal, stopWithProcess } from './journal'
import { ROUTES } from './routes'
import { createContext } from './routes/context'
import { MISSING_CLIENT, clientIsBuilt, devPage, serveClientFile } from './static'

/** How many ports past the default to try before giving up, when the port was not asked for. */
const PORT_ATTEMPTS = 10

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
