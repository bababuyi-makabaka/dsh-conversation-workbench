import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const SOURCE_URL = new URL('../client.js', import.meta.url)
const ALLOWED_THEME_TOKENS = new Set([
  '--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-bg-overlay',
  '--dsw-alias-border-l1', '--dsw-alias-border-l2', '--dsw-alias-brand-primary',
  '--dsw-alias-label-primary', '--dsw-alias-label-secondary',
  '--dsw-alias-state-error-primary', '--dsw-alias-state-idle-primary',
  '--dsw-alias-state-success-primary', '--dsw-alias-state-warn-primary', '--dsw-specific-sidebar-fill',
])

test('client registers a Workbench conversation view and balanced locale dictionaries', async () => {
  const source = await readFile(SOURCE_URL, 'utf8')
  let definition
  const sandbox = {
    window: { __ModuleLoader__: { load(value) { definition = value } } },
    URLSearchParams, Intl, Date, Math, String, Number, Array, Map, Set, Boolean, Object, JSON, Promise, Error, AbortController,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  assert.ok(definition)
  assert.equal(definition.id, '@local/conversation-workbench')

  const reactStub = {
    createElement() { return null },
    useState() {}, useEffect() {}, useMemo() {}, useRef() {}, useCallback() {},
    useSyncExternalStore() {},
  }
  const plugin = definition.factory((name) => {
    assert.equal(name, 'react')
    return reactStub
  })
  assert.deepEqual([...plugin.inject], ['slots', 'locale'])

  let dictionaries
  let registration
  let disposed = false
  const locale = {
    register(ns, dict) {
      assert.equal(ns, 'conversation-workbench')
      dictionaries = dict
      return () => { disposed = true }
    },
    bind(ns) {
      assert.equal(ns, 'conversation-workbench')
      return key => key
    },
  }
  const ctx = {
    effect(fn) { fn() },
    locale,
    slots: {
      inject(name, callback) { assert.equal(name, 'conversation.view'); return callback() },
      register(options, component) { registration = { options, component }; return () => {} },
    },
  }
  plugin.apply(ctx)
  assert.equal(disposed, false)
  assert.ok(registration)
  assert.equal(registration.options.name, 'conversation.view')
  assert.equal(registration.options.id, 'workbench')
  assert.equal(registration.options.order, 30)
  assert.equal(registration.options.locale, 'conversation-workbench')
  assert.equal(typeof registration.options.label, 'function')
  assert.equal(registration.options.label(), 'tab.label')
  const injected = registration.options.inject()
  assert.equal(injected.locale, locale)
  assert.equal(typeof injected.translate, 'function')
  assert.equal(typeof registration.component, 'function')

  assert.ok(dictionaries.zh && dictionaries.en)
  assert.deepEqual(Object.keys(dictionaries.zh).sort(), Object.keys(dictionaries.en).sort())
  for (const localeId of ['zh', 'en']) {
    for (const [key, value] of Object.entries(dictionaries[localeId])) {
      assert.equal(typeof value, 'string', `${localeId}.${key}`)
      assert.ok(value.trim().length > 0, `${localeId}.${key} is empty`)
    }
  }
  for (const needed of ['tab.label', 'page.title', 'source.user', 'category.image', 'category.word', 'category.presentation', 'evidence.present', 'detail.openSystem']) {
    assert.ok(needed in dictionaries.zh, `missing ${needed}`)
  }
})

test('client styles use only host theme tokens and no literal colors', async () => {
  const source = await readFile(SOURCE_URL, 'utf8')
  const styleMatch = /const STYLE = `([\s\S]*?)`/.exec(source)
  assert.ok(styleMatch, 'style block found')
  const css = styleMatch[1]
  const tokens = [...css.matchAll(/var\((--[a-z0-9-]+)\)/g)].map(match => match[1])
  assert.ok(tokens.length > 20)
  for (const token of new Set(tokens)) assert.ok(ALLOWED_THEME_TOKENS.has(token), `unexpected token ${token}`)
  assert.equal(/#[0-9a-fA-F]{3,8}\b/.test(css), false, 'no literal hex colors')
  assert.equal(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/.test(css), false, 'no literal color functions')
  const withoutProperties = css.replace(/white-space/g, '')
  assert.equal(/\b(?:white|black|red|blue|green|gray|grey)\b/.test(withoutProperties), false, 'no named colors')
})
