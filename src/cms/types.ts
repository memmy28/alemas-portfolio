import type { ComponentProps } from 'react'
import type { registry } from './registry'

type Registry = typeof registry

/** One component on a page. `props` is checked against the component chosen by `type`. */
export type PageComponent = {
  [Type in keyof Registry]: { type: Type; props: ComponentProps<Registry[Type]> }
}[keyof Registry]

export type Page = {
  slug: string
  title: string
  components: PageComponent[]
}
