import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { createApi } from './api.ts'
import { hashPassword } from './password.ts'

const PASSWORD = 'correct horse battery'
const passwordHash = await hashPassword(PASSWORD)
const validPage = {
  slug: 'Projekte/',
  title: 'Projekte',
  components: [{ id: 'a', type: 'hero', props: { heading: 'Projekte', subheading: '', extra: 'x' } }],
}

type Answer = {
  id: string
  slug: string
  title: string
  components: { props: object }[]
  loggedIn: boolean
  errors: object
}

async function start(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'portfolio-'))
  const dataFile = join(dir, 'data', 'pages.json')
  const state: { hash: string | undefined } = { hash: passwordHash }
  const api = createApi({ dataFile, getPasswordHash: () => state.hash, secureCookies: true })
  const server = createServer((req, res) => void api(req, res, () => res.writeHead(418).end()))
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  t.after(() => {
    server.close()
    server.closeAllConnections()
    rmSync(dir, { recursive: true })
  })
  const { port } = server.address() as AddressInfo

  const call = async (method: string, path: string, body?: unknown, cookie = '') => {
    const response = await fetch(`http://127.0.0.1:${port}/api${path}`, {
      method,
      headers: { cookie, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const answer = (await response.json()) as Answer
    return { status: response.status, body: answer, cookie: response.headers.get('set-cookie') ?? '' }
  }
  const getPages = async () => (await call('GET', '/pages')).body as unknown as Answer[]
  const login = async () => (await call('POST', '/login', { password: PASSWORD })).cookie.split(';')[0]
  return { call, getPages, login, state, dataFile }
}

test('visitors can read pages but not change them', async (t) => {
  const { call, getPages } = await start(t)
  assert.equal((await getPages())[0].title, 'Startseite')
  for (const cookie of ['', 'admin_session=guess']) {
    assert.equal((await call('POST', '/pages', validPage, cookie)).status, 401)
    assert.equal((await call('PUT', '/pages/startseite', validPage, cookie)).status, 401)
    assert.equal((await call('DELETE', '/pages/startseite', undefined, cookie)).status, 401)
  }
  assert.equal((await getPages()).length, 1)
})

test('login needs the right password and sets a protected cookie', async (t) => {
  const { call } = await start(t)
  for (const password of ['wrong', '', null, 1]) {
    const result = await call('POST', '/login', { password })
    assert.equal(result.status, 401)
    assert.equal(result.cookie, '')
  }
  assert.match((await call('POST', '/login', { password: PASSWORD })).cookie, /HttpOnly; SameSite=Strict; .*Secure/)
})

test('login is impossible while no password is set', async (t) => {
  const { call, state } = await start(t)
  state.hash = undefined
  assert.equal((await call('POST', '/login', { password: '' })).status, 503)
})

test('parallel guesses are limited', async (t) => {
  const { call } = await start(t)
  const results = await Promise.all(Array.from({ length: 14 }, () => call('POST', '/login', { password: 'wrong' })))
  assert.equal(results.filter((result) => result.status === 401).length, 10)
  assert.equal((await call('POST', '/login', { password: PASSWORD })).status, 429)
})

test('logging out and changing the password end the session', async (t) => {
  const { call, login, state } = await start(t)
  const first = await login()
  assert.equal((await call('GET', '/session', undefined, first)).body.loggedIn, true)
  await call('POST', '/logout', undefined, first)
  assert.equal((await call('POST', '/pages', validPage, first)).status, 401)

  const second = await login()
  state.hash = await hashPassword('another password')
  assert.equal((await call('POST', '/pages', validPage, second)).status, 401)
})

test('the admin can add, edit and delete pages', async (t) => {
  const { call, getPages, login } = await start(t)
  const cookie = await login()
  const created = await call('POST', '/pages', validPage, cookie)
  assert.equal(created.status, 200)
  assert.equal(created.body.slug, '/projekte')
  assert.deepEqual(created.body.components[0].props, { heading: 'Projekte', subheading: '' })

  const path = `/pages/${created.body.id}`
  assert.equal((await call('PUT', path, { ...validPage, title: 'Neu' }, cookie)).body.title, 'Neu')
  assert.equal((await getPages())[1].title, 'Neu')
  assert.equal((await call('DELETE', path, undefined, cookie)).status, 200)
  assert.equal((await call('DELETE', path, undefined, cookie)).status, 404)
  assert.equal((await getPages()).length, 1)
})

test('the start page can be edited, but not deleted or moved', async (t) => {
  const { call, getPages, login } = await start(t)
  const cookie = await login()
  const path = '/pages/startseite'
  assert.equal((await call('DELETE', path, undefined, cookie)).status, 403)
  const moved = await call('PUT', path, validPage, cookie)
  assert.equal(moved.status, 400)
  assert.deepEqual(Object.keys(moved.body.errors), ['slug'])
  assert.equal((await call('PUT', path, { ...validPage, slug: '/', title: 'Neu' }, cookie)).status, 200)
  const [page] = await getPages()
  assert.equal(page.slug, '/')
  assert.equal(page.title, 'Neu')
})

test('invalid pages are rejected', async (t) => {
  const { call, login } = await start(t)
  const cookie = await login()
  const errorsFor = async (changes: object) =>
    Object.keys((await call('POST', '/pages', { ...validPage, ...changes }, cookie)).body.errors)

  assert.deepEqual(await errorsFor({ title: ' ' }), ['title'])
  for (const slug of ['', '/', '/admin', '/api/x', '/a b', '/über', '/a//b']) {
    assert.deepEqual(await errorsFor({ slug }), ['slug'], slug)
  }
  assert.deepEqual(await errorsFor({ components: [{ id: 'a', type: 'hero', props: {} }] }), ['a.heading'])
  assert.deepEqual(await errorsFor({ components: [{ id: 'a', type: 'toString', props: {} }] }), ['components'])
  assert.equal((await call('POST', '/pages', null, cookie)).status, 400)
})

test('damaged content is reported and not overwritten', async (t) => {
  const { call, login, dataFile } = await start(t)
  const cookie = await login()
  await call('POST', '/pages', validPage, cookie)
  writeFileSync(dataFile, '{broken')
  t.mock.method(console, 'error', () => {})
  assert.equal((await call('GET', '/pages')).status, 500)
  assert.equal((await call('POST', '/pages', validPage, cookie)).status, 500)
})
