import type { Page, PageInput } from './types'
import type { PageErrors } from './validation'

export class ApiError extends Error {
  status: number
  errors: PageErrors

  constructor(status: number, message: string, errors: PageErrors = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

async function request<Result>(method: string, path: string, body?: unknown): Promise<Result> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, 'Der Server ist nicht erreichbar.')
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new ApiError(response.status, data?.message ?? 'Der Server hat unerwartet geantwortet.', data?.errors)
  }
  return data
}

const pagePath = (id: string) => `/pages/${encodeURIComponent(id)}`

export const api = {
  getPages: () => request<Page[]>('GET', '/pages'),
  createPage: (page: PageInput) => request<Page>('POST', '/pages', page),
  updatePage: (id: string, page: PageInput) => request<Page>('PUT', pagePath(id), page),
  deletePage: (id: string) => request<object>('DELETE', pagePath(id)),
  getSession: () => request<{ loggedIn: boolean }>('GET', '/session'),
  login: (password: string) => request<object>('POST', '/login', { password }),
  logout: () => request<object>('POST', '/logout'),
}
