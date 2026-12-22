import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import MuiLink from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { Link, useLoaderData } from 'react-router'
import type { Page } from '../cms/types'
import { componentNames, getDefinition } from '../components/definitions'

export function ComponentsPage() {
  const pages = useLoaderData<Page[]>()

  return (
    <Box sx={styles.page}>
      <Typography variant="h4" component="h1">
        Components
      </Typography>
      {componentNames.map((name) => {
        const { label, description, fields } = getDefinition(name)
        const usedOn = pages.filter((page) => page.components.some(({ type }) => type === name))
        return (
          <Paper key={name} variant="outlined" sx={styles.card}>
            <Typography variant="h6" component="h2">
              {label}
            </Typography>
            <Typography>{description}</Typography>
            <Box sx={styles.properties}>
              Properties:
              {Object.entries(fields).map(([key, field]) => (
                <Chip key={key} size="small" label={field.required ? `${field.label} (required)` : field.label} />
              ))}
            </Box>
            <Box sx={styles.usedOn}>
              Used on:
              {usedOn.length === 0
                ? ' no pages'
                : usedOn.map((page) => (
                    <MuiLink key={page.id} component={Link} to={`/admin/pages/${page.id}`}>
                      {page.title}
                    </MuiLink>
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
  },
  properties: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 1,
  },
  usedOn: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
  },
} satisfies Record<string, SxProps<Theme>>
