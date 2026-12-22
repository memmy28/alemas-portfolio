import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { createApi } from './server/api.ts'
import { getPasswordHash } from './server/password.ts'

const cmsApi = (): Plugin => ({
  name: 'cms-api',
  configureServer(server) {
    server.middlewares.use(createApi({ dataFile: 'data/pages.json', getPasswordHash, secureCookies: false }))
  },
})

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react(), cmsApi()],
})
