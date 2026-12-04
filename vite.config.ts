import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { detectApi } from './server/vite-plugin.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // ROBOFLOW_API_KEY is read server-side only (no VITE_ prefix, so it is never bundled).
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), detectApi(env.ROBOFLOW_API_KEY)],
  }
})
