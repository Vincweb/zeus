import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isNewer } from './semver'

test('says a release is newer only when it comes later, not when it merely differs', () => {
  assert.ok(isNewer('1.5.0', '1.4.0'))
  assert.ok(isNewer('1.10.0', '1.9.3'))
  assert.ok(isNewer('2.0.0', '1.99.99'))
  assert.ok(isNewer('v0.9.1', '0.9.0'))
  assert.ok(!isNewer('1.4.0', '1.4.0'))
  assert.ok(!isNewer('1.3.9', '1.4.0'))
  // A pre-release leads to its release, and pre-releases follow each other.
  assert.ok(isNewer('1.4.0', '1.4.0-beta.2'))
  assert.ok(!isNewer('1.4.0-beta.2', '1.4.0'))
  assert.ok(isNewer('1.4.0-beta.10', '1.4.0-beta.2'))
  // What is not a version tells nothing.
  assert.ok(!isNewer('latest', '1.4.0'))
  assert.ok(!isNewer('1.5.0', 'installed'))
})
