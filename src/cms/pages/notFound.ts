import type { Page } from '../types'

/** Fallback for unknown URLs, so it is not listed in `pages`. */
export const notFound: Page = {
  slug: '/404',
  title: 'Seite nicht gefunden',
  components: [
    {
      type: 'hero',
      props: {
        heading: '404',
        subheading: 'Diese Seite gibt es leider nicht.',
      },
    },
  ],
}
