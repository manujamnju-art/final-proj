import { createServer } from 'node:http'
import { mkdir } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer as createViteServer } from 'vite'
import { createAuthHandler, openAuthDatabase } from './auth.mjs'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const databasePath = resolve(process.env.TOURRANK_DATABASE_PATH || resolve(projectRoot, 'data', 'tourrank.sqlite'))
await mkdir(dirname(databasePath), { recursive: true })
const databaseRelativePath = relative(projectRoot, databasePath)
const protectedDatabasePaths = new Set()
const protectedDatabaseFiles = new Set(
  [databasePath, `${databasePath}-shm`, `${databasePath}-wal`]
    .map((filePath) => resolve(filePath).toLowerCase()),
)
if (!isAbsolute(databaseRelativePath) && databaseRelativePath !== '..' && !databaseRelativePath.startsWith(`..${sep}`)) {
  const publicPath = `/${databaseRelativePath.split(sep).join('/')}`
  protectedDatabasePaths.add(publicPath)
  protectedDatabasePaths.add(`${publicPath}-shm`)
  protectedDatabasePaths.add(`${publicPath}-wal`)
}

const db = openAuthDatabase(databasePath)
const authHandler = createAuthHandler(db)
let vite

const server = createServer((request, response) => {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname
  if (pathname.startsWith('/api/auth/')) {
    void authHandler(request, response).catch((error) => {
      console.error('[TOURRANK auth] Unexpected request failure:', error)
      if (!response.headersSent) {
        response.writeHead(500, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
        })
        response.end(JSON.stringify({ error: 'Authentication is temporarily unavailable.' }))
      }
    })
    return
  }
  let decodedPath
  try {
    decodedPath = decodeURIComponent(pathname)
  } catch {
    response.writeHead(400, { 'Cache-Control': 'no-store' })
    response.end('Bad request')
    return
  }
  const normalizedPath = decodedPath.replace(/\\/g, '/').replace(/\/+/g, '/')
  const fileSystemPath = normalizedPath.startsWith('/@fs/')
    ? normalizedPath.slice('/@fs/'.length).replace(/^\/([a-z]:\/)/i, '$1')
    : ''
  if (fileSystemPath.includes('\0')) {
    response.writeHead(400, { 'Cache-Control': 'no-store' })
    response.end('Bad request')
    return
  }
  const servesDatabase = protectedDatabasePaths.has(normalizedPath)
    || (fileSystemPath !== '' && protectedDatabaseFiles.has(resolve(fileSystemPath).toLowerCase()))
  if (servesDatabase) {
    response.writeHead(404, { 'Cache-Control': 'no-store' })
    response.end('Not found')
    return
  }
  vite.middlewares(request, response, () => {
    if (!response.writableEnded) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      response.end('Not found')
    }
  })
})

vite = await createViteServer({
  configFile: resolve(projectRoot, 'vite.config.ts'),
  root: projectRoot,
  appType: 'spa',
  server: {
    middlewareMode: true,
    hmr: { server },
  },
})

const port = Number(process.env.PORT || 5173)
server.listen(port, '127.0.0.1', () => {
  console.log(`TOURRANK is ready at http://127.0.0.1:${port}`)
  console.log(`Local SQLite database: ${databasePath}`)
})

async function shutdown() {
  server.close()
  await vite.close()
  db.close()
}

process.once('SIGINT', () => void shutdown())
process.once('SIGTERM', () => void shutdown())
