import { createReadStream, statSync } from 'node:fs'
import { createServer, type ServerResponse } from 'node:http'
import { extname, join, resolve, sep } from 'node:path'
import { createApi } from './api.ts'
import { getPasswordHash } from './password.ts'

const DIST = resolve('dist')
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

function findFile(url: string) {
  try {
    const file = resolve(join(DIST, decodeURIComponent(url.split('?')[0])))
    return file.startsWith(DIST + sep) && statSync(file).isFile() ? file : null
  } catch {
    return null
  }
}

function sendFile(res: ServerResponse, file: string) {
  const isHashed = file.startsWith(join(DIST, 'assets') + sep)
  res.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': isHashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  })
  createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res)
}

const api = createApi({
  dataFile: process.env.DATA_FILE ?? 'data/pages.json',
  getPasswordHash,
  secureCookies: true,
})
const port = Number(process.env.PORT ?? 3000)

createServer((req, res) => {
  void api(req, res, () => {
    const file = findFile(req.url ?? '/')
    if (!file && req.url?.startsWith('/assets/')) {
      res.writeHead(404).end()
      return
    }
    sendFile(res, file ?? join(DIST, 'index.html'))
  })
}).listen(port, () => console.log(`Portfolio running on http://localhost:${port}`))
