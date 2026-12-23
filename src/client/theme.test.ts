import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { storedFor, THEME_KEY, themeOf, THEMES } from './theme'

const here = import.meta.dirname

test('a stored theme is one of the two forced ones, anything else follows the system', () => {
  assert.equal(themeOf('dark'), 'dark')
  assert.equal(themeOf('light'), 'light')
  for (const other of [null, undefined, '', 'system', 'Dark', 'sepia', 1]) {
    assert.equal(themeOf(other), 'system')
  }
})

test('what is kept for a theme reads back as that theme, and the system keeps nothing', () => {
  assert.equal(storedFor('system'), null)
  for (const theme of THEMES) assert.equal(themeOf(storedFor(theme)), theme)
})

test('the page sets a forced theme before its first paint, from the same key', () => {
  const page = fs.readFileSync(path.join(here, 'index.html'), 'utf8')
  const head = page.slice(0, page.indexOf('</head>'))
  assert.match(head, /<script>[^<]*<\/script>/, 'an inline script in the head')
  assert.ok(head.includes(`'${THEME_KEY}'`), `it reads ${THEME_KEY}`)
  assert.ok(head.includes('dataset.theme'), 'it sets data-theme')
})

/** The declarations of the first rule whose selector is `selector`, in order. */
const declarationsOf = (css: string, selector: string) => {
  const start = css.indexOf(`${selector} {`)
  assert.notEqual(start, -1, `no rule for ${selector}`)
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
  return body
    .split(';')
    .map((line) => line.trim())
    .filter(Boolean)
}

test('dark is the same whether the system asks for it or the page does', () => {
  const css = fs.readFileSync(path.join(here, 'styles.css'), 'utf8')
  const asked = declarationsOf(css, ":root:not([data-theme='light'])")
  const forced = declarationsOf(css, ":root[data-theme='dark']")
  assert.ok(asked.length > 10, 'the dark tokens are there')
  assert.ok(forced.includes('color-scheme: dark'), 'fields and scrollbars go dark with it')
  assert.deepEqual(
    forced.filter((declaration) => !declaration.startsWith('color-scheme')),
    asked,
  )
})
