import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

export function RouteError() {
  return (
    <Box component="main" sx={{ px: 4, py: 12 }}>
      <Typography sx={{ mb: 2 }}>Die Seite konnte nicht geladen werden.</Typography>
      <Button variant="outlined" onClick={() => window.location.reload()}>
        Erneut versuchen
      </Button>
    </Box>
  )
}
