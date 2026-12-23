import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { RepoStatus } from '../shared/types'
import { answers, matchRepos, shortcutOf, type Keystroke } from './palette'

const repo = (id: string, description = ''): RepoStatus => {
  const [owner = '', name = ''] = id.split('/')
  return {
    id,
    remote: { owner, name, description, language: 'TypeScript' },
    local: { relativePath: `${owner}/${name}` },
    workspace: owner,
  } as RepoStatus
}

const FLEET = [
  repo('acme/mobile-app', 'The iOS and Android app'),
  repo('acme/storefront', 'The shop: catalogue, cart and checkout pages'),
  repo('ada/app-store-notes', 'Notes on shipping to the store'),
  repo('acme/docs', 'The public documentation site, with its store of examples'),
  repo('ada/store'),
]

const names = (repos: RepoStatus[]) => repos.map((one) => one.id)

test('offers the head of the list while nothing is typed', () => {
  assert.deepEqual(names(matchRepos(FLEET, '  ', 2)), ['acme/mobile-app', 'acme/storefront'])
})

test('puts the exact name first, then names that start with it, hold it, and the rest', () => {
  assert.deepEqual(names(matchRepos(FLEET, 'Store')), [
    'ada/store',
    'acme/storefront',
    'ada/app-store-notes',
    'acme/docs',
  ])
})

test('keeps the order of the list between two equal answers, and wants every word', () => {
  assert.deepEqual(names(matchRepos(FLEET, 'acme')), [
    'acme/mobile-app',
    'acme/storefront',
    'acme/docs',
  ])
  assert.deepEqual(names(matchRepos(FLEET, 'acme shop')), ['acme/storefront'])
  assert.deepEqual(matchRepos(FLEET, 'nowhere'), [])
})

test('answers a command on any of its words, whatever the case', () => {
  assert.equal(answers('Refresh the fleet', 'FLEET ref'), true)
  assert.equal(answers('Refresh the fleet', 'fleet tools'), false)
  assert.equal(answers('Refresh the fleet', ''), true)
})

const stroke = (key: string, extra: Partial<Keystroke> = {}): Keystroke => ({
  key,
  meta: false,
  ctrl: false,
  alt: false,
  shift: false,
  repeat: false,
  composing: false,
  target: 'page',
  modal: false,
  mac: true,
  ...extra,
})

test('reads a single key as a shortcut on the page', () => {
  assert.equal(shortcutOf(stroke('j')), 'next')
  assert.equal(shortcutOf(stroke('k')), 'previous')
  assert.equal(shortcutOf(stroke('u')), 'update')
  assert.equal(shortcutOf(stroke('t')), 'terminal')
  assert.equal(shortcutOf(stroke('r')), 'refresh')
  assert.equal(shortcutOf(stroke('Enter')), 'open')
  assert.equal(shortcutOf(stroke('Escape')), 'close')
  assert.equal(shortcutOf(stroke('x')), null)
})

test('takes / and ? with Shift, as more than one keyboard types them, and no letter', () => {
  assert.equal(shortcutOf(stroke('/', { shift: true })), 'search')
  assert.equal(shortcutOf(stroke('?', { shift: true })), 'help')
  assert.equal(shortcutOf(stroke('R', { shift: true })), null)
})

test('leaves a field its text, a button its Enter, a window its keys', () => {
  assert.equal(shortcutOf(stroke('j', { target: 'field' })), null)
  assert.equal(shortcutOf(stroke('Escape', { target: 'field' })), null)
  assert.equal(shortcutOf(stroke('Enter', { target: 'control' })), null)
  assert.equal(shortcutOf(stroke('t', { target: 'control' })), 'terminal')
  assert.equal(shortcutOf(stroke('j', { modal: true })), null)
  assert.equal(shortcutOf(stroke('k', { meta: true, modal: true })), null)
})

test('counts no key held down, typed through an input method, or with a modifier', () => {
  assert.equal(shortcutOf(stroke('j', { repeat: true })), null)
  assert.equal(shortcutOf(stroke('j', { composing: true })), null)
  assert.equal(shortcutOf(stroke('r', { meta: true })), null)
  assert.equal(shortcutOf(stroke('r', { ctrl: true, mac: false })), null)
  assert.equal(shortcutOf(stroke('t', { alt: true })), null)
})

test('opens the palette on ⌘K on a Mac and Ctrl+K elsewhere, from a field too', () => {
  assert.equal(shortcutOf(stroke('k', { meta: true, target: 'field' })), 'palette')
  assert.equal(shortcutOf(stroke('K', { ctrl: true, mac: false })), 'palette')
  // Ctrl+K on a Mac cuts the end of the line in a field: it stays the field's.
  assert.equal(shortcutOf(stroke('k', { ctrl: true, target: 'field' })), null)
  assert.equal(shortcutOf(stroke('k', { meta: true, mac: false })), null)
})
