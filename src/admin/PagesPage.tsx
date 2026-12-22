import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useLoaderData, useNavigate, useRevalidator } from 'react-router'
import { Button } from '../atoms/Button'
import { api } from '../cms/api'
import type { Page } from '../cms/types'
import { START_SLUG } from '../cms/validation'
import { offsetLayer } from '../theme/offsetLayer'
import { ConfirmDialog } from './ConfirmDialog'

export function PagesPage() {
  const pages = useLoaderData<Page[]>()
  const navigate = useNavigate()
  const { revalidate } = useRevalidator()
  const [pageToDelete, setPageToDelete] = useState<Page | null>(null)
  const [error, setError] = useState('')

  async function handleDelete(page: Page) {
    setPageToDelete(null)
    setError('')
    try {
      await api.deletePage(page.id)
    } catch (cause) {
      setError((cause as Error).message)
    }
    await revalidate()
  }

  return (
    <>
      <Box sx={styles.header}>
        <Typography variant="h4" component="h1">
          Seiten
        </Typography>
        <Button component={Link} to="/admin/pages/new" startIcon={<PlusIcon />}>
          Seite hinzufügen
        </Button>
      </Box>
      {error && (
        <Alert severity="error" sx={styles.error}>
          {error}
        </Alert>
      )}
      {pages.length === 0 ? (
        <Typography>Es gibt noch keine Seiten.</Typography>
      ) : (
        <TableContainer sx={styles.tableContainer}>
          <Table sx={styles.table}>
            <TableHead>
              <TableRow>
                <TableCell>Titel</TableCell>
                <TableCell>Slug</TableCell>
                <TableCell>Komponenten</TableCell>
                <TableCell align="right">Aktionen</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pages.map((page) => (
                <TableRow key={page.id} hover sx={styles.row} onClick={() => navigate(`/admin/pages/${page.id}`)}>
                  <TableCell>{page.title}</TableCell>
                  <TableCell>{page.slug}</TableCell>
                  <TableCell>{page.components.length}</TableCell>
                  <TableCell align="right" sx={styles.actions} onClick={(event) => event.stopPropagation()}>
                    <IconButton size="small" component={Link} to={`/admin/pages/${page.id}`} aria-label={`${page.title} bearbeiten`}>
                      <PencilSimpleIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      disabled={page.slug === START_SLUG}
                      onClick={() => setPageToDelete(page)}
                      aria-label={`${page.title} löschen`}
                    >
                      <TrashIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {pageToDelete && (
        <ConfirmDialog
          title={`„${pageToDelete.title}“ löschen?`}
          text={`Die Seite unter ${pageToDelete.slug} und ihr Inhalt werden endgültig gelöscht.`}
          confirmLabel="Löschen"
          onConfirm={() => handleDelete(pageToDelete)}
          onCancel={() => setPageToDelete(null)}
        />
      )}
    </>
  )
}

const styles = {
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
    mb: 3,
  },
  error: { mb: 2 },
  tableContainer: {
    border: 2,
    borderColor: 'black.main',
    bgcolor: 'white.main',
    boxShadow: offsetLayer,
  },
  table: {
    '& .MuiTableCell-root': {
      px: { xs: 1, md: 2 },
      py: 1,
      border: 1,
      borderColor: 'black.main',
    },
    '& .MuiTableCell-head': {
      py: 1.5,
      bgcolor: 'black.main',
      color: 'white.main',
      fontWeight: 700,
    },
    '& tr > :first-of-type': { borderLeft: 0 },
    '& tr > :last-of-type': { borderRight: 0 },
    '& thead .MuiTableCell-root': { borderTop: 0 },
    '& tbody tr:last-of-type .MuiTableCell-root': { borderBottom: 0 },
  },
  row: { cursor: 'pointer' },
  actions: {
    cursor: 'default',
    width: '1%',
    whiteSpace: 'nowrap',
  },
} satisfies Record<string, SxProps<Theme>>
