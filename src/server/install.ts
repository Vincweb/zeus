import type {
  InstallRecipe,
  InstallResult,
  InstallStep,
  LocalRepo,
  ToolConfig,
} from '../shared/types'
import { exec, type ExecResult } from './exec'
import { readBranchStatus } from './local'
import { isNpmProject, packageManagerOf } from './project'
import { displayOf, planInstall, planUpdate, type Step } from './recipe'

/** The end of what a command printed: where package managers put what went wrong. */
const tailOf = (result: ExecResult) =>
  (result.timedOut ? 'timed out' : result.stderr.trim() || result.stdout.trim())
    .split('\n')
    .filter((line) => line.trim() !== '')
    .slice(-4)
    .join('\n')
    .slice(-600)

type Runner = (
  command: string,
  args: string[],
  options: { cwd: string; timeoutMs: number },
) => Promise<ExecResult>

/** A dependency tree can take a while to resolve; past this, something is stuck. */
const INSTALL_TIMEOUT_MS = 5 * 60 * 1000

const UPDATED: Record<InstallRecipe['kind'], string> = {
  'claude-plugin': 'updated — restart Claude Code to load it',
  'npm-global': 'updated for the whole machine',
  'dev-dependency': '',
  'claude-code': 'up to date — the next Claude Code sessions take this version',
}

const DONE: Record<InstallRecipe['kind'], (where: string, manager: string) => string> = {
  'claude-plugin': () => 'installed — restart Claude Code to load it',
  'npm-global': () => 'installed for the whole machine',
  'dev-dependency': (where, manager) =>
    `added to ${where} with ${manager} — package.json and the lockfile changed, to commit there`,
  'claude-code': () => '',
}

/**
 * A registry that answers 404 is the usual way an npm install fails, and the reason is seldom the
 * package: a scope sent to another registry by `~/.npmrc` hides one that is published elsewhere.
 * So the registry that was asked is named — and nothing more is advised, because that mapping is
 * often what the private packages of the same scope rely on.
 */
export const registryHint = (output: string): string | null => {
  if (!/\bE?404\b/.test(output)) return null
  const host = /https?:\/\/([a-z0-9.-]+)\//i.exec(output)?.[1]
  return host
    ? `the package is not found on ${host}, the registry this machine asks for it (see ~/.npmrc) — it may be published on another one`
    : 'the package is not found in this machine’s npm registry'
}

/**
 * Installs a tool: on the machine, in Claude Code, or in one clone. Nothing is run that the
 * recipe does not come down to, and a clone is only touched when it can be told apart afterwards —
 * a project with a package.json, and no modified file for the new dependency to hide among.
 */
export const installTool = async (
  tool: ToolConfig,
  {
    root,
    repoId,
    clone,
    update = false,
  }: { root: string; repoId: string | null; clone: LocalRepo | null; update?: boolean },
  run: Runner = exec,
): Promise<InstallResult> => {
  const refused = (message: string): InstallResult => ({
    tool: tool.id,
    repo: repoId,
    ok: false,
    steps: [],
    message,
  })
  const recipe = tool.install
  if (!recipe) return refused('this tool has no install recipe: its command is to copy')

  if (update) {
    const plan = planUpdate(recipe, root)
    if (!plan) {
      return refused('a project tool is updated in the project, with its other dependencies')
    }
    return runPlan({ tool: tool.id, repo: null, recipe, plan, done: UPDATED[recipe.kind] }, run)
  }
  if (recipe.kind === 'claude-code') {
    return refused('Claude Code installs with its own installer: its command is to copy')
  }

  let dir = root
  if (recipe.kind === 'dev-dependency') {
    if (!clone) return refused('pick the cloned repository to install it in')
    if (!isNpmProject(clone.path)) {
      return refused(`${clone.relativePath} has no package.json: it is not an npm project`)
    }
    // Read now, not taken from a status that may be minutes old: what was clean then may not be.
    const modified = (await readBranchStatus(clone.path))?.modifiedFiles ?? clone.modifiedFiles
    if (modified > 0) {
      return refused(
        `${clone.relativePath} has ${modified} modified file${modified > 1 ? 's' : ''}: commit or put them away first, so the addition stays readable`,
      )
    }
    dir = clone.path
  }

  return runPlan(
    {
      tool: tool.id,
      repo: repoId,
      recipe,
      plan: planInstall(recipe, dir),
      done: DONE[recipe.kind](clone?.relativePath ?? '', packageManagerOf(dir)),
    },
    run,
  )
}

/** An installation or an update, ready to run. `done` is what to say once it went through. */
type Planned = {
  tool: string
  repo: string | null
  recipe: InstallRecipe
  plan: Step[]
  done: string
}

/** Runs the steps of a plan in order, and stops at the first one that fails and matters. */
const runPlan = async (
  { tool, repo, recipe, plan, done }: Planned,
  run: Runner,
): Promise<InstallResult> => {
  const steps: InstallStep[] = []
  for (const step of plan) {
    const result = await run(step.command, step.args, {
      cwd: step.cwd,
      timeoutMs: INSTALL_TIMEOUT_MS,
    })
    const missing = result.code === null && !result.timedOut
    steps.push({
      command: displayOf(step),
      ok: result.ok,
      output: missing ? `${step.command} is not found on this machine` : tailOf(result),
    })
    if (!result.ok && !step.optional) {
      // The whole output: npm names the registry it asked well before its last lines.
      const hint =
        recipe.kind === 'claude-plugin' ? null : registryHint(`${result.stderr}\n${result.stdout}`)
      return {
        tool,
        repo,
        ok: false,
        steps,
        message: `"${displayOf(step)}" failed${hint ? `: ${hint}` : ''}`,
      }
    }
  }
  return { tool, repo, ok: true, steps, message: done }
}
