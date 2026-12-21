import assert from 'node:assert/strict'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { test } from 'node:test'
import { declaresZeus, readClaudeLink } from './claudeConfig'

test('recognises a .mcp.json that declares the Zeus server', () => {
  const declares = (command: string, args: string[]) =>
    declaresZeus({ mcpServers: { anything: { command, args } } })
  assert.ok(declares('npx', ['-y', '@vincweb/zeus', 'mcp']))
  assert.ok(
    declares('npx', [
      '-y',
      '--@vincweb:registry=https://registry.npmjs.org',
      '@vincweb/zeus',
      'mcp',
    ]),
  )
  assert.ok(declares('node', ['Zeus/dist/cli.js', 'mcp']))
  assert.ok(!declares('npx', ['-y', '@vincweb/code-atlas', 'mcp']))
  assert.ok(!declares('node', ['Zeus/dist/cli.js', 'status']))
  assert.ok(!declaresZeus({}))
  assert.ok(!declaresZeus(undefined))
})

test('finds the Zeus server in the root, in ~/.claude.json, and names a .mcp.json left above', () => {
  const zeus = { mcpServers: { zeus: { command: 'npx', args: ['-y', '@vincweb/zeus', 'mcp'] } } }
  const above = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'zeus-link-')))
  const root = path.join(above, 'Documents')
  fs.mkdirSync(root)

  assert.deepEqual(readClaudeLink(root, {}), { connected: false, scope: null, declaredAbove: null })
  assert.equal(readClaudeLink(root, zeus).scope, 'user')
  assert.equal(readClaudeLink(root, { projects: { [root]: zeus } }).scope, 'local')
  assert.equal(readClaudeLink(root, { projects: { [above]: zeus } }).scope, null)

  // `claude mcp add -s project` typed one folder too high: not connected, but said.
  fs.writeFileSync(path.join(above, '.mcp.json'), JSON.stringify(zeus))
  const misplaced = readClaudeLink(root, {})
  assert.equal(misplaced.connected, false)
  assert.ok(misplaced.declaredAbove?.endsWith(path.basename(above)))

  fs.writeFileSync(path.join(root, '.mcp.json'), JSON.stringify(zeus))
  assert.deepEqual(readClaudeLink(root, {}), {
    connected: true,
    scope: 'project',
    declaredAbove: null,
  })
})
