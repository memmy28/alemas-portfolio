import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import MuiLink from '@mui/material/Link'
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
import { Link, useLoaderData, useRevalidator } from 'react-router'
import { api } from '../cms/api'
import type { Page } from '../cms/types'
import { ConfirmDialog } from './ConfirmDialog'

export function PagesPage() {
  const pages = useLoaderData<Page[]>()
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
          Pages
        </Typography>
        <Button component={Link} to="/admin/pages/new" variant="contained" startIcon={<PlusIcon />}>
          Add page
        </Button>
      </Box>
      {error && (
        <Alert severity="error" sx={styles.error}>
          {error}
        </Alert>
      )}
      {pages.length === 0 ? (
        <Typography>There are no pages yet.</Typography>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Slug</TableCell>
                <TableCell>Components</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pages.map((page) => (
                <TableRow key={page.id}>
                  <TableCell>
                    <MuiLink component={Link} to={`/admin/pages/${page.id}`}>
                      {page.title}
                    </MuiLink>
                  </TableCell>
                  <TableCell>{page.slug}</TableCell>
                  <TableCell>{page.components.length}</TableCell>
                  <TableCell align="right" sx={styles.actions}>
                    <IconButton component={Link} to={`/admin/pages/${page.id}`} aria-label={`Edit ${page.title}`}>
                      <PencilSimpleIcon />
                    </IconButton>
                    <IconButton onClick={() => setPageToDelete(page)} aria-label={`Delete ${page.title}`}>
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
          title={`Delete "${pageToDelete.title}"?`}
          text={`The page at ${pageToDelete.slug} and its content will be gone for good.`}
          confirmLabel="Delete"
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
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
    mb: 3,
  },
  error: { mb: 2 },
  actions: { whiteSpace: 'nowrap' },
} satisfies Record<string, SxProps<Theme>>
