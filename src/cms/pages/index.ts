import type { Page } from '../types'
import { notFound } from './notFound'
import { startseite } from './startseite'

const pages: Page[] = [startseite]

export function getPage(pathname: string): Page {
  const slug = pathname.replace(/\/+$/, '') || '/'
  return pages.find((page) => page.slug === slug) ?? notFound
}
