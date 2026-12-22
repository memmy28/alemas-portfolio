import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button'
import type { SxProps, Theme } from '@mui/material/styles'
import type { ElementType } from 'react'
import { offsetLayer } from '../theme/offsetLayer'

type ButtonProps = Omit<MuiButtonProps, 'color' | 'variant' | 'sx'> & {
    color?: 'primary' | 'secondary'
    component?: ElementType
    to?: string
    target?: string
}

export function Button({ color = 'primary', ...props }: ButtonProps) {
    return (
        <MuiButton
            variant="contained"
            color={color}
            {...props}
            sx={styles.button}
        />
    )
}

const styles = {
    button: {
        textTransform: 'none',
        borderRadius: 0,
        border: 2,
        borderColor: 'black.main',
        px: 4.5,
        py: 0.5,
        fontSize: '1.5rem',
        fontWeight: 400,
        boxShadow: offsetLayer,
        '&:hover': { boxShadow: offsetLayer },
        '&.Mui-focusVisible': {
            boxShadow: offsetLayer,
            outline: '3px solid',
            outlineColor: 'black.main',
            outlineOffset: 10,
        },
        '&.Mui-disabled': { boxShadow: offsetLayer },
        '&:active': { boxShadow: 'none', transform: 'translate(6px, 6px)' },
    },
} satisfies Record<string, SxProps<Theme>>
