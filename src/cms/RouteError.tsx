import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { Button } from '../atoms/Button'

export function RouteError() {
  return (
    <Box component="main" sx={styles.page}>
      <Typography sx={styles.message}>Die Seite konnte nicht geladen werden.</Typography>
      <Button onClick={() => window.location.reload()}>
        Erneut versuchen
      </Button>
    </Box>
  )
}

const styles = {
  page: {
    px: 4,
    py: 12,
  },
  message: { mb: 2 },
} satisfies Record<string, SxProps<Theme>>
