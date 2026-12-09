import assert from 'node:assert/strict'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { test } from 'node:test'
import type { RepoStatus, ToolConfig } from '../shared/types'
import { atlasCommand, auditRepo, isAuditable, readAtlas, readAtlasScore } from './atlas'

/** A clone with a `.code-atlas/baseline.json` holding `content`. */
const clone = (content?: string) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zeus-atlas-'))
  if (content !== undefined) {
    fs.mkdirSync(path.join(dir, '.code-atlas'))
    fs.writeFileSync(path.join(dir, '.code-atlas', 'baseline.json'), content)
  }
  return dir
}

test('reads the score code-atlas recorded, with its date and its families', () => {
  const baseline = {
    commit: 'abc',
    savedAt: '2026-10-04T02:29:54.400Z',
    scores: {
      overall: 98.6,
      families: [
        { family: 'architecture', score: 100, rules: 4 },
        { family: 'clean-code', score: 97 },
        { family: 42, score: 'x' },
      ],
    },
    violations: {},
  }
  assert.deepEqual(readAtlasScore(clone(JSON.stringify(baseline))), {
    overall: 99,
    savedAt: '2026-10-04T02:29:54.400Z',
    families: [
      { family: 'architecture', score: 100 },
      { family: 'clean-code', score: 97 },
    ],
  })
})

test('gives no score for a file that is missing, broken, too large or of another shape', () => {
  assert.equal(readAtlasScore(clone()), null)
  assert.equal(readAtlasScore(clone('{ pas du json')), null)
  assert.equal(readAtlasScore(clone(JSON.stringify({ scores: { overall: '99' } }))), null)
  assert.equal(readAtlasScore(clone(JSON.stringify({ scores: { overall: 140 } }))), null)
  assert.equal(
    readAtlasScore(clone(JSON.stringify({ scores: { overall: 80 }, pad: 'x'.repeat(300_000) }))),
    null,
  )
})

test('finds code-atlas in a clone by its config, its state or the dependency, with no score yet', () => {
  const configured = clone()
  fs.writeFileSync(path.join(configured, 'code-atlas.json'), '{}')
  assert.deepEqual(readAtlas(configured), { score: null })
  const depends = clone()
  fs.writeFileSync(
    path.join(depends, 'package.json'),
    JSON.stringify({ devDependencies: { '@vincweb/code-atlas': '^1.0.0' } }),
  )
  assert.deepEqual(readAtlas(depends), { score: null })
  assert.equal(readAtlas(clone()), null)
  assert.equal(readAtlas(clone(JSON.stringify({ scores: { overall: 80 } })))?.score?.overall, 80)
})

test('offers a first audit only in an npm project with no score recorded', () => {
  const project = clone()
  assert.equal(isAuditable(project, null), false)
  fs.writeFileSync(path.join(project, 'package.json'), '{}')
  assert.equal(isAuditable(project, null), true)
  assert.equal(isAuditable(project, { score: null }), true)
  assert.equal(isAuditable(project, { score: { overall: 90, savedAt: null, families: [] } }), false)
})

/** A code-atlas of the test's own: a program on the PATH that writes a baseline where it runs. */
const fakeAtlas = () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'zeus-atlas-bin-'))
  const program = path.join(bin, 'fake-atlas')
  fs.writeFileSync(
    program,
    '#!/bin/sh\necho "$@" > args.txt\nmkdir -p .code-atlas\necho \'{"savedAt":"2026-12-09T00:00:00Z","scores":{"overall":87}}\' > .code-atlas/baseline.json\n',
  )
  fs.chmodSync(program, 0o755)
  const tool: ToolConfig = {
    id: 'code-atlas',
    name: 'code-atlas',
    description: '',
    scope: 'machine',
    install: { kind: 'npm-global', package: '@example/fake-atlas' },
    detect: { command: 'fake-atlas' },
  }
  return { bin, tool }
}

test('runs code-atlas for a first baseline, and never where a score is recorded', async () => {
  const { bin, tool } = fakeAtlas()
  const saved = process.env.PATH
  process.env.PATH = `${bin}${path.delimiter}${saved ?? ''}`
  try {
    const project = clone()
    fs.writeFileSync(path.join(project, 'package.json'), '{}')
    assert.deepEqual(atlasCommand(tool, project), ['fake-atlas'])
    const repo = { id: 'acme/api', local: { path: project } } as RepoStatus

    const done = await auditRepo(repo, tool)
    assert.equal(done.ok, true)
    assert.match(done.message, /score 87\/100/)
    assert.equal(
      fs.readFileSync(path.join(project, 'args.txt'), 'utf8').trim(),
      '--update-baseline --skip-commands',
    )
    const again = await auditRepo(repo, tool)
    assert.equal(again.ok, false)
  } finally {
    process.env.PATH = saved
  }
})

test('falls back on npx when code-atlas is nowhere on the machine', () => {
  const project = clone()
  const { tool } = fakeAtlas()
  assert.deepEqual(atlasCommand(tool, project), ['npx', '--yes', '@example/fake-atlas'])
})
