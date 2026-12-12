import { createHash, randomBytes, scrypt as callbackScrypt, timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'

const scrypt = promisify(callbackScrypt)
const SESSION_COOKIE = 'tourrank_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30
const PASSWORD_HASH_BYTES = 64
const PASSWORD_SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }
const DUMMY_SALT = '746f757272616e6b2d617574682d73616c74'
const DUMMY_HASH = Buffer.alloc(PASSWORD_HASH_BYTES)

export function openAuthDatabase(databasePath) {
  const db = new DatabaseSync(databasePath)
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);
  `)
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
  return db
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

function safeEqual(left, right) {
  return left.length === right.length && timingSafeEqual(left, right)
}

async function hashPassword(password) {
  const salt = randomBytes(16)
  const derived = await scrypt(password, salt, PASSWORD_HASH_BYTES, PASSWORD_SCRYPT_OPTIONS)
  return `scrypt$16384$8$1$${salt.toString('hex')}$${derived.toString('hex')}`
}

async function verifyPassword(password, encodedHash) {
  const parts = encodedHash.split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false

  const [, cost, blockSize, parallelism, saltHex, hashHex] = parts
  if (cost !== '16384' || blockSize !== '8' || parallelism !== '1' || !/^[a-f0-9]{32}$/i.test(saltHex) || !/^[a-f0-9]{128}$/i.test(hashHex)) {
    return false
  }

  const expected = Buffer.from(hashHex, 'hex')
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length, PASSWORD_SCRYPT_OPTIONS)
  return safeEqual(actual, expected)
}

function respond(response, status, payload, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    ...headers,
  })
  response.end(JSON.stringify(payload))
}

async function readJson(request) {
  if (!request.headers['content-type']?.toLowerCase().startsWith('application/json')) {
    throw Object.assign(new Error('Content-Type must be application/json.'), { status: 415 })
  }

  let body = ''
  for await (const chunk of request) {
    body += chunk
    if (Buffer.byteLength(body) > 8192) {
      throw Object.assign(new Error('Request body is too large.'), { status: 413 })
    }
  }

  try {
    const parsed = JSON.parse(body)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
    return parsed
  } catch {
    throw Object.assign(new Error('Request body must be valid JSON.'), { status: 400 })
  }
}

function requireSameOrigin(request) {
  const origin = request.headers.origin
  const host = request.headers.host
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

function readCookie(request, name) {
  const cookieHeader = request.headers.cookie || ''
  for (const item of cookieHeader.split(';')) {
    const separator = item.indexOf('=')
    if (separator < 0) continue
    if (item.slice(0, separator).trim() === name) return item.slice(separator + 1).trim()
  }
  return ''
}

function sessionCookie(token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secure}`
}

function clearedSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
}

function publicUser(user) {
  return { id: user.id, username: user.username, createdAt: user.created_at }
}

function getSessionUser(db, request) {
  const token = readCookie(request, SESSION_COOKIE)
  if (!/^[a-f0-9]{64}$/i.test(token)) return null

  const tokenHash = hashToken(token)
  const session = db.prepare(`
    SELECT users.id, users.username, users.created_at, sessions.expires_at
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ?
  `).get(tokenHash)

  if (!session) return null
  if (session.expires_at <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
    return null
  }
  return session
}

function makeSession(db, userId) {
  const token = randomBytes(32).toString('hex')
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(hashToken(token), userId, expiresAt)
  return token
}

function validateUsername(username) {
  return typeof username === 'string'
    && username.trim() === username
    && /^[A-Za-z0-9_-]{3,32}$/.test(username)
}

function validatePassword(password) {
  return typeof password === 'string'
    && password.length >= 8
    && password.length <= 128
    && /[A-Za-z]/.test(password)
    && /\d/.test(password)
}

export function createAuthHandler(db) {
  return async function handleAuthRequest(request, response) {
    const requestUrl = new URL(request.url || '/', 'http://localhost')
    if (!requestUrl.pathname.startsWith('/api/auth/')) return false

    if (request.method === 'GET' && requestUrl.pathname === '/api/auth/session') {
      const user = getSessionUser(db, request)
      respond(response, 200, { user: user ? publicUser(user) : null })
      return true
    }

    const routes = new Set(['/api/auth/register', '/api/auth/login', '/api/auth/logout'])
    if (!routes.has(requestUrl.pathname)) {
      respond(response, 404, { error: 'Authentication endpoint not found.' })
      return true
    }
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      respond(response, 405, { error: 'Method not allowed.' })
      return true
    }
    if (!requireSameOrigin(request)) {
      respond(response, 403, { error: 'Request origin could not be verified.' })
      return true
    }

    try {
      if (requestUrl.pathname === '/api/auth/logout') {
        const token = readCookie(request, SESSION_COOKIE)
        if (/^[a-f0-9]{64}$/i.test(token)) {
          db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
        }
        respond(response, 200, { ok: true }, { 'Set-Cookie': clearedSessionCookie() })
        return true
      }

      const input = await readJson(request)
      const username = typeof input.username === 'string' ? input.username.trim() : ''
      const password = input.password
      if (!username || typeof password !== 'string' || !password) {
        respond(response, 400, { error: 'Please complete all required fields.' })
        return true
      }

      if (requestUrl.pathname === '/api/auth/register') {
        if (typeof input.confirmPassword !== 'string' || !input.confirmPassword) {
          respond(response, 400, { error: 'Please complete all required fields.' })
          return true
        }
        if (!validateUsername(username)) {
          respond(response, 400, { error: 'Username must be 3–32 characters using letters, numbers, underscores, or hyphens.' })
          return true
        }
        if (db.prepare('SELECT id FROM users WHERE username = ?').get(username)) {
          respond(response, 409, { error: 'This username is already taken. Please choose another.' })
          return true
        }
        if (!validatePassword(password)) {
          respond(response, 400, { error: 'Password must be 8–128 characters and include at least one letter and one number.' })
          return true
        }
        if (input.confirmPassword !== password) {
          respond(response, 400, { error: 'Passwords do not match.' })
          return true
        }

        const passwordHash = await hashPassword(password)
        try {
          db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, passwordHash)
        } catch (error) {
          if (error?.errcode === 2067 || error?.code === 'ERR_SQLITE_CONSTRAINT_UNIQUE' || error?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            respond(response, 409, { error: 'This username is already taken. Please choose another.' })
            return true
          }
          throw error
        }
        respond(response, 201, { message: 'Registration successful! You can now log in.' })
        return true
      }

      const user = db.prepare('SELECT id, username, password_hash, created_at FROM users WHERE username = ?').get(username)
      const passwordMatches = user
        ? await verifyPassword(password, user.password_hash)
        : safeEqual(
          await scrypt(password, Buffer.from(DUMMY_SALT, 'hex'), DUMMY_HASH.length, PASSWORD_SCRYPT_OPTIONS),
          DUMMY_HASH,
        )
      if (!user || !passwordMatches) {
        respond(response, 401, { error: 'Invalid username or password.' })
        return true
      }

      const token = makeSession(db, user.id)
      respond(response, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token) })
      return true
    } catch (error) {
      if (Number.isInteger(error?.status)) {
        respond(response, error.status, { error: error.message })
        return true
      }
      console.error('[TOURRANK auth] Request failed:', error)
      respond(response, 500, { error: 'Authentication is temporarily unavailable.' })
      return true
    }
  }
}
