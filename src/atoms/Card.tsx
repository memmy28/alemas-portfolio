import Paper from '@mui/material/Paper'
import type { SxProps, Theme } from '@mui/material/styles'
import type { ReactNode } from 'react'
import type { CardColor } from '../theme/cardColors'
import { offsetLayer } from '../theme/offsetLayer'

type CardProps = {
  color: CardColor
  children: ReactNode
}

export function Card({ color, children }: CardProps) {
  return (
    <Paper variant="outlined" sx={[styles.card, styles[color]]}>
      {children}
    </Paper>
  )
}

const styles = {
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
} satisfies Record<string, SxProps<Theme>>
