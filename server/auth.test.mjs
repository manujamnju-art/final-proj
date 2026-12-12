import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { after, test } from 'node:test'
import { createAuthHandler, openAuthDatabase } from './auth.mjs'

const temporaryDirectory = await mkdtemp(join(tmpdir(), 'tourrank-auth-'))
let db
let server
let baseUrl

async function startServer() {
  db = openAuthDatabase(join(temporaryDirectory, 'test.sqlite'))
  server = createServer((request, response) => {
    void createAuthHandler(db)(request, response)
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
}

async function stopServer() {
  if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  if (db) db.close()
}

async function request(path, { method = 'GET', body, cookie, origin = baseUrl } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (cookie) headers.Cookie = cookie
  if (origin) headers.Origin = origin
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return {
    response,
    payload: await response.json(),
    cookie: response.headers.get('set-cookie')?.split(';', 1)[0] || '',
  }
}

after(async () => {
  await stopServer()
  await rm(temporaryDirectory, { recursive: true, force: true })
})

test('registration, persistent sessions, login errors, and logout work with SQLite', async () => {
  await startServer()

  const initialSession = await request('/api/auth/session')
  assert.equal(initialSession.payload.user, null)

  const invalidPassword = await request('/api/auth/register', {
    method: 'POST',
    body: { username: 'WeakPass', password: 'short', confirmPassword: 'short' },
  })
  assert.equal(invalidPassword.response.status, 400)

  const mismatch = await request('/api/auth/register', {
    method: 'POST',
    body: { username: 'Mismatch', password: 'Travel2026!', confirmPassword: 'Travel2026' },
  })
  assert.equal(mismatch.payload.error, 'Passwords do not match.')

  const registered = await request('/api/auth/register', {
    method: 'POST',
    body: { username: 'Trail_User', password: 'Travel2026!', confirmPassword: 'Travel2026!' },
  })
  assert.equal(registered.response.status, 201)
  assert.equal(registered.payload.message, 'Registration successful! You can now log in.')

  const userRecord = db.prepare('SELECT username, password_hash FROM users WHERE username = ?').get('Trail_User')
  assert.equal(userRecord.username, 'Trail_User')
  assert.match(userRecord.password_hash, /^scrypt\$16384\$8\$1\$/)
  assert.notEqual(userRecord.password_hash, 'Travel2026!')

  const duplicate = await request('/api/auth/register', {
    method: 'POST',
    body: { username: 'trail_user', password: 'Travel2026!', confirmPassword: 'Travel2026!' },
  })
  assert.equal(duplicate.response.status, 409)
  assert.equal(duplicate.payload.error, 'This username is already taken. Please choose another.')

  const concurrentRegistrations = await Promise.all([
    request('/api/auth/register', {
      method: 'POST',
      body: { username: 'ConcurrentUser', password: 'Travel2026!', confirmPassword: 'Travel2026!' },
    }),
    request('/api/auth/register', {
      method: 'POST',
      body: { username: 'ConcurrentUser', password: 'Travel2026!', confirmPassword: 'Travel2026!' },
    }),
  ])
  assert.deepEqual(concurrentRegistrations.map(({ response }) => response.status).sort(), [201, 409])

  const csrf = await request('/api/auth/register', {
    method: 'POST',
    origin: 'http://example.invalid',
    body: { username: 'OtherUser', password: 'Travel2026!', confirmPassword: 'Travel2026!' },
  })
  assert.equal(csrf.response.status, 403)

  const wrongPassword = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'Trail_User', password: 'WrongPass2026' },
  })
  assert.equal(wrongPassword.response.status, 401)
  assert.equal(wrongPassword.payload.error, 'Invalid username or password.')

  const wrongUsername = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'UnknownUser', password: 'Travel2026!' },
  })
  assert.equal(wrongUsername.response.status, 401)
  assert.equal(wrongUsername.payload.error, wrongPassword.payload.error)

  const login = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'Trail_User', password: 'Travel2026!' },
  })
  assert.equal(login.response.status, 200)
  assert.match(login.cookie, /^tourrank_session=[a-f0-9]{64}$/)
  assert.equal(login.response.headers.get('set-cookie').includes('HttpOnly'), true)
  assert.deepEqual(Object.keys(login.payload.user).sort(), ['createdAt', 'id', 'username'])

  const authenticatedSession = await request('/api/auth/session', { cookie: login.cookie })
  assert.equal(authenticatedSession.payload.user.username, 'Trail_User')

  const preservedCookie = login.cookie
  await stopServer()
  await startServer()
  const afterRestart = await request('/api/auth/session', { cookie: preservedCookie })
  assert.equal(afterRestart.payload.user.username, 'Trail_User')

  const loggedOut = await request('/api/auth/logout', {
    method: 'POST',
    body: {},
    cookie: preservedCookie,
  })
  assert.equal(loggedOut.response.status, 200)
  const loggedOutSession = await request('/api/auth/session', { cookie: preservedCookie })
  assert.equal(loggedOutSession.payload.user, null)

  const loginAgain = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'Trail_User', password: 'Travel2026!' },
  })
  assert.equal(loginAgain.response.status, 200)
})
