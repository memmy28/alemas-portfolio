import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import type { SxProps, Theme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { ArrowSquareOutIcon, FilesIcon, PuzzlePieceIcon, SignOutIcon } from '@phosphor-icons/react'
import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { api, ApiError } from '../cms/api'
import { AdminStyles } from './AdminStyles'

const links = [
  { to: '/admin/pages', label: 'Seiten', Icon: FilesIcon },
  { to: '/admin/components', label: 'Komponenten', Icon: PuzzlePieceIcon },
]

export function AdminLayout() {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Alemas CMS'
  }, [])

  async function handleLogout() {
    try {
      await api.logout()
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        window.alert(`Du bist noch angemeldet. ${(error as Error).message}`)
        return
      }
    }
    await navigate('/admin/login')
  }

  return (
    <Box sx={styles.layout}>
      <AdminStyles />
      <Box component="nav" aria-label="Hauptnavigation" sx={styles.sidebar}>
        <Typography component="div" sx={styles.logo}>
          Alemas CMS
        </Typography>
        <List sx={styles.navList}>
          {links.map(({ to, label, Icon }) => (
            <ListItemButton key={to} component={NavLink} to={to} sx={styles.navItem}>
              <ListItemIcon>
                <Icon size={20} />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          ))}
        </List>
        <List sx={styles.navFooter}>
          <ListItemButton component="a" href="/" target="_blank" sx={styles.navItem}>
            <ListItemIcon>
              <ArrowSquareOutIcon size={20} />
            </ListItemIcon>
            <ListItemText primary="Website ansehen" />
          </ListItemButton>
          <ListItemButton onClick={handleLogout} sx={styles.navItem}>
            <ListItemIcon>
              <SignOutIcon size={20} />
            </ListItemIcon>
            <ListItemText primary="Abmelden" />
          </ListItemButton>
        </List>
      </Box>
      <Box component="main" sx={styles.main}>
        <Box sx={styles.content}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}

const styles = {
  layout: {
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    flexGrow: 1,
  },
  sidebar: {
    bgcolor: 'black.main',
    color: 'white.main',
    width: { md: 220 },
    flexShrink: 0,
    display: 'flex',
    flexDirection: { xs: 'row', md: 'column' },
    flexWrap: { xs: 'wrap', md: 'nowrap' },
    justifyContent: { xs: 'space-between', md: 'flex-start' },
    position: { md: 'sticky' },
    top: 0,
    height: { md: '100dvh' },
    overflowY: { md: 'auto' },
    pb: { md: 2 },
  },
  logo: {
    width: '100%',
    flexShrink: 0,
    px: 2,
    pt: { xs: 2, md: 3 },
    pb: { xs: 1, md: 3 },
    fontSize: '1.5rem',
    lineHeight: 1.2,
  },
  main: {
    flexGrow: 1,
    minWidth: 0,
    p: { xs: 2, md: 4 },
  },
  content: { maxWidth: 900 },
  navItem: {
    flex: { xs: 'none', md: 'initial' },
    width: { xs: 'auto', md: '100%' },
    color: 'inherit',
    '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 32 },
    '&:hover, &.active': { bgcolor: 'primary.main' },
    '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: -2 },
  },
  navList: {
    display: 'flex',
    flexDirection: { xs: 'row', md: 'column' },
    flexShrink: 0,
    p: 0,
  },
  navFooter: {
    display: 'flex',
    flexDirection: { xs: 'row', md: 'column' },
    flexShrink: 0,
    p: 0,
    mt: { md: 'auto' },
  },
} satisfies Record<string, SxProps<Theme>>
