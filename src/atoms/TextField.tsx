import type { SxProps, Theme } from '@mui/material/styles'
import MuiTextField, { type TextFieldProps as MuiTextFieldProps } from '@mui/material/TextField'

type TextFieldProps = Omit<MuiTextFieldProps, 'variant' | 'size' | 'sx'>

export function TextField(props: TextFieldProps) {
  return <MuiTextField {...props} size="small" sx={styles.field} />
}

const styles = {
  field: {
    '& .MuiInputLabel-root': {
      transform: 'translate(14px, 11px) scale(1)',
      '&.MuiInputLabel-shrink': { transform: 'translate(14px, 2px) scale(0.7)' },
    },
    '& .MuiOutlinedInput-root': {
      p: 0,
      borderRadius: 0,
      bgcolor: 'white.main',
      color: 'black.main',
    },
    '& .MuiOutlinedInput-input': { p: '18px 14px 4px' },
    '& .MuiOutlinedInput-notchedOutline': {
      top: 0,
      borderColor: 'black.main',
      '& legend': { display: 'none' },
    },
    '& .MuiFormHelperText-root': {
      mx: 0,
      color: 'inherit',
      '&.Mui-error': { color: 'inherit', fontWeight: 700 },
    },
  },
} satisfies Record<string, SxProps<Theme>>
