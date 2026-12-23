import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atlasProjectUrl, fleetPath, sectionOf } from './routes'

test('links a clone to its page in a running code-atlas', () => {
  assert.equal(
    atlasProjectUrl('http://127.0.0.1:4800', '/Users/me/dev/acme/web'),
    'http://127.0.0.1:4800/project?root=/Users/me/dev/acme/web',
  )
})

test('keeps only the origin of what code-atlas announced', () => {
  assert.equal(
    atlasProjectUrl('http://localhost:4810/project?root=/Users/me/dev', '/Users/me/dev/acme/api'),
    'http://localhost:4810/project?root=/Users/me/dev/acme/api',
  )
})

test('escapes what would end the query in a folder name', () => {
  const url = atlasProjectUrl('http://127.0.0.1:4800/', '/Users/me/my dev/a&b#c')
  assert.equal(url, 'http://127.0.0.1:4800/project?root=/Users/me/my%20dev/a%26b%23c')
  assert.equal(new URL(url ?? '').searchParams.get('root'), '/Users/me/my dev/a&b#c')
})

test('gives nothing for an announce that is not an address', () => {
  assert.equal(atlasProjectUrl('127.0.0.1:4800', '/Users/me/dev/acme/web'), null)
})

test('names a fleet by its root, and the account only when there is one', () => {
  assert.equal(fleetPath('/Users/me/my dev'), '/fleet?root=/Users/me/my%20dev')
  assert.equal(fleetPath('/Users/me/dev', 'acme'), '/fleet?root=/Users/me/dev&workspace=acme')
})

test('names a section of the fleet only when it is not the repositories', () => {
  assert.equal(fleetPath('/Users/me/dev', null, { section: 'repos' }), '/fleet?root=/Users/me/dev')
  assert.equal(
    fleetPath('/Users/me/dev', 'acme', { section: 'tools' }),
    '/fleet?root=/Users/me/dev&workspace=acme&show=tools',
  )
})

test('reads the section back, and falls on the repositories for an unknown one', () => {
  assert.equal(sectionOf('folders'), 'folders')
  assert.equal(sectionOf(null), 'repos')
  assert.equal(sectionOf('settings'), 'repos')
})

test('names the repository whose detail is open, slash left readable', () => {
  const path = fleetPath('/Users/me/dev', 'acme', { repo: 'acme/web app' })
  assert.equal(path, '/fleet?root=/Users/me/dev&workspace=acme&repo=acme/web%20app')
  assert.equal(new URL(path, 'http://localhost').searchParams.get('repo'), 'acme/web app')
})
