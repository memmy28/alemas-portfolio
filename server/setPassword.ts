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

const password = await ask(`Neues Admin-Passwort (mindestens ${MIN_LENGTH} Zeichen, Eingabe ist unsichtbar): `)
const problem =
  password.length < MIN_LENGTH
    ? `Das Passwort braucht mindestens ${MIN_LENGTH} Zeichen.`
    : (await ask('Passwort wiederholen: ')) !== password
      ? 'Die Passwörter stimmen nicht überein.'
      : null
input.close()

if (problem) {
  console.error(`${problem} Es wurde nichts geändert.`)
  process.exitCode = 1
} else {
  const existing = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8').split(/\r?\n/) : []
  const others = existing.filter((line) => line && !line.startsWith(`${ENV_KEY}=`))
  writeFileSync(ENV_FILE, [...others, `${ENV_KEY}=${await hashPassword(password)}`, ''].join('\n'))
  console.log(`Passwort als Hash in ${ENV_FILE} gespeichert. Du kannst dich unter /admin anmelden.`)
}
