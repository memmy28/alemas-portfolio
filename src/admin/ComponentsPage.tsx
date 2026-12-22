import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { useState } from 'react'
import { Card } from '../atoms/Card'
import { componentNames, getDefinition } from '../components/definitions'
import { pickCardColors } from '../theme/cardColors'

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
          <Card key={name} color={colors[index]}>
            <Typography variant="h6" component="h2">
              {label}
            </Typography>
            {description && <Typography>{description}</Typography>}
            <Box sx={styles.properties}>
              {Object.entries(fields).map(([key, field]) => (
                <Chip key={key} size="small" sx={styles.chip} label={field.required ? `${key} *` : key} />
              ))}
            </Box>
          </Card>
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
  chip: { bgcolor: 'white.main', color: 'black.main' },
  properties: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 1,
  },
} satisfies Record<string, SxProps<Theme>>
