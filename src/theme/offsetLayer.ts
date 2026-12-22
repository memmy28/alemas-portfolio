import type { Theme } from '@mui/material/styles'

export const offsetLayer = ({ palette }: Theme) =>
    `6px 6px 0 -2px ${palette.superwhite.main}, 6px 6px 0 0 ${palette.black.main}`
