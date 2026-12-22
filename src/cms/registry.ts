import type { ComponentType } from 'react'
import type { ComponentName, PropsOf } from '../components/definitions'
import { Hero } from '../components/Hero'

export const registry: { [Name in ComponentName]: ComponentType<PropsOf<Name>> } = {
  hero: Hero,
}
