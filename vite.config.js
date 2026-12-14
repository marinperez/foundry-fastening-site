import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps every asset path relative, so the site works from a GitHub Pages subfolder.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
