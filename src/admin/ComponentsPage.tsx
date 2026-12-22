import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { useState } from 'react'
import { componentNames, getDefinition } from '../components/definitions'
import { offsetLayer } from '../theme/offsetLayer'

const cardColors = ['primary', 'accent1', 'accent2', 'secondary'] as const

type CardColor = (typeof cardColors)[number]

function pickCardColors(count: number) {
  const picked: CardColor[] = ['primary']
  while (picked.length < count) {
    const options = cardColors.filter((color) => color !== picked[picked.length - 1])
    picked.push(options[Math.floor(Math.random() * options.length)])
  }
  return picked
}

export function ComponentsPage() {
  const [colors] = useState(() => pickCardColors(componentNames.length))

  return (
    <Box sx={styles.page}>
      <Typography variant="h4" component="h1" sx={styles.heading}>
        Komponenten
      </Typography>
      {componentNames.map((name, index) => {
        const { label, description, fields } = getDefinition(name)
        return (
          <Paper key={name} variant="outlined" sx={[styles.card, styles[colors[index]]]}>
            <Typography variant="h6" component="h2">
              {label}
            </Typography>
            {description && <Typography>{description}</Typography>}
            <Box sx={styles.properties}>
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
    gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
    gap: 3,
  },
  heading: { gridColumn: '1 / -1' },
  card: {
    p: 3,
    display: 'grid',
    alignContent: 'start',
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
