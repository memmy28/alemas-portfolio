type Field = {
  label: string
  type: 'text' | 'multiline'
  required: boolean
}

type Definition = {
  label: string
  description: string
  fields: Record<string, Field>
}

export const definitions = {
  hero: {
    label: 'Hero',
    description: 'Großer Einstieg mit Überschrift (h1) und Unterüberschrift.',
    fields: {
      heading: { label: 'Überschrift', type: 'text', required: true },
      subheading: { label: 'Unterüberschrift', type: 'multiline', required: false },
    },
  },
} satisfies Record<string, Definition>

export type ComponentName = keyof typeof definitions

export type PropsOf<Name extends ComponentName> = {
  [Field in keyof (typeof definitions)[Name]['fields']]: string
}

export const componentNames = Object.keys(definitions) as ComponentName[]

export function isComponentName(value: unknown): value is ComponentName {
  return typeof value === 'string' && Object.hasOwn(definitions, value)
}

export function getDefinition(name: ComponentName): Definition {
  return definitions[name]
}
