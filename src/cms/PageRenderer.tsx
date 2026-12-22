import { useEffect, type ComponentType } from 'react'
import { registry } from './registry'
import type { Page } from './types'

export function PageRenderer({ page }: { page: Page }) {
  useEffect(() => {
    document.title = page.title
  }, [page.title])

  return (
    <main>
      {page.components.map(({ id, type, props }) => {
        const Component = registry[type] as ComponentType<Record<string, string>>
        return <Component key={id} {...props} />
      })}
    </main>
  )
}
