import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'

export type HeroProps = {
  heading: string
  subheading: string
}

export function Hero({ heading, subheading }: HeroProps) {
  return (
    <Box component="section" sx={styles.hero}>
      <Typography variant="h1" sx={styles.heading}>
        {heading}
      </Typography>
      <Typography variant="h5" component="p" sx={styles.subheading}>
        {subheading}
      </Typography>
    </Box>
  )
}

const styles = {
  hero: {
    px: 4,
    py: 12,
  },
  heading: { color: 'primary.main' },
  subheading: {
    mt: 2,
    color: 'text.primary',
  },
} satisfies Record<string, SxProps<Theme>>
