import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../cms/api'
import { AdminStyles } from './AdminStyles'

export function LoginPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = 'Admin login'
  }, [])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.login(password)
      await navigate('/admin/pages', { replace: true })
    } catch (cause) {
      setError((cause as Error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <AdminStyles />
      <Paper
        component="form"
        variant="outlined"
        onSubmit={handleSubmit}
        sx={styles.form}
      >
        <Typography variant="h5" component="h1">
          Admin login
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" variant="contained" disabled={busy}>
          Log in
        </Button>
      </Paper>
    </>
  )
}

const styles = {
  form: {
    m: 'auto',
    p: 4,
    width: 'min(360px, calc(100% - 32px))',
    display: 'grid',
    gap: 2,
    boxSizing: 'border-box',
  },
} satisfies Record<string, SxProps<Theme>>
