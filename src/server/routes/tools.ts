import type { StatusPayload, ToolConfig, ToolVersionsPayload } from '../../shared/types'
import { loadHome, toolsOf } from '../home'
import { Refusal, rootOf } from '../http'
import { installTool } from '../install'
import { asString } from '../json'
import { dependsOn } from '../project'
import { headless, launchInClone, launchOf } from '../recipe'
import { canOpenTerminal, openTerminal } from '../terminal'
import { readToolVersions, readZeusVersion } from '../versions'
import { bodyOf, findRepo, toolOf, type Handler } from './context'

/**
 * A tool installed with a click. The request names a tool and at most a repository; what is run is
 * the recipe this root holds for that tool, in a clone this server found itself.
 */
export const install: Handler = async (context, request) => {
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
export const runTool: Handler = async (context, request) => {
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

/**
 * How the installed tools, and this Zeus, compare with their latest release: npm and GitHub are
 * asked, so it comes apart from the status, once the page is on screen.
 */
export const toolVersions: Handler = async ({ version }, _request, url) => {
  const root = rootOf(url.searchParams.get('root'))
  const [versions, zeus] = await Promise.all([
    readToolVersions(toolsOf(loadHome(root))),
    readZeusVersion(version),
  ])
  return { versions, zeus } satisfies ToolVersionsPayload
}
