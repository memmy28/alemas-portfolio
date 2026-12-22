import { randomBytes, randomUUID } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { parsePage } from '../src/cms/validation.ts'
import { verifyPassword } from './password.ts'
import { createStore } from './store.ts'

type Options = {
  dataFile: string
  getPasswordHash: () => string | undefined
  secureCookies: boolean
}

const COOKIE = 'admin_session'
const SESSION_MS = 7 * 24 * 60 * 60 * 1000
const MAX_ATTEMPTS = 10
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000
const MAX_BODY_BYTES = 1024 * 1024

class HttpError extends Error {
  status: number
  errors?: Record<string, string>

  constructor(status: number, message: string, errors?: Record<string, string>) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Expected JSON.')
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'The request is too large.')
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpError(400, 'Invalid JSON.')
  }
}

const getToken = (req: IncomingMessage) =>
  req.headers.cookie
    ?.split(';')
    .map((part) => part.trim().split('='))
    .find(([name]) => name === COOKIE)?.[1]

export function createApi({ dataFile, getPasswordHash, secureCookies }: Options) {
  const store = createStore(dataFile)
  const sessions = new Map<string, { expires: number; passwordHash: string }>()
  const attempts = new Map<string, { count: number; resets: number }>()

  const setCookie = (res: ServerResponse, token: string, maxAge: number) =>
    res.setHeader(
      'Set-Cookie',
      `${COOKIE}=${token}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secureCookies ? '; Secure' : ''}`,
    )

  function isLoggedIn(req: IncomingMessage) {
    const session = sessions.get(getToken(req) ?? '')
    return !!session && session.expires > Date.now() && session.passwordHash === getPasswordHash()
  }

  async function login(req: IncomingMessage, res: ServerResponse) {
    const passwordHash = getPasswordHash()
    if (!passwordHash) {
      throw new HttpError(503, 'No admin password is set yet. Run "npm run admin:password" first.')
    }
    const body = await readJson(req)
    const password = (body as { password?: unknown } | null)?.password

    const now = Date.now()
    for (const [key, entry] of attempts) if (entry.resets <= now) attempts.delete(key)
    for (const [key, entry] of sessions) if (entry.expires <= now) sessions.delete(key)

    // Count the attempt before checking it, so parallel guesses are limited too.
    const address = req.socket.remoteAddress ?? ''
    const attempt = attempts.get(address) ?? { count: 0, resets: now + ATTEMPT_WINDOW_MS }
    if (attempt.count >= MAX_ATTEMPTS) throw new HttpError(429, 'Too many attempts. Try again in 15 minutes.')
    attempt.count += 1
    attempts.set(address, attempt)

    if (typeof password !== 'string' || !(await verifyPassword(password, passwordHash))) {
      throw new HttpError(401, 'Wrong password.')
    }
    attempts.delete(address)
    const token = randomBytes(32).toString('hex')
    sessions.set(token, { expires: now + SESSION_MS, passwordHash })
    setCookie(res, token, SESSION_MS / 1000)
    return {}
  }

  async function readPage(req: IncomingMessage, ownId?: string) {
    const result = parsePage(await readJson(req))
    if ('errors' in result) throw new HttpError(400, 'Please check the highlighted fields.', result.errors)
    if (store.read().some((page) => page.slug === result.page.slug && page.id !== ownId)) {
      throw new HttpError(409, 'Please check the highlighted fields.', { slug: 'Another page already uses this slug.' })
    }
    return result.page
  }

  async function route(req: IncomingMessage, res: ServerResponse, path: string): Promise<unknown> {
    const endpoint = `${req.method} ${path}`
    if (endpoint === 'GET /api/pages') return store.read()
    if (endpoint === 'GET /api/session') return { loggedIn: isLoggedIn(req) }
    if (endpoint === 'POST /api/login') return login(req, res)

    if (!isLoggedIn(req)) throw new HttpError(401, 'You are not logged in.')

    if (endpoint === 'POST /api/logout') {
      sessions.delete(getToken(req) ?? '')
      setCookie(res, '', 0)
      return {}
    }
    if (endpoint === 'POST /api/pages') {
      const page = { id: randomUUID(), ...(await readPage(req)) }
      store.write([...store.read(), page])
      return page
    }

    const id = path.match(/^\/api\/pages\/([\w-]+)$/)?.[1]
    if (id && (req.method === 'PUT' || req.method === 'DELETE')) {
      const input = req.method === 'PUT' ? await readPage(req, id) : null
      const pages = store.read()
      if (!pages.some((page) => page.id === id)) throw new HttpError(404, 'This page no longer exists.')
      if (!input) {
        store.write(pages.filter((page) => page.id !== id))
        return {}
      }
      const updated = { id, ...input }
      store.write(pages.map((page) => (page.id === id ? updated : page)))
      return updated
    }
    throw new HttpError(404, 'Not found.')
  }

  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = (req.url ?? '/').split('?')[0]
    if (path !== '/api' && !path.startsWith('/api/')) return next()

    let status = 200
    let body: unknown
    try {
      body = await route(req, res, path)
    } catch (error) {
      if (error instanceof HttpError) {
        status = error.status
        body = { message: error.message, errors: error.errors }
      } else {
        console.error(error)
        status = 500
        body = { message: 'Something went wrong on the server.' }
      }
    }
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  }
}
