import Button from '@mui/material/Button'
import { HeartIcon } from '@phosphor-icons/react'

function App() {
  return (
    <Button variant="contained" startIcon={<HeartIcon weight="fill" />}>
      Gefällt mir
    </Button>
  )
}

export default App