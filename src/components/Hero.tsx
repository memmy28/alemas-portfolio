import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export type HeroProps = {
  heading: string
  subheading: string
}

export function Hero({ heading, subheading }: HeroProps) {
  return (
    <Box component="section" sx={{ px: 4, py: 12 }}>
      <Typography variant="h1" sx={{ color: 'primary.main' }}>
        {heading}
      </Typography>
      <Typography variant="h5" component="p" sx={{ mt: 2, color: 'text.primary' }}>
        {subheading}
      </Typography>
    </Box>
  )
}
