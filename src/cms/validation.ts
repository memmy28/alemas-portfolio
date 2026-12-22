import { getDefinition, isComponentName } from '../components/definitions.ts'
import type { PageComponent, PageInput } from './types.ts'

export type PageErrors = Record<string, string>

export const START_SLUG = '/'

const SLUG_PATTERN = /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/
const RESERVED = ['admin', 'api', 'assets']

export function normaliseSlug(value: string) {
  return '/' + value.trim().toLowerCase().replace(/^\/+|\/+$/g, '')
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function parsePage(input: unknown): { page: PageInput } | { errors: PageErrors } {
  const errors: PageErrors = {}
  const source = isObject(input) ? input : {}

  const title = typeof source.title === 'string' ? source.title.trim() : ''
  if (!title) errors.title = 'Gib einen Titel ein.'

  const slug = typeof source.slug === 'string' && source.slug.trim() ? normaliseSlug(source.slug) : ''
  if (!slug) {
    errors.slug = 'Gib einen Slug ein.'
  } else if (!SLUG_PATTERN.test(slug)) {
    errors.slug = 'Verwende nur a–z, 0–9, Bindestriche und Schrägstriche, zum Beispiel /projekte.'
  } else if (RESERVED.includes(slug.split('/')[1])) {
    errors.slug = 'Diese Adresse ist reserviert.'
  }

  const components: PageComponent[] = []
  const ids = new Set<string>()
  if (!Array.isArray(source.components)) errors.components = 'Die Liste der Komponenten fehlt.'
  for (const item of Array.isArray(source.components) ? source.components : []) {
    if (
      !isObject(item) ||
      !isComponentName(item.type) ||
      !isObject(item.props) ||
      typeof item.id !== 'string' ||
      !item.id ||
      ids.has(item.id)
    ) {
      errors.components = 'Die Seite enthält eine ungültige Komponente.'
      continue
    }
    ids.add(item.id)
    const props: Record<string, string> = {}
    for (const [name, field] of Object.entries(getDefinition(item.type).fields)) {
      const value = item.props[name]
      props[name] = typeof value === 'string' ? value.trim() : ''
      if (field.required && !props[name]) errors[`${item.id}.${name}`] = `${field.label} darf nicht leer sein.`
    }
    components.push({ id: item.id, type: item.type, props } as PageComponent)
  }

  return Object.keys(errors).length > 0 ? { errors } : { page: { slug, title, components } }
}
