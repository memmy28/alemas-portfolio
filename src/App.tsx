import Box from '@mui/material/Box'
import { Button } from './atoms/Button'

import { HeartIcon } from '@phosphor-icons/react'

function App() {
  return (
    <Box sx={{ display: "flex", gap: 1, p: 4, bgcolor: 'background.paper', color: 'primary.main' }}>
      <Button startIcon={<HeartIcon weight="fill" />}>Primary</Button>
      <Button color="secondary">Secondary</Button>
    </Box>
  )
}

export default App