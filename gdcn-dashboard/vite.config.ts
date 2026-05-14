import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
// Rolldown (Vite 8) does not always resolve es-toolkit's `exports` wildcard
// that Recharts uses (`import sortBy from 'es-toolkit/compat/sortBy'`).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'es-toolkit/compat/sortBy': path.resolve(
        __dirname,
        'node_modules/es-toolkit/compat/sortBy.mjs',
      ),
    },
  },
})
