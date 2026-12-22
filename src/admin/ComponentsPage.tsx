import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { componentNames, getDefinition } from '../components/definitions'
import { offsetLayer } from '../theme/offsetLayer'

const cardColors = ['accent1', 'accent2', 'primary', 'secondary'] as const

export function ComponentsPage() {
  return (
    <Box sx={styles.page}>
      <Typography variant="h4" component="h1">
        Komponenten
      </Typography>
      {componentNames.map((name, index) => {
        const { label, description, fields } = getDefinition(name)
        return (
          <Paper key={name} variant="outlined" sx={[styles.card, styles[cardColors[index % cardColors.length]]]}>
            <Typography variant="h6" component="h2">
              {label}
            </Typography>
            <Typography>{description}</Typography>
            <Box sx={styles.properties}>
              Eigenschaften:
              {Object.entries(fields).map(([key, field]) => (
                <Chip key={key} size="small" sx={styles.chip} label={field.required ? `${key} *` : key} />
              ))}
            </Box>
          </Paper>
        )
      })}
    </Box>
  )
}

const styles = {
  page: {
    display: 'grid',
    gap: 3,
  },
  card: {
    p: 3,
    display: 'grid',
    gap: 1.5,
    border: 2,
    borderColor: 'black.main',
    borderRadius: 0,
    boxShadow: offsetLayer,
  },
  accent1: { bgcolor: 'accent1.main', color: 'accent1.contrastText' },
  accent2: { bgcolor: 'accent2.main', color: 'accent2.contrastText' },
  primary: { bgcolor: 'primary.main', color: 'primary.contrastText' },
  secondary: { bgcolor: 'secondary.main', color: 'secondary.contrastText' },
  chip: { bgcolor: 'white.main', color: 'black.main' },
  properties: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 1,
  },
} satisfies Record<string, SxProps<Theme>>
