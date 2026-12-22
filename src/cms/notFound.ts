import type { Page } from './types'

export const notFound: Page = {
  id: 'not-found',
  slug: '/404',
  title: 'Seite nicht gefunden',
  components: [
    {
      id: 'not-found-hero',
      type: 'hero',
      props: {
        heading: '404',
        subheading: 'Diese Seite gibt es leider nicht.',
      },
    },
  ],
}
