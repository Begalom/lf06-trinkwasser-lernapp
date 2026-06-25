import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// `base` is the GitHub Pages project path in production (so asset URLs resolve at
// https://<user>.github.io/lf06-trinkwasser-lernapp/), and "/" for local dev.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/lf06-trinkwasser-lernapp/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}))
