import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { parseEnv, promisify } from 'node:util'

const derive = promisify<string, Buffer, number, Buffer>(scrypt)

export const ENV_FILE = '.env.local'
export const ENV_KEY = 'ADMIN_PASSWORD_HASH'

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  return `${salt.toString('hex')}:${(await derive(password, salt, 64)).toString('hex')}`
}

export async function verifyPassword(password: string, stored: string) {
  const [salt = '', hash = ''] = stored.split(':')
  const expected = Buffer.from(hash, 'hex')
  if (expected.length !== 64) return false
  return timingSafeEqual(await derive(password, Buffer.from(salt, 'hex'), 64), expected)
}

export function getPasswordHash() {
  const fromFile = existsSync(ENV_FILE) ? parseEnv(readFileSync(ENV_FILE, 'utf8'))[ENV_KEY] : undefined
  return process.env[ENV_KEY] || fromFile
}
