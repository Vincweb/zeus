import assert from 'node:assert/strict'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { test } from 'node:test'
import type { LocalRepo, ToolConfig } from '../shared/types'
import type { ExecResult } from './exec'
import { installTool, registryHint } from './install'
import { launchOf, toRecipe } from './recipe'

const project = (...files: string[]) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zeus-install-'))
  for (const file of files) fs.writeFileSync(path.join(dir, file), '{}')
  return dir
}

const ok: ExecResult = { ok: true, code: 0, stdout: '', stderr: '', timedOut: false }
const failed = (stderr: string): ExecResult => ({ ...ok, ok: false, code: 1, stderr })

/** A runner that records what it was asked, and answers as told. */
const recorder = (answers: Record<string, ExecResult> = {}) => {
  const calls: { line: string; cwd: string }[] = []
  const run = (command: string, args: string[], { cwd }: { cwd: string }) => {
    const line = [command, ...args].join(' ')
    calls.push({ line, cwd })
    return Promise.resolve(answers[line] ?? ok)
  }
  return { calls, run }
}

const tool = (install: ToolConfig['install']): ToolConfig => ({
  id: 'outil',
  name: 'Outil',
  description: '',
  scope: 'repo',
  install,
})

const clone = (dir: string, modifiedFiles = 0) =>
  ({ path: dir, relativePath: 'Sites/App', modifiedFiles }) as LocalRepo

test('installs a development dependency in the clone, and says what is left to commit', async () => {
  const dir = project('package.json', 'pnpm-lock.yaml')
  const { calls, run } = recorder()
  const result = await installTool(
    tool({ kind: 'dev-dependency', package: 'thing' }),
    { root: '/root', repoId: 'Vincweb/app', clone: clone(dir) },
    run,
  )
  assert.deepEqual(calls, [{ line: 'pnpm add -D thing', cwd: dir }])
  assert.equal(result.ok, true)
  assert.equal(result.repo, 'Vincweb/app')
  assert.match(result.message, /Sites\/App with pnpm/)
})

test('leaves a clone alone when the change could not be told apart, or is not a project', async () => {
  const { calls, run } = recorder()
  const recipe = tool({ kind: 'dev-dependency', package: 'thing' })
  const target = (dir: string | null, modified = 0) => ({
    root: '/root',
    repoId: dir ? 'Vincweb/app' : null,
    clone: dir ? clone(dir, modified) : null,
  })

  assert.match((await installTool(recipe, target(null), run)).message, /pick the cloned repository/)
  assert.match((await installTool(recipe, target(project()), run)).message, /package\.json/)
  const busy = await installTool(recipe, target(project('package.json'), 2), run)
  assert.equal(busy.ok, false)
  assert.match(busy.message, /2 modified files/)
  assert.match((await installTool(tool(undefined), target(null), run)).message, /install recipe/)
  assert.deepEqual(calls, [])
})

test('installs a plugin after its marketplace, which may well be there already', async () => {
  const add = 'claude plugin marketplace add Vincweb/caudron-plugin'
  const { calls, run } = recorder({ [add]: failed('marketplace already exists') })
  const result = await installTool(
    tool({
      kind: 'claude-plugin',
      plugin: 'caudron-plugin@caudron',
      marketplace: 'Vincweb/caudron-plugin',
    }),
    { root: '/root', repoId: null, clone: null },
    run,
  )
  assert.deepEqual(
    calls.map((call) => call.line),
    [add, 'claude plugin install caudron-plugin@caudron'],
  )
  assert.equal(calls[1]?.cwd, '/root')
  assert.equal(result.ok, true)
  assert.deepEqual(
    result.steps.map((step) => step.ok),
    [false, true],
  )
})

test('stops at the command that fails, and passes on what it said', async () => {
  const line = 'npm install -g claude-context-viewer'
  const { run } = recorder({ [line]: failed('npm error code E404\nnpm error 404 Not Found') })
  const result = await installTool(
    tool({ kind: 'npm-global', package: 'claude-context-viewer' }),
    { root: '/root', repoId: null, clone: null },
    run,
  )
  assert.equal(result.ok, false)
  assert.match(result.message, /failed: the package is not found in this machine’s npm registry/)
  assert.match(result.steps[0]?.output ?? '', /404 Not Found/)

  const missing = recorder({ [line]: { ...ok, ok: false, code: null } })
  const none = await installTool(
    tool({ kind: 'npm-global', package: 'claude-context-viewer' }),
    { root: '/root', repoId: null, clone: null },
    missing.run,
  )
  assert.match(none.steps[0]?.output ?? '', /npm is not found/)
})

test('names the registry that answered 404, which is where a scope sent elsewhere shows', () => {
  const pnpm =
    '[ERR_PNPM_FETCH_404] GET https://npm.pkg.github.com/@acme%2Ftool: Not Found - 404\n@acme/tool is not in the npm registry'
  assert.match(registryHint(pnpm) ?? '', /not found on npm\.pkg\.github\.com/)
  assert.equal(registryHint('npm error code EACCES'), null)
  // A port or a version that merely holds the digits is not a 404.
  assert.equal(registryHint('added 1404 packages'), null)
})

test('updates a machine package to its latest, a plugin after its catalog, and never a project', async () => {
  const global = recorder()
  const updated = await installTool(
    tool({ kind: 'npm-global', package: 'claude-context-viewer' }),
    { root: '/root', repoId: null, clone: null, update: true },
    global.run,
  )
  assert.deepEqual(
    global.calls.map((call) => call.line),
    ['npm install -g claude-context-viewer@latest'],
  )
  assert.equal(updated.message, 'updated for the whole machine')

  const catalog = 'claude plugin marketplace update caudron'
  const plugin = recorder({ [catalog]: failed('offline') })
  const result = await installTool(
    tool({ kind: 'claude-plugin', plugin: 'caudron-plugin@caudron' }),
    { root: '/root', repoId: null, clone: null, update: true },
    plugin.run,
  )
  assert.deepEqual(
    plugin.calls.map((call) => call.line),
    [catalog, 'claude plugin update caudron-plugin@caudron'],
  )
  assert.equal(result.ok, true)

  const project = recorder()
  const refused = await installTool(
    tool({ kind: 'dev-dependency', package: 'code-atlas' }),
    { root: '/root', repoId: 'acme/app', clone: null, update: true },
    project.run,
  )
  assert.equal(refused.ok, false)
  assert.deepEqual(project.calls, [])
})

test('never launches Claude Code, updates it with its own command, never runs its installer', async () => {
  const claude = { ...tool(toRecipe({ kind: 'claude-code' }, 'test')), scope: 'machine' as const }
  // Claude is invited, never started: « Piloter avec Claude » opens a session in the app.
  assert.equal(launchOf(claude), null)
  const update = recorder()
  const updated = await installTool(
    claude,
    { root: '/root', repoId: null, clone: null, update: true },
    update.run,
  )
  assert.deepEqual(
    update.calls.map((call) => call.line),
    ['claude update'],
  )
  assert.equal(updated.ok, true)
  const install = recorder()
  const refused = await installTool(
    claude,
    { root: '/root', repoId: null, clone: null },
    install.run,
  )
  assert.equal(refused.ok, false)
  assert.deepEqual(install.calls, [])
})

test('names the registry that answered 404 even when npm says it well before its last lines', async () => {
  const output = [
    'npm error code E404',
    'npm error 404 Not Found - GET https://npm.pkg.github.com/@vincweb%2fcode-atlas - not found',
    'npm error 404',
    "npm error 404  The requested resource '@vincweb/code-atlas@*' could not be found",
    'npm error 404',
    'npm error 404 Note that you can also install from a',
    'npm error 404 tarball, folder, http url, or git url.',
    'npm error A complete log of this run can be found in: /tmp/debug.log',
  ].join('\n')
  const { run } = recorder({ 'npm install -g @vincweb/code-atlas': failed(output) })
  const result = await installTool(
    tool({ kind: 'npm-global', package: '@vincweb/code-atlas' }),
    { root: '/root', repoId: null, clone: null },
    run,
  )
  assert.match(result.message, /npm\.pkg\.github\.com/)
})
