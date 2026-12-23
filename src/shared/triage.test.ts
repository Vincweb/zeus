import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withDetails } from './details'
import type { LocalRepo, RemoteRepo, RepoDetail, RepoStatus } from './repoTypes'
import { attentionCounts, concernOf, needsAttention, triage, triageOf } from './triage'

const remote = (name: string, extra: Partial<RemoteRepo> = {}): RemoteRepo => ({
  fullName: `acme/${name}`,
  owner: 'acme',
  name,
  description: '',
  url: `https://github.com/acme/${name}`,
  sshUrl: `git@github.com:acme/${name}.git`,
  isPrivate: false,
  isArchived: false,
  isFork: false,
  language: null,
  pushedAt: null,
  defaultBranch: 'main',
  headOid: 'abc',
  headCommittedAt: null,
  ci: 'success',
  openPullRequests: 0,
  openIssues: 0,
  detailed: true,
  ...extra,
})

const clone = (name: string, extra: Partial<LocalRepo> = {}): LocalRepo => ({
  path: `/fleet/acme/${name}`,
  relativePath: `acme/${name}`,
  remoteUrl: `git@github.com:acme/${name}.git`,
  githubId: `acme/${name}`,
  branch: 'main',
  upstream: 'origin/main',
  ahead: 0,
  behind: 0,
  dirtyFiles: 0,
  modifiedFiles: 0,
  headOid: 'abc',
  lastCommitAt: null,
  hasClaudeMd: false,
  hasCi: false,
  ...extra,
})

const repo = (name: string, extra: Partial<RepoStatus> = {}): RepoStatus => ({
  id: `acme/${name}`,
  remote: remote(name),
  local: clone(name),
  sync: 'up-to-date',
  remoteHasNew: false,
  workspace: 'acme',
  group: 'acme',
  atlas: null,
  auditable: false,
  claudeMemory: null,
  ...extra,
})

const uncloned = (name: string, extra: Partial<RemoteRepo> = {}) =>
  repo(name, { local: null, sync: 'not-cloned', group: null, remote: remote(name, extra) })

const names = (repos: RepoStatus[]) => repos.map((one) => one.remote.name)

test('a clone is to handle when it is behind, diverged, dirty, unpushed or red in CI', () => {
  assert.equal(triageOf(repo('fine')), 'current')
  assert.equal(triageOf(repo('late', { sync: 'behind' })), 'attention')
  assert.equal(triageOf(repo('split', { sync: 'diverged' })), 'attention')
  assert.equal(triageOf(repo('dirty', { local: clone('dirty', { dirtyFiles: 2 }) })), 'attention')
  assert.equal(
    triageOf(repo('ahead', { sync: 'ahead', local: clone('ahead', { ahead: 1 }) })),
    'attention',
  )
  assert.equal(triageOf(repo('red', { remote: remote('red', { ci: 'failure' }) })), 'attention')
})

test('a clone whose branch follows nothing has nothing to handle by itself', () => {
  assert.equal(triageOf(repo('alone', { sync: 'no-upstream' })), 'current')
})

test('a repository that is not cloned is never to handle, even with a failing CI', () => {
  const red = uncloned('red', { ci: 'failure' })
  // An agent asking what needs attention still hears of it; the table has nothing to do here.
  assert.equal(needsAttention(red), true)
  assert.equal(triageOf(red), 'uncloned')
})

test('the piles come in order, without the empty ones', () => {
  const fleet = [uncloned('zeta'), repo('fine'), repo('late', { sync: 'behind' })]
  assert.deepEqual(
    triage(fleet).map(({ group, repos }) => [group, names(repos)]),
    [
      ['attention', ['late']],
      ['current', ['fine']],
      ['uncloned', ['zeta']],
    ],
  )
  assert.deepEqual(
    triage([repo('fine')]).map(({ group }) => group),
    ['current'],
  )
  assert.deepEqual(triage([]), [])
})

test('what one click settles comes first among what is to handle', () => {
  const fleet = [
    repo('red', { remote: remote('red', { ci: 'failure' }) }),
    repo('ahead', { sync: 'ahead', local: clone('ahead', { ahead: 2 }) }),
    repo('dirty', { local: clone('dirty', { dirtyFiles: 1 }) }),
    repo('split', { sync: 'diverged' }),
    repo('late-b', { sync: 'behind' }),
    repo('late-a', { sync: 'behind', local: clone('late-a', { dirtyFiles: 3 }) }),
  ]
  const [first] = triage(fleet)
  // Two clones to update keep the order they came in.
  assert.deepEqual(names(first?.repos ?? []), [
    'late-b',
    'late-a',
    'split',
    'dirty',
    'ahead',
    'red',
  ])
})

test('no repository changes pile when the detail of a large account arrives', () => {
  // A large account is listed first: what is not cloned has no CI yet, only a blank.
  const blank: Partial<RemoteRepo> = { detailed: false, ci: 'none', defaultBranch: null }
  const listed = [
    repo('late', { sync: 'behind' }),
    repo('fine'),
    uncloned('one', blank),
    uncloned('two', blank),
  ]
  const answers: Record<string, RepoDetail> = {
    'acme/one': {
      defaultBranch: 'main',
      headOid: 'def',
      headCommittedAt: null,
      ci: 'failure',
      openPullRequests: 3,
      openIssues: 0,
    },
    'acme/two': {
      defaultBranch: 'main',
      headOid: 'def',
      headCommittedAt: null,
      ci: 'success',
      openPullRequests: 0,
      openIssues: 0,
    },
  }
  const detailed = withDetails(listed, answers)
  assert.equal(detailed[2]?.remote.ci, 'failure')
  const piles = (repos: RepoStatus[]) => repos.map((one) => [one.id, triageOf(one)])
  assert.deepEqual(piles(detailed), piles(listed))
  assert.deepEqual(attentionCounts(detailed), attentionCounts(listed))
})

test('the figures are about clones only', () => {
  const fleet = [
    repo('late', { sync: 'behind', local: clone('late', { dirtyFiles: 1 }) }),
    repo('red', { remote: remote('red', { ci: 'failure' }) }),
    repo('fine'),
    uncloned('far', { ci: 'failure' }),
  ]
  assert.deepEqual(attentionCounts(fleet), { clones: 3, attention: 2 })
})

test('names the first thing to handle about a repository, the most pressing first', () => {
  const late = repo('late', { sync: 'behind', local: clone('late', { dirtyFiles: 2, ahead: 1 }) })
  assert.equal(concernOf(late), 'update')
  assert.equal(concernOf(repo('split', { sync: 'diverged' })), 'diverged')
  const busy = repo('busy', { local: clone('busy', { dirtyFiles: 2, ahead: 1 }) })
  assert.equal(concernOf(busy), 'dirty')
  assert.equal(
    concernOf(repo('ahead', { sync: 'ahead', local: clone('ahead', { ahead: 1 }) })),
    'ahead',
  )
  assert.equal(concernOf(repo('red', { remote: remote('red', { ci: 'failure' }) })), 'ci')
  assert.equal(concernOf(repo('fine')), null)
})

test('has nothing to update about a repository that is not cloned, whatever GitHub holds', () => {
  const away = repo('away', { local: null, sync: 'not-cloned', remoteHasNew: true })
  assert.equal(concernOf(away), null)
})
