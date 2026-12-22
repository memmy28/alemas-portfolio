import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import { ArrowSquareOutIcon, FilesIcon, PuzzlePieceIcon, SignOutIcon } from '@phosphor-icons/react'
import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { api, ApiError } from '../cms/api'
import { AdminStyles } from './AdminStyles'

const links = [
  { to: '/admin/pages', label: 'Pages', Icon: FilesIcon },
  { to: '/admin/components', label: 'Components', Icon: PuzzlePieceIcon },
]

const itemStyles = {
  flex: { xs: 'none', md: 'initial' },
  width: { xs: 'auto', md: '100%' },
  color: 'inherit',
  '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 32 },
  '&:hover, &.active': { bgcolor: 'primary.main' },
  '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: -2 },
}
const listStyles = { display: 'flex', flexDirection: { xs: 'row', md: 'column' }, p: 0 }

export function AdminLayout() {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Admin'
  }, [])

  async function handleLogout() {
    try {
      await api.logout()
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        window.alert(`You are still logged in. ${(error as Error).message}`)
        return
      }
    }
    await navigate('/admin/login')
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, flexGrow: 1 }}>
      <AdminStyles />
      <Box
        component="nav"
        aria-label="Admin"
        sx={{
          bgcolor: 'black.main',
          color: 'white.main',
          width: { md: 220 },
          flexShrink: 0,
          display: 'flex',
          flexDirection: { xs: 'row', md: 'column' },
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          py: { md: 2 },
        }}
      >
        <List sx={listStyles}>
          {links.map(({ to, label, Icon }) => (
            <ListItemButton key={to} component={NavLink} to={to} sx={itemStyles}>
              <ListItemIcon>
                <Icon size={20} />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          ))}
        </List>
        <List sx={listStyles}>
          <ListItemButton component="a" href="/" target="_blank" sx={itemStyles}>
            <ListItemIcon>
              <ArrowSquareOutIcon size={20} />
            </ListItemIcon>
            <ListItemText primary="View site" />
          </ListItemButton>
          <ListItemButton onClick={handleLogout} sx={itemStyles}>
            <ListItemIcon>
              <SignOutIcon size={20} />
            </ListItemIcon>
            <ListItemText primary="Log out" />
          </ListItemButton>
        </List>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
        <Box sx={{ maxWidth: 900 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
