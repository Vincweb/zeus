import assert from 'node:assert/strict'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { test } from 'node:test'
import type { ToolConfig } from '../shared/types'
import { ConfigError } from './errors'
import { packageManagerOf } from './project'
import { launchInClone, launchOf, planInstall, previewInstall, toRecipe } from './recipe'

const project = (...files: string[]) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zeus-recipe-'))
  for (const file of files) fs.writeFileSync(path.join(dir, file), '{}')
  return dir
}

const tool = (install: ToolConfig['install']): ToolConfig => ({
  id: 'outil',
  name: 'Outil',
  description: '',
  scope: 'repo',
  install,
})

test('reads a recipe, and refuses a name that is not only a name', () => {
  assert.deepEqual(toRecipe({ kind: 'dev-dependency', package: '@vincweb/code-atlas' }, 'x'), {
    kind: 'dev-dependency',
    package: '@vincweb/code-atlas',
  })
  assert.deepEqual(
    toRecipe({ kind: 'claude-plugin', plugin: 'a@b', marketplace: 'Vincweb/caudron-plugin' }, 'x'),
    { kind: 'claude-plugin', plugin: 'a@b', marketplace: 'Vincweb/caudron-plugin' },
  )
  // A string is a command to show, not a recipe to run.
  assert.equal(toRecipe('npm install -g thing', 'x'), undefined)
  assert.equal(toRecipe(undefined, 'x'), undefined)

  const refused = (value: unknown) => assert.throws(() => toRecipe(value, 'x'), ConfigError)
  refused({ kind: 'shell', run: 'rm -rf /' })
  refused({ kind: 'npm-global', package: '--registry=https://evil.example' })
  refused({ kind: 'npm-global', package: 'thing; rm -rf /' })
  refused({ kind: 'dev-dependency', package: 'thing@latest' })
  refused({ kind: 'dev-dependency' })
  refused({ kind: 'claude-plugin', plugin: 'no-marketplace' })
  refused({ kind: 'claude-plugin', plugin: 'a@b', marketplace: 'https://evil.example/x.git' })
})

test('adds a development dependency with the manager the project already uses', () => {
  assert.equal(packageManagerOf(project('package.json')), 'npm')
  assert.equal(packageManagerOf(project('package.json', 'bun.lock')), 'bun')
  assert.equal(packageManagerOf(project('package.json', 'pnpm-lock.yaml')), 'pnpm')
  assert.equal(packageManagerOf(project('package.json', 'yarn.lock')), 'yarn')

  const lines = (dir: string) =>
    planInstall({ kind: 'dev-dependency', package: 'thing' }, dir).map((step) =>
      [step.command, ...step.args].join(' '),
    )
  assert.deepEqual(lines(project('package.json', 'bun.lock')), ['bun add -d thing'])
  assert.deepEqual(lines(project('package.json', 'pnpm-lock.yaml')), ['pnpm add -D thing'])
  assert.deepEqual(lines(project('package.json')), ['npm install -D thing'])
  assert.deepEqual(previewInstall({ kind: 'dev-dependency', package: 'thing' }), [
    'npm install -D thing',
  ])
})

test('launches a tool from its recipe, never from the free text of its config', () => {
  assert.deepEqual(launchOf(tool({ kind: 'dev-dependency', package: '@vincweb/code-atlas' })), [
    'npx',
    '@vincweb/code-atlas',
  ])
  const viewer = (command: string) => ({
    ...tool({ kind: 'npm-global', package: 'viewer' }),
    scope: 'machine' as const,
    detect: { command },
  })
  assert.deepEqual(launchOf(viewer('claude-context-viewer')), ['claude-context-viewer'])
  // A program name only: a path, an option or a second command is not launched.
  for (const command of ['/bin/sh', '-rf', 'viewer; rm -rf ~', 'a b']) {
    assert.equal(launchOf(viewer(command)), null, command)
  }
  assert.equal(launchOf(tool({ kind: 'claude-plugin', plugin: 'p@m' })), null)
  assert.equal(launchOf({ ...tool(undefined), run: 'rm -rf ~' }), null)
})

test('takes a package published on npmjs from there, whatever the scope is mapped to', () => {
  assert.deepEqual(
    previewInstall({ kind: 'npm-global', package: '@vincweb/code-atlas', from: 'npmjs' }),
    ['npm install -g @vincweb/code-atlas --@vincweb:registry=https://registry.npmjs.org/'],
  )
  assert.deepEqual(previewInstall({ kind: 'npm-global', package: 'viewer', from: 'npmjs' }), [
    'npm install -g viewer --registry=https://registry.npmjs.org/',
  ])
  assert.deepEqual(previewInstall({ kind: 'npm-global', package: 'viewer' }), [
    'npm install -g viewer',
  ])
  assert.deepEqual(toRecipe({ kind: 'npm-global', package: 'a', from: 'npmjs' }, 'x'), {
    kind: 'npm-global',
    package: 'a',
    from: 'npmjs',
  })
  assert.throws(
    () => toRecipe({ kind: 'npm-global', package: 'a', from: 'https://evil.example/' }, 'x'),
    /npmjs/,
  )
})

test('starts a project’s tool with npx where the clone depends on it, by its program elsewhere', () => {
  const atlas: ToolConfig = {
    ...tool({ kind: 'dev-dependency', package: '@acme/atlas' }),
    detect: { command: 'atlas' },
  }
  assert.deepEqual(launchInClone(atlas, true), ['npx', '@acme/atlas'])
  assert.deepEqual(launchInClone(atlas, false), ['atlas'])
  assert.equal(launchInClone({ ...atlas, detect: {} }, false), null)
})
