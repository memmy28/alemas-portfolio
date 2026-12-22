import { createBrowserRouter, redirect, RouterProvider } from 'react-router'
import { api } from './cms/api'
import { RouteError } from './cms/RouteError'
import { SitePage } from './cms/SitePage'

const router = createBrowserRouter([
  {
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      { path: '*', loader: api.getPages, Component: SitePage },
      {
        path: '/admin/login',
        lazy: { Component: async () => (await import('./admin/LoginPage')).LoginPage },
      },
      {
        path: '/admin',
        loader: async () => ((await api.getSession()).loggedIn ? null : redirect('/admin/login')),
        lazy: { Component: async () => (await import('./admin/AdminLayout')).AdminLayout },
        children: [
          { index: true, loader: () => redirect('/admin/pages') },
          {
            path: 'pages',
            loader: api.getPages,
            lazy: { Component: async () => (await import('./admin/PagesPage')).PagesPage },
          },
          {
            path: 'pages/new',
            lazy: { Component: async () => (await import('./admin/PageEditor')).NewPage },
          },
          {
            path: 'pages/:id',
            loader: api.getPages,
            lazy: { Component: async () => (await import('./admin/PageEditor')).EditPage },
          },
          {
            path: 'components',
            loader: api.getPages,
            lazy: { Component: async () => (await import('./admin/ComponentsPage')).ComponentsPage },
          },
          { path: '*', loader: () => redirect('/admin/pages') },
        ],
      },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
