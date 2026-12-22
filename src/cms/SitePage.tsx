import { useLoaderData, useLocation } from 'react-router'
import { notFound } from './notFound'
import { PageRenderer } from './PageRenderer'
import type { Page } from './types'
import { normaliseSlug } from './validation'

export function SitePage() {
  const pages = useLoaderData<Page[]>()
  const slug = normaliseSlug(useLocation().pathname)

  return <PageRenderer page={pages.find((page) => page.slug === slug) ?? notFound} />
}
