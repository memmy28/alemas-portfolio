import type { SxProps, Theme } from '@mui/material/styles'
import MuiTextField, { type TextFieldProps as MuiTextFieldProps } from '@mui/material/TextField'

type TextFieldProps = Omit<MuiTextFieldProps, 'variant' | 'size' | 'sx'>

export function TextField(props: TextFieldProps) {
  return <MuiTextField {...props} size="small" sx={[styles.field, props.color ? styles.customFocus : styles.defaultFocus]} />
}

const styles = {
  field: {
    '& .MuiInputLabel-root': {
      '&:not(.Mui-focused), &.Mui-error, & .MuiFormLabel-asterisk': { color: 'inherit' },
    },
    '& .MuiOutlinedInput-root': {
      p: 0,
      borderRadius: 0,
      color: 'inherit',
      '&:hover:not(.Mui-focused, .Mui-error) .MuiOutlinedInput-notchedOutline': { borderColor: 'currentColor' },
    },
    '& .MuiOutlinedInput-input': { p: '8.5px 14px' },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'currentColor' },
    '& .MuiFormHelperText-root': {
      mx: 0,
      color: 'inherit',
      '&.Mui-error': { color: 'inherit', fontWeight: 700 },
    },
  },
  defaultFocus: {
    '& .MuiInputLabel-root.Mui-focused': { color: 'inherit' },
  },
  customFocus: {
    '& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: 'currentColor',
      borderWidth: 2,
    },
  },
} satisfies Record<string, SxProps<Theme>>
