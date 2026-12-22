import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextVersion, withVersion } from './version'

test('nothing asked keeps the version package.json already carries', () => {
  assert.equal(nextVersion('0.4.0', undefined), '0.4.0')
})

test('patch, minor and major raise their own number and reset the ones after it', () => {
  assert.equal(nextVersion('0.4.1', 'patch'), '0.4.2')
  assert.equal(nextVersion('0.4.1', 'minor'), '0.5.0')
  assert.equal(nextVersion('0.4.1', 'major'), '1.0.0')
})

test('an exact version is taken only when it moves forward', () => {
  assert.equal(nextVersion('0.4.1', '0.10.0'), '0.10.0')
  assert.throws(() => nextVersion('0.4.1', '0.4.1'), /does not come after/)
  assert.throws(() => nextVersion('0.4.1', '0.3.9'), /does not come after/)
})

test('anything that is not a plain version is refused, on either side', () => {
  assert.throws(() => nextVersion('0.4.1', 'next'), /neither patch, minor, major/)
  assert.throws(() => nextVersion('0.4.1', 'v0.5.0'), /neither patch, minor, major/)
  assert.throws(() => nextVersion('0.5.0-beta.1', 'patch'), /not a plain x\.y\.z/)
})

test('only the version line of package.json changes', () => {
  const manifest = '{\n  "name": "x",\n  "version": "0.4.0",\n  "engines": { "node": ">=20" }\n}\n'
  assert.equal(
    withVersion(manifest, '0.4.0', '0.5.0'),
    '{\n  "name": "x",\n  "version": "0.5.0",\n  "engines": { "node": ">=20" }\n}\n',
  )
  assert.throws(() => withVersion(manifest, '0.4.1', '0.5.0'), /exactly once/)
})
