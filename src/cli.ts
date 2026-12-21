#!/usr/bin/env node
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import type { ActionResult, RepoStatus } from './shared/types'
import { cloneRepo, updateRepo } from './server/actions'
import { mapLimit } from './server/exec'
import { expandTilde, tilde } from './server/folders'
import { ConfigError, MARKER, findHome, loadHome, toolsOf } from './server/home'
import { installTool } from './server/install'
import { serveMcp } from './server/mcp'
import { renderStatus } from './server/report'
import { serveZeus } from './server/server'
import { createHome } from './server/setup'
import { collectStatus } from './server/status'

const DEFAULT_PORT = 4900
const DEFAULT_HOST = '127.0.0.1'

const USAGE = `zeus — follow and drive a fleet of git repositories

Usage
  zeus [options]                    opens the page: on your fleet, otherwise on the welcome screen
  zeus init [folder]                makes a folder the parent folder of your projects
  zeus status [--json]              the state of each followed repository
  zeus clone <repo> [--into <d>]    clones a followed repository, into its account's folder
  zeus update <repo>... | --all     fetch, then fast-forward wherever nothing stands in the way
  zeus install <tool> [--repo <r>]  installs a cross-project tool: on the machine, in Claude
                                    Code, or in a repository's clone
  zeus mcp                          serves the fleet to an agent (Model Context Protocol, on stdio)

Options
  -r, --root <dir>         the parent folder (default: the one holding ${MARKER}/, looking up
                           from the current folder; or ZEUS_ROOT)
      --workspace <name>   with status: one GitHub account only
  -p, --port <n>           port of the page (default: ${DEFAULT_PORT}, or the next free one)
      --host <host>        interface to listen on (default: ${DEFAULT_HOST})
      --no-open            do not open the browser
      --json               with status: the whole document, for a script or an agent
      --full               with status: also wait for the CI and PRs of the uncloned repositories
                           of a large organization (slower)
      --into <folder>      with clone: another folder under the parent folder
  -h, --help               this help
  -v, --version            the version

Zeus only asks for a parent folder. Your accounts come from "gh", your repositories from GitHub,
your clones from a scan: a workspace is a GitHub account, and nothing is sorted by hand.
Zeus keeps no token, and only updates a clone by fast-forward — never a merge.
`

const readVersion = () => {
  const manifest = fileURLToPath(new URL('../package.json', import.meta.url))
  const raw: unknown = JSON.parse(fs.readFileSync(manifest, 'utf8'))
  return raw && typeof raw === 'object' && 'version' in raw && typeof raw.version === 'string'
    ? raw.version
    : '0.0.0'
}

/** Flags that take a value, so the word after them is never read as a command or a repository. */
const VALUED = ['-r', '--root', '--workspace', '-p', '--port', '--host', '--into', '--repo']

const valueOf = (argv: string[], ...names: string[]) => {
  for (const name of names) {
    const index = argv.indexOf(name)
    if (index !== -1) return argv[index + 1]
  }
  return undefined
}

const has = (argv: string[], ...names: string[]) => names.some((name) => argv.includes(name))

const positionals = (argv: string[]) =>
  argv.filter((arg, index) => !arg.startsWith('-') && !VALUED.includes(argv[index - 1] ?? ''))

/** A repository by `owner/name`, or by its bare name when only one followed repo carries it. */
const findRepo = (repos: RepoStatus[], wanted: string) => {
  const key = wanted.toLowerCase()
  const matches = repos.filter(
    (repo) => repo.id.toLowerCase() === key || repo.remote.name.toLowerCase() === key,
  )
  return matches.length === 1 ? (matches[0] ?? null) : null
}

const print = ({ id, ok, message }: ActionResult) =>
  console.log(`${ok ? '✓' : '✗'} ${id} — ${message}`)

const main = async (argv: string[]): Promise<number | null> => {
  if (has(argv, '-h', '--help')) {
    console.log(USAGE)
    return 0
  }
  const version = readVersion()
  if (has(argv, '-v', '--version')) {
    console.log(version)
    return 0
  }

  const [command, ...names] = positionals(argv)

  if (command === 'init') {
    const dir = path.resolve(expandTilde(names[0] ?? '.'))
    createHome({ dir, hiddenOwners: [] })
    console.log(`✓ ${tilde(dir)} is now the parent folder of your projects (${MARKER}/ created)`)
    return 0
  }

  // A root named by hand is that folder or nothing; otherwise the nearest one above here.
  const named = valueOf(argv, '-r', '--root') ?? process.env.ZEUS_ROOT
  // Claude Code tells the servers it starts the folder of the session, whatever their own cwd.
  const start = (command === 'mcp' && process.env.CLAUDE_PROJECT_DIR) || process.cwd()
  const root = named ? path.resolve(expandTilde(named)) : findHome(start)

  if (command === undefined || command === 'serve') {
    // Read once before binding, so a broken config fails here rather than on the first request.
    if (root) loadHome(root)
    const port = Number(valueOf(argv, '-p', '--port') ?? DEFAULT_PORT)
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      console.error(`✗ invalid port: ${valueOf(argv, '-p', '--port')}`)
      return 1
    }
    serveZeus({
      launchRoot: root,
      port,
      host: valueOf(argv, '--host') ?? DEFAULT_HOST,
      version,
      open: !has(argv, '--no-open'),
      // A port asked for is that port or nothing; the default may step past a busy one.
      fallback: valueOf(argv, '-p', '--port') === undefined,
    })
    return null
  }

  if (command === 'mcp') {
    // Started even outside a root: the tools then say what is missing, which a client that only
    // sees a dead server could not.
    serveMcp({ root, cwd: start, version })
    return null
  }

  if (!root) {
    console.error(
      `✗ no ${MARKER}/ here or above — run "zeus init" in the parent folder of your projects, or pass --root <folder>`,
    )
    return 1
  }
  const status = await collectStatus(loadHome(root), version, { complete: has(argv, '--full') })

  if (command === 'status') {
    console.log(
      has(argv, '--json')
        ? JSON.stringify(status, null, 2)
        : renderStatus(status, valueOf(argv, '--workspace') ?? null),
    )
    return 0
  }

  if (command === 'clone') {
    const repo = names[0] ? findRepo(status.repos, names[0]) : null
    if (!repo) {
      console.error(`✗ followed repository not found or ambiguous: ${names[0] ?? '(no name)'}`)
      return 1
    }
    const result = await cloneRepo(status, repo, valueOf(argv, '--into') ?? null)
    print(result)
    return result.ok ? 0 : 1
  }

  if (command === 'install') {
    const tools = toolsOf(loadHome(root))
    const tool = tools.find((candidate) => candidate.id === names[0])
    if (!tool) {
      console.error(
        `✗ unknown tool: ${names[0] ?? '(no name)'} — tools: ${tools.map((candidate) => candidate.id).join(', ')}`,
      )
      return 1
    }
    const wanted = valueOf(argv, '--repo')
    const repo = wanted ? findRepo(status.repos, wanted) : null
    if (wanted && !repo) {
      console.error(`✗ followed repository not found or ambiguous: ${wanted}`)
      return 1
    }
    const result = await installTool(tool, {
      root,
      repoId: repo?.id ?? null,
      clone: repo?.local ?? null,
    })
    for (const step of result.steps) {
      console.log(`${step.ok ? '✓' : '✗'} ${step.command}`)
      if (!step.ok && step.output) console.log(step.output.replace(/^/gm, '    '))
    }
    console.log(`${result.ok ? '✓' : '✗'} ${tool.name} — ${result.message}`)
    return result.ok ? 0 : 1
  }

  if (command === 'update') {
    const targets = has(argv, '--all')
      ? status.repos.filter((repo) => repo.local)
      : names.map((name) => findRepo(status.repos, name))
    if (targets.length === 0 || targets.includes(null)) {
      console.error('✗ name followed repositories, or pass --all')
      return 1
    }
    const results = await mapLimit(targets as RepoStatus[], 4, updateRepo)
    results.forEach(print)
    return results.every((result) => result.ok) ? 0 : 1
  }

  console.error(`✗ unknown command: ${command}\n\n${USAGE}`)
  return 1
}

// The exit code is set, never forced: `process.exit` would cut a large status short when stdout
// is a pipe — which is exactly how a script or an agent reads it.
main(process.argv.slice(2)).then(
  (code) => {
    if (code !== null) process.exitCode = code
  },
  (error: unknown) => {
    if (error instanceof ConfigError) console.error(`✗ ${error.message}`)
    else console.error(error)
    process.exitCode = 1
  },
)
