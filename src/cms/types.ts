import type { ComponentName, PropsOf } from '../components/definitions.ts'

export type PageComponent = {
  [Name in ComponentName]: { id: string; type: Name; props: PropsOf<Name> }
}[ComponentName]

export type Page = {
  id: string
  slug: string
  title: string
  components: PageComponent[]
}

export type PageInput = Omit<Page, 'id'>
