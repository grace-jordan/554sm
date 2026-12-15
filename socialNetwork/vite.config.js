import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',

  test: {
    coverage: {
      provider: 'v8',                // use the installed coverage provider
      reporter: ['text', 'html'],    // HTML report = open in browser
      reportsDirectory: './coverage' // directory where reports go
    },
  },
})
