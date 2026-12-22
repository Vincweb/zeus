import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { HomeCandidate } from '../../../shared/types'
import type { RecentHome } from '../../recent'
import { entriesOf, mainEntry } from './homeEntries'

const candidate = (name: string, rest: Partial<HomeCandidate> = {}): HomeCandidate => ({
  root: `/home/ada/${name}`,
  label: `~/${name}`,
  name,
  error: null,
  isLaunch: false,
  ...rest,
})

const recent = (name: string, openedAt: string, accounts: string[] = []): RecentHome => ({
  root: `/home/ada/${name}`,
  name,
  accounts,
  openedAt,
})

const names = (entries: ReturnType<typeof entriesOf>) =>
  entries.map((entry) => entry.candidate.name)

test('the launch folder comes first, then the most recently opened, then by name', () => {
  const entries = entriesOf(
    [
      candidate('Zoo'),
      candidate('Archive'),
      candidate('Clients'),
      candidate('Projects', { isLaunch: true }),
      candidate('Sites'),
    ],
    [recent('Clients', '2026-01-02T10:00:00.000Z'), recent('Sites', '2026-01-05T10:00:00.000Z')],
    'en-GB',
  )
  assert.deepEqual(names(entries), ['Projects', 'Sites', 'Clients', 'Archive', 'Zoo'])
  assert.equal(mainEntry(entries)?.candidate.name, 'Projects')
})

test('without a launch folder, the button opens the folder opened last', () => {
  const entries = entriesOf(
    [candidate('Clients'), candidate('Projects')],
    [
      recent('Clients', '2026-01-02T10:00:00.000Z'),
      recent('Projects', '2026-01-05T10:00:00.000Z', ['ada', 'acme']),
    ],
    'en-GB',
  )
  const main = mainEntry(entries)
  assert.equal(main?.candidate.name, 'Projects')
  assert.deepEqual(main?.recent?.accounts, ['ada', 'acme'])
})

test('a folder that is gone keeps its card and is never the one the button opens', () => {
  const gone = candidate('Old', { error: 'This folder no longer exists.' })
  const entries = entriesOf(
    [gone, candidate('Clients')],
    [recent('Old', '2026-01-09T10:00:00.000Z'), recent('Clients', '2026-01-02T10:00:00.000Z')],
    'en-GB',
  )
  assert.deepEqual(names(entries), ['Old', 'Clients'])
  assert.equal(mainEntry(entries)?.candidate.name, 'Clients')

  assert.equal(
    mainEntry(entriesOf([gone], [recent('Old', '2026-01-09T10:00:00.000Z')], 'en-GB')),
    null,
  )
})

test('a folder that is gone leaves as soon as it is forgotten', () => {
  const gone = candidate('Old', { error: 'This folder no longer exists.' })
  assert.deepEqual(entriesOf([gone], [], 'en-GB'), [])
  assert.equal(mainEntry([]), null)
})
