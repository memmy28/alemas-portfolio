import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { defaultPages } from '../src/cms/defaultPages.ts'
import type { Page } from '../src/cms/types.ts'

export function createStore(file: string) {
  return {
    read(): Page[] {
      try {
        return JSON.parse(readFileSync(file, 'utf8'))
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return defaultPages
        throw error
      }
    },
    write(pages: Page[]) {
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(`${file}.tmp`, JSON.stringify(pages, null, 2))
      renameSync(`${file}.tmp`, file)
    },
  }
}
