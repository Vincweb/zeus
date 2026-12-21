import path from 'path'
import type { StatusPayload } from '../../shared/types'
import { CODE_ATLAS } from '../../shared/routes'
import { cloneRepo, switchRepoToDefault, updateRepo } from '../actions'
import { auditRepo } from '../atlas'
import { mapLimit } from '../exec'
import { expandTilde } from '../folders'
import { ConfigError, MARKER, findHome, loadHome, toolsOf } from '../home'
import { installTool } from '../install'
import { collectStatus } from '../status'
import { readToolVersions, readZeusVersion } from '../versions'
import { FILTERS, type ToolName } from './tools'
import { fleetView, homeView, repoView } from './views'

/**
 * What each tool of `zeus mcp` answers; the catalogue is in tools.ts, the shape of the
 * answers in views.ts, the protocol in index.ts.
 */
export type McpContext = {
  /** The root the server was started in or beneath. Null when it was started outside any. */
  root: string | null
  cwd: string
  version: string
}

export type ToolResult = { content: { type: 'text'; text: string }[]; isError?: boolean }

/** An answer that is a refusal: shown to the model as the tool's result, flagged as an error. */
class ToolError extends Error {}

type Params = Record<string, unknown>

export const paramsOf = (value: unknown): Params =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Params) : {}

const stringOf = (params: Params, key: string) => {
  const value = params[key]
  return typeof value === 'string' ? value : undefined
}

/** How long GitHub's answer is reused between two calls: a conversation asks several in a row. */
const GITHUB_GOOD_FOR_MS = 60 * 1000

const read = async (ctx: McpContext, params: Params, fresh = params.refresh === true) => {
  const asked = stringOf(params, 'root')
  const from = asked ? path.resolve(ctx.cwd, expandTilde(asked)) : ctx.cwd
  // Looked for again on every call, so a root made after the server started is found.
  const root = (asked ? null : ctx.root) ?? findHome(from)
  if (!root) {
    throw new ToolError(
      `No Zeus root at ${from} or above: no ${MARKER}/ folder. Run \`zeus init\` in the parent folder of the projects, or pass "root".`,
    )
  }
  return collectStatus(loadHome(root), ctx.version, {
    githubMaxAgeMs: fresh ? 0 : GITHUB_GOOD_FOR_MS,
    complete: params.complete === true,
  })
}

/** A repository by `owner/name`, or by its bare name when only one followed repository carries it. */
const find = (status: StatusPayload, wanted: string | undefined) => {
  if (!wanted) throw new ToolError('"repo" is required: "owner/name", or a bare name.')
  const key = wanted.toLowerCase()
  const matches = status.repos.filter(
    (repo) => repo.id.toLowerCase() === key || repo.remote.name.toLowerCase() === key,
  )
  if (matches.length === 1 && matches[0]) return matches[0]
  throw new ToolError(
    matches.length === 0
      ? `No followed repository is called ${wanted}. \`fleet\` lists them.`
      : `${wanted} is ambiguous: ${matches.map((repo) => repo.id).join(', ')}. Use "owner/name".`,
  )
}

/** The repositories of one workspace, by the login of its account. All of them without a name. */
const ofWorkspace = (status: StatusPayload, wanted: string | undefined) => {
  if (wanted === undefined) return status.repos
  const account = status.workspaces.find(
    (workspace) => workspace.login.toLowerCase() === wanted.toLowerCase(),
  )
  if (!account) {
    throw new ToolError(
      `No workspace is called ${wanted}. The workspaces are: ${status.workspaces.map((workspace) => workspace.login).join(', ') || 'none — gh may be signed out'}.`,
    )
  }
  if (account.hidden) throw new ToolError(`${account.login} is left out of this root's fleet.`)
  return status.repos.filter((repo) => repo.workspace === account.login)
}

/** How many clones `update` fetches at once. */
const PARALLEL = 4

const answer = async (ctx: McpContext, name: ToolName, params: Params): Promise<unknown> => {
  switch (name) {
    case 'fleet': {
      const status = await read(ctx, params)
      const filter = FILTERS.find((candidate) => candidate === params.filter)
      if (params.filter !== undefined && filter === undefined) {
        throw new ToolError(`"filter" must be one of: ${FILTERS.join(', ')}.`)
      }
      return fleetView(status, ofWorkspace(status, stringOf(params, 'workspace')), {
        filter,
        search: stringOf(params, 'search'),
      })
    }
    case 'repo': {
      const status = await read(ctx, params)
      return repoView(status, find(status, stringOf(params, 'repo')))
    }
    case 'home': {
      const status = await read(ctx, params)
      // npm and GitHub are only asked when the agent wants to know: offline, they take seconds.
      if (params.versions !== true) return homeView(status)
      const [versions, zeus] = await Promise.all([
        readToolVersions(status.tools),
        readZeusVersion(ctx.version),
      ])
      return homeView(status, versions, zeus)
    }
    case 'update': {
      const status = await read(ctx, params, false)
      const names = Array.isArray(params.repos)
        ? params.repos.filter((item): item is string => typeof item === 'string')
        : []
      const workspace = stringOf(params, 'workspace')
      const targets =
        params.all === true || workspace !== undefined
          ? ofWorkspace(status, workspace).filter((repo) => repo.local !== null)
          : names.map((wanted) => find(status, wanted))
      if (targets.length === 0) {
        throw new ToolError('Name the repositories in "repos", a "workspace", or pass "all": true.')
      }
      return { results: await mapLimit(targets, PARALLEL, updateRepo) }
    }
    case 'clone': {
      const status = await read(ctx, params, false)
      const repo = find(status, stringOf(params, 'repo'))
      return cloneRepo(status, repo, stringOf(params, 'folder') ?? null)
    }
    case 'switch_default': {
      const status = await read(ctx, params, false)
      return switchRepoToDefault(find(status, stringOf(params, 'repo')))
    }
    case 'audit': {
      const status = await read(ctx, params, false)
      const repo = find(status, stringOf(params, 'repo'))
      const tool = toolsOf(loadHome(status.home.root)).find(
        (candidate) => candidate.id === CODE_ATLAS,
      )
      if (!tool) throw new ToolError('code-atlas is not a tool of this root.')
      return { id: repo.id, ...(await auditRepo(repo, tool)) }
    }
    case 'install': {
      const status = await read(ctx, params, false)
      const tools = toolsOf(loadHome(status.home.root))
      const tool = tools.find((candidate) => candidate.id === stringOf(params, 'tool'))
      if (!tool) {
        throw new ToolError(
          `No tool is called ${stringOf(params, 'tool') ?? ''}. The tools are: ${tools.map((candidate) => candidate.id).join(', ')}.`,
        )
      }
      const wanted = stringOf(params, 'repo')
      const repo = wanted === undefined ? null : find(status, wanted)
      return installTool(tool, {
        root: status.home.root,
        repoId: repo?.id ?? null,
        clone: repo?.local ?? null,
      })
    }
  }
}

/** Runs one tool. A refusal, or a config the user must fix, comes back as the tool's own answer. */
export const callTool = async (
  ctx: McpContext,
  name: ToolName,
  params: Params,
): Promise<ToolResult> => {
  try {
    const value = await answer(ctx, name, params)
    return { content: [{ type: 'text', text: JSON.stringify(value, null, 1) }] }
  } catch (error) {
    if (!(error instanceof ToolError) && !(error instanceof ConfigError)) throw error
    return { content: [{ type: 'text', text: error.message }], isError: true }
  }
}
