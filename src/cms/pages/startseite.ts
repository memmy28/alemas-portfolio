import type { Page } from '../types'

export const startseite: Page = {
  slug: '/',
  title: 'Startseite',
  components: [
    {
      type: 'hero',
      props: {
        heading: 'Hallo, ich bin Alema',
        subheading: 'Willkommen auf meinem Portfolio',
      },
    },
  ],
}
