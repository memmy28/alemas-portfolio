import type { Page } from './types.ts'

export const defaultPages: Page[] = [
  {
    id: 'startseite',
    slug: '/',
    title: 'Startseite',
    components: [
      {
        id: 'startseite-hero',
        type: 'hero',
        props: {
          heading: 'Hallo, ich bin Alema',
          subheading: 'Willkommen auf meinem Portfolio',
        },
      },
    ],
  },
]
