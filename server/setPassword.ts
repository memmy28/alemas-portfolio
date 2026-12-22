import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { ENV_FILE, ENV_KEY, hashPassword } from './password.ts'

const MIN_LENGTH = 12

const hidden = new Writable({ write: (_chunk, _encoding, done) => done() })
const input = createInterface({ input: process.stdin, output: hidden, terminal: true })
const lines = input[Symbol.asyncIterator]()

async function ask(question: string) {
  process.stdout.write(question)
  const { value } = await lines.next()
  process.stdout.write('\n')
  return (value as string | undefined) ?? ''
}

const password = await ask(`New admin password (at least ${MIN_LENGTH} characters, input is hidden): `)
const problem =
  password.length < MIN_LENGTH
    ? `The password needs at least ${MIN_LENGTH} characters.`
    : (await ask('Repeat the password: ')) !== password
      ? 'The passwords do not match.'
      : null
input.close()

if (problem) {
  console.error(`${problem} Nothing was changed.`)
  process.exitCode = 1
} else {
  const existing = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8').split(/\r?\n/) : []
  const others = existing.filter((line) => line && !line.startsWith(`${ENV_KEY}=`))
  writeFileSync(ENV_FILE, [...others, `${ENV_KEY}=${await hashPassword(password)}`, ''].join('\n'))
  console.log(`Password saved as a hash in ${ENV_FILE}. You can log in at /admin.`)
}
