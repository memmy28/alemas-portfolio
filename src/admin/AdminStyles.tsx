import GlobalStyles from '@mui/material/GlobalStyles'

export function AdminStyles() {
  return (
    <GlobalStyles
      styles={(theme) => ({
        ':root': { colorScheme: 'light' },
        'body #root': { width: '100%', border: 0, textAlign: 'left' },
        '#root h1, #root h2': { color: theme.palette.text.primary },
      })}
    />
  )
}
