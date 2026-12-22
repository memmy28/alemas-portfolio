import GlobalStyles from '@mui/material/GlobalStyles'

export function AdminStyles() {
  return (
    <GlobalStyles
      styles={{
        ':root': { colorScheme: 'light' },
        'body #root': { width: '100%', textAlign: 'left' },
        'body h1, body h2': { color: 'inherit' },
      }}
    />
  )
}
