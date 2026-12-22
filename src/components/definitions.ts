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
    description: 'Large introduction with a heading (h1) and a subheading.',
    fields: {
      heading: { label: 'Heading', type: 'text', required: true },
      subheading: { label: 'Subheading', type: 'multiline', required: false },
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
