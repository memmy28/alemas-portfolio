import { createTheme, type PaletteColor, type PaletteColorOptions } from '@mui/material/styles'
import { colors } from './colors'

declare module '@mui/material/styles' {
  interface Palette {
    accent1: PaletteColor
    accent2: PaletteColor
    white: PaletteColor
    superwhite: PaletteColor
    black: PaletteColor
  }
  interface PaletteOptions {
    accent1?: PaletteColorOptions
    accent2?: PaletteColorOptions
    white?: PaletteColorOptions
    superwhite?: PaletteColorOptions
    black?: PaletteColorOptions
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    accent1: true
    accent2: true
    white: true
    superwhite: true
    black: true
  }
}

const base = createTheme()

const color = (name: string, main: string, contrastText: string) =>
  base.palette.augmentColor({ color: { main, contrastText }, name })

export const theme = createTheme({
  palette: {
    common: { white: colors.white, black: colors.black },
    primary: color('primary', colors.primary, colors.white),
    secondary: color('secondary', colors.secondary, colors.black),
    accent1: color('accent1', colors.accent1, colors.white),
    accent2: color('accent2', colors.accent2, colors.white),
    white: color('white', colors.white, colors.black),
    superwhite: color('superwhite', colors.superwhite, colors.black),
    black: color('black', colors.black, colors.white),
    background: { default: colors.white, paper: colors.white },
    text: { primary: colors.black },
  },
})