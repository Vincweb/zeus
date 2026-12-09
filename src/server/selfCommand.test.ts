import assert from 'node:assert/strict'
import { test } from 'node:test'
import { commandAt, NPX_COMMAND, shortPath } from './selfCommand'

test('names itself by what will still be there tomorrow', () => {
  assert.equal(commandAt('/home/me/Zeus/dist/cli.js'), 'node /home/me/Zeus/dist/cli.js')
  assert.equal(
    commandAt('/home/me/Mes projets/Zeus/dist/cli.js'),
    "node '/home/me/Mes projets/Zeus/dist/cli.js'",
  )
  assert.equal(
    commandAt('/home/me/Zeus/src/server/selfCommand.ts'),
    'pnpm --dir /home/me/Zeus --silent exec tsx src/cli.ts',
  )
  // Installed for good, the file stays where it is: its path is the shortest road back.
  assert.equal(
    commandAt('/usr/local/lib/node_modules/@vincweb/zeus/dist/cli.js'),
    'node /usr/local/lib/node_modules/@vincweb/zeus/dist/cli.js',
  )
})

test('names the package, and its registry, when npx fetched it into a cache', () => {
  const cached = '/home/me/.npm/_npx/0a1b2c3d/node_modules/@vincweb/zeus/dist/cli.js'
  assert.equal(commandAt(cached), NPX_COMMAND)
  assert.match(NPX_COMMAND, /--@vincweb:registry=https:\/\/registry\.npmjs\.org @vincweb\/zeus$/)
})

test('writes a folder under the home folder from ~, for the shell to expand', () => {
  assert.equal(shortPath('/home/me/Projects', '/home/me'), '~/Projects')
  assert.equal(shortPath('/home/me/Mes projets', '/home/me'), "~/'Mes projets'")
  assert.equal(shortPath('/home/me', '/home/me'), '~')
  // Anywhere else, or a sibling whose name only begins like the home folder: the path, quoted.
  assert.equal(shortPath('/srv/Projects', '/home/me'), '/srv/Projects')
  assert.equal(shortPath('/home/media/Projects', '/home/me'), '/home/media/Projects')
  assert.equal(shortPath("/tmp/l'atelier", '/home/me'), "'/tmp/l'\\''atelier'")
  assert.equal(shortPath('/home/me/Projects', ''), '/home/me/Projects')
})
