import assert from 'node:assert/strict'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { test } from 'node:test'
import { memoryOf, parseMemoryReport, supportsMemory } from './claudeMemory'

test('reads the problems of each project, by its directory', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zeus-memory-'))
  const report = [
    {
      slug: '-tmp-agenda',
      cwd: dir,
      label: 'agenda',
      memoryFiles: 12,
      issues: { 'broken-link': 2, orphan: 1, bogus: 'x' },
      total: 3,
    },
    { slug: '-gone', cwd: null, label: 'gone', memoryFiles: 3, issues: { orphan: 1 }, total: 1 },
    { slug: '-zero', cwd: '/nowhere', label: 'zero', memoryFiles: 3, issues: {}, total: 0 },
    'not an entry',
  ]
  const byPath = parseMemoryReport(JSON.stringify(report))
  assert.ok(byPath)
  assert.equal(byPath.size, 1)
  const reading = { read: true as const, byPath }
  assert.deepEqual(memoryOf(reading, dir), {
    issues: 3,
    files: 12,
    kinds: { 'broken-link': 2, orphan: 1 },
  })
  assert.equal(memoryOf(reading, path.join(dir, 'elsewhere')), null)
})

test('gives nothing for output of another shape', () => {
  assert.equal(parseMemoryReport('Every memory folder adds up.'), null)
  assert.equal(parseMemoryReport('{"issues": []}'), null)
  assert.deepEqual(parseMemoryReport('[]')?.size, 0)
})

test('says nothing of a clone when the memory was not read', () => {
  assert.equal(memoryOf({ read: false, warning: null }, '/tmp'), null)
})

test('asks for memory only from a claude-context-viewer that knows the command', () => {
  assert.equal(supportsMemory('0.5.0'), true)
  assert.equal(supportsMemory('0.12.1\n'), true)
  assert.equal(supportsMemory('0.4.0'), false)
  assert.equal(supportsMemory(''), false)
})
