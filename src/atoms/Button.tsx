import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button'
import type { Theme } from '@mui/material/styles'

type ButtonProps = Omit<MuiButtonProps, 'color' | 'variant' | 'sx'> & {
    color?: 'primary' | 'secondary'
}

const offsetLayer = ({ palette }: Theme) =>
    `6px 6px 0 -2px ${palette.superwhite.main}, 6px 6px 0 0 ${palette.black.main}`

export function Button({ color = 'primary', ...props }: ButtonProps) {
    return (
        <MuiButton
            variant="contained"
            color={color}
            {...props}
            sx={{
                textTransform: 'none',
                borderRadius: 0,
                border: 2,
                borderColor: 'black.main',
                px: 4.5,
                py: 0.5,
                fontFamily: '"Merriweather", serif',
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
                '&:active': { boxShadow: 'none', transform: 'translate(6px, 6px)' },
            }}
        />
    )
}