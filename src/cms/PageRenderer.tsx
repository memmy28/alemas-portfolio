import { useEffect } from 'react'
import { registry } from './registry'
import type { Page } from './types'

export function PageRenderer({ page }: { page: Page }) {
  useEffect(() => {
    document.title = page.title
  }, [page.title])

  return (
    <main>
      {page.components.map(({ type, props }, index) => {
        const Component = registry[type]
        return <Component key={index} {...props} />
      })}
    </main>
  )
}
