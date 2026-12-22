import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { ArrowDownIcon, ArrowSquareOutIcon, ArrowUpIcon, TrashIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Link, useBeforeUnload, useBlocker, useLoaderData, useNavigate, useParams } from 'react-router'
import { Button } from '../atoms/Button'
import { Card } from '../atoms/Card'
import { Dropdown } from '../atoms/Dropdown'
import { TextField } from '../atoms/TextField'
import { api, ApiError } from '../cms/api'
import type { Page, PageComponent, PageInput } from '../cms/types'
import { parsePage, START_SLUG, type PageErrors } from '../cms/validation'
import { componentNames, getDefinition, type ComponentName } from '../components/definitions'
import { pickCardColor, pickCardColors, type CardColor } from '../theme/cardColors'
import { ConfirmDialog } from './ConfirmDialog'

const emptyPage: PageInput = { title: '', slug: '', components: [] }

export function NewPage() {
  return <PageEditor key="new" />
}

export function EditPage() {
  const { id } = useParams()
  const page = useLoaderData<Page[]>().find((candidate) => candidate.id === id)
  return page ? <PageEditor key={page.id} page={page} /> : <Typography>Diese Seite gibt es nicht.</Typography>
}

function createComponent(type: ComponentName) {
  const props = Object.fromEntries(Object.keys(getDefinition(type).fields).map((name) => [name, '']))
  return { id: crypto.randomUUID(), type, props } as PageComponent
}

function PageEditor({ page }: { page?: Page }) {
  const navigate = useNavigate()
  const [saved, setSaved] = useState<PageInput>(page ?? emptyPage)
  const [draft, setDraft] = useState<PageInput>(saved)
  const [colors, setColors] = useState<Record<string, CardColor>>(() => {
    const picked = pickCardColors(saved.components.length)
    return Object.fromEntries(saved.components.map(({ id }, index) => [id, picked[index]]))
  })
  const [errors, setErrors] = useState<PageErrors>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const isStartPage = saved.slug === START_SLUG
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(saved)
  const blocker = useBlocker(hasChanges)
  useBeforeUnload((event) => {
    if (hasChanges) event.preventDefault()
  })

  const setComponents = (components: PageComponent[]) => setDraft({ ...draft, components })

  function addComponent(name: ComponentName) {
    const component = createComponent(name)
    const last = draft.components[draft.components.length - 1]
    setColors({ ...colors, [component.id]: pickCardColor(last && colors[last.id]) })
    setComponents([...draft.components, component])
  }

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
      setMessage('Bitte prüfe die markierten Felder.')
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
          ? 'Deine Anmeldung ist abgelaufen. Melde dich in einem zweiten Tab neu an und speichere dann hier.'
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
            {page ? 'Seite bearbeiten' : 'Neue Seite'}
          </Typography>
          <Box sx={styles.headerActions}>
            {page && (
              <Button color="secondary" href={saved.slug} target="_blank" endIcon={<ArrowSquareOutIcon />}>
                Ansehen
              </Button>
            )}
            <Button color="secondary" component={Link} to="/admin/pages">
              Abbrechen
            </Button>
            <Button type="submit" disabled={busy || !hasChanges}>
              {page && !hasChanges ? 'Gespeichert' : 'Speichern'}
            </Button>
          </Box>
        </Box>
        {message && <Alert severity="error">{message}</Alert>}
        {errors.components && <Alert severity="error">{errors.components}</Alert>}

        <Box sx={styles.pageFields}>
          <TextField
            label="Titel"
            required
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            error={!!errors.title}
            helperText={errors.title ?? 'Wird im Browser-Tab angezeigt.'}
          />
          <TextField
            label="Slug"
            required
            disabled={isStartPage}
            value={draft.slug}
            onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
            error={!!errors.slug}
            helperText={
              errors.slug ??
              (isStartPage
                ? 'Der Slug der Startseite kann nicht geändert werden.'
                : 'Die Adresse der Seite, zum Beispiel /projekte.')
            }
          />
        </Box>

        <Typography variant="h6" component="h2">
          Komponenten
        </Typography>
        {draft.components.length === 0 && <Typography>Diese Seite ist leer. Füge unten eine Komponente hinzu.</Typography>}
        {draft.components.map((component, index) => {
          const { label, fields } = getDefinition(component.type)
          const props: Record<string, string> = component.props
          return (
            <Card key={component.id} color={colors[component.id]}>
              <Box sx={styles.componentHeader}>
                <Typography sx={styles.componentLabel}>{label}</Typography>
                <IconButton
                  sx={styles.componentAction}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  aria-label={`${label} nach oben verschieben`}
                >
                  <ArrowUpIcon />
                </IconButton>
                <IconButton
                  sx={styles.componentAction}
                  disabled={index === draft.components.length - 1}
                  onClick={() => move(index, 1)}
                  aria-label={`${label} nach unten verschieben`}
                >
                  <ArrowDownIcon />
                </IconButton>
                <IconButton
                  sx={styles.componentAction}
                  onClick={() => setComponents(draft.components.filter(({ id }) => id !== component.id))}
                  aria-label={`${label} entfernen`}
                >
                  <TrashIcon />
                </IconButton>
              </Box>
              {Object.entries(fields).map(([name, field]) => (
                <TextField
                  key={name}
                  color={colors[component.id] === 'secondary' ? 'primary' : 'secondary'}
                  label={field.label}
                  required={field.required}
                  multiline={field.type === 'multiline'}
                  value={props[name] ?? ''}
                  onChange={(event) => setProp(component.id, name, event.target.value)}
                  error={!!errors[`${component.id}.${name}`]}
                  helperText={errors[`${component.id}.${name}`]}
                />
              ))}
            </Card>
          )
        })}
        <Dropdown
          label="Komponente hinzufügen"
          options={componentNames.map((name) => ({ value: name, label: getDefinition(name).label }))}
          onSelect={addComponent}
        />
      </Box>
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="Änderungen verwerfen?"
          text="Diese Seite hat Änderungen, die noch nicht gespeichert sind."
          confirmLabel="Verwerfen"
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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
  },
  headerActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
  },
  pageFields: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
    alignItems: 'start',
    gap: 3,
  },
  componentHeader: {
    display: 'flex',
    alignItems: 'center',
  },
  componentLabel: {
    flexGrow: 1,
    fontWeight: 700,
  },
  componentAction: {
    color: 'inherit',
    '&.Mui-disabled': { color: 'inherit', opacity: 0.4 },
  },
} satisfies Record<string, SxProps<Theme>>
