import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages: served at https://<user>.github.io/x-clone/
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES_BASE || '/x-clone/'
})
