import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { useBeforeUnload, useBlocker, useLoaderData, useNavigate, useParams } from 'react-router'
import { api, ApiError } from '../cms/api'
import type { Page, PageComponent, PageInput } from '../cms/types'
import { parsePage, type PageErrors } from '../cms/validation'
import { componentNames, getDefinition, type ComponentName } from '../components/definitions'
import { ConfirmDialog } from './ConfirmDialog'

const emptyPage: PageInput = { title: '', slug: '', components: [] }

export function NewPage() {
  return <PageEditor key="new" />
}

export function EditPage() {
  const { id } = useParams()
  const page = useLoaderData<Page[]>().find((candidate) => candidate.id === id)
  return page ? <PageEditor key={page.id} page={page} /> : <Typography>This page does not exist.</Typography>
}

function createComponent(type: ComponentName) {
  const props = Object.fromEntries(Object.keys(getDefinition(type).fields).map((name) => [name, '']))
  return { id: crypto.randomUUID(), type, props } as PageComponent
}

function PageEditor({ page }: { page?: Page }) {
  const navigate = useNavigate()
  const [saved, setSaved] = useState<PageInput>(page ?? emptyPage)
  const [draft, setDraft] = useState<PageInput>(saved)
  const [errors, setErrors] = useState<PageErrors>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const hasChanges = JSON.stringify(draft) !== JSON.stringify(saved)
  const blocker = useBlocker(hasChanges)
  useBeforeUnload((event) => {
    if (hasChanges) event.preventDefault()
  })

  const setComponents = (components: PageComponent[]) => setDraft({ ...draft, components })

  function setProp(id: string, name: string, value: string) {
    setComponents(
      draft.components.map((component) =>
        component.id === id
          ? ({ ...component, props: { ...component.props, [name]: value } } as PageComponent)
          : component,
      ),
    )
  }

  function move(index: number, offset: number) {
    const components = [...draft.components]
    const [component] = components.splice(index, 1)
    components.splice(index + offset, 0, component)
    setComponents(components)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const result = parsePage(draft)
    if ('errors' in result) {
      setErrors(result.errors)
      setMessage('Please check the highlighted fields.')
      return
    }
    setBusy(true)
    setErrors({})
    setMessage('')
    try {
      const stored = await (page ? api.updatePage(page.id, result.page) : api.createPage(result.page))
      // Must be applied before navigating, or the "unsaved changes" check would step in.
      flushSync(() => {
        setSaved(stored)
        setDraft(stored)
      })
      if (!page) await navigate(`/admin/pages/${stored.id}`, { replace: true })
    } catch (cause) {
      const error = cause as ApiError
      setErrors(error.errors ?? {})
      setMessage(
        error.status === 401
          ? 'Your login has expired. Log in again in a second tab, then save here.'
          : error.message,
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Box component="form" noValidate onSubmit={handleSubmit}>
      <Box component="fieldset" disabled={busy} sx={styles.fieldset}>
        <Box sx={styles.header}>
          <Typography variant="h4" component="h1">
            {page ? 'Edit page' : 'New page'}
          </Typography>
          <Box sx={styles.headerActions}>
            {page && (
              <Button href={saved.slug} target="_blank">
                View
              </Button>
            )}
            <Button type="submit" variant="contained" disabled={busy || !hasChanges}>
              {page && !hasChanges ? 'Saved' : 'Save'}
            </Button>
          </Box>
        </Box>
        {message && <Alert severity="error">{message}</Alert>}
        {errors.components && <Alert severity="error">{errors.components}</Alert>}

        <TextField
          label="Title"
          required
          value={draft.title}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          error={!!errors.title}
          helperText={errors.title ?? 'Shown in the browser tab.'}
        />
        <TextField
          label="Slug"
          required
          value={draft.slug}
          onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
          error={!!errors.slug}
          helperText={errors.slug ?? 'The address of the page, for example /projekte. Use / for the home page.'}
        />

        <Typography variant="h6" component="h2">
          Components
        </Typography>
        {draft.components.length === 0 && <Typography>This page is empty. Add a component below.</Typography>}
        {draft.components.map((component, index) => {
          const { label, fields } = getDefinition(component.type)
          const props: Record<string, string> = component.props
          return (
            <Paper key={component.id} variant="outlined" sx={styles.component}>
              <Box sx={styles.componentHeader}>
                <Typography sx={styles.componentLabel}>{label}</Typography>
                <IconButton disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${label} up`}>
                  <ArrowUpIcon />
                </IconButton>
                <IconButton
                  disabled={index === draft.components.length - 1}
                  onClick={() => move(index, 1)}
                  aria-label={`Move ${label} down`}
                >
                  <ArrowDownIcon />
                </IconButton>
                <IconButton
                  onClick={() => setComponents(draft.components.filter(({ id }) => id !== component.id))}
                  aria-label={`Remove ${label}`}
                >
                  <TrashIcon />
                </IconButton>
              </Box>
              {Object.entries(fields).map(([name, field]) => (
                <TextField
                  key={name}
                  label={field.label}
                  required={field.required}
                  multiline={field.type === 'multiline'}
                  value={props[name] ?? ''}
                  onChange={(event) => setProp(component.id, name, event.target.value)}
                  error={!!errors[`${component.id}.${name}`]}
                  helperText={errors[`${component.id}.${name}`]}
                />
              ))}
            </Paper>
          )
        })}
        <Box sx={styles.addButtons}>
          {componentNames.map((name) => (
            <Button
              key={name}
              variant="outlined"
              startIcon={<PlusIcon />}
              onClick={() => setComponents([...draft.components, createComponent(name)])}
            >
              Add {getDefinition(name).label}
            </Button>
          ))}
        </Box>
      </Box>
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="Discard changes?"
          text="This page has changes that are not saved yet."
          confirmLabel="Discard"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
    </Box>
  )
}

const styles = {
  fieldset: {
    border: 0,
    p: 0,
    m: 0,
    minWidth: 0,
    display: 'grid',
    gap: 3,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
  },
  headerActions: {
    display: 'flex',
    gap: 1,
  },
  component: {
    p: 2,
    display: 'grid',
    gap: 2,
  },
  componentHeader: {
    display: 'flex',
    alignItems: 'center',
  },
  componentLabel: {
    flexGrow: 1,
    fontWeight: 700,
  },
  addButtons: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
  },
} satisfies Record<string, SxProps<Theme>>
