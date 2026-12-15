import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// API routes served by the backend. In development, `npm start` forwards these
// to a backend running locally so the relative URLs in src/ still work.
const apiRoutes = ['/auth', '/login', '/register', '/logout', '/password', '/username',
  '/following', '/headline', '/display', '/email', '/dob', '/zipcode', '/phone',
  '/avatar', '/article']

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // makes the site installable (manifest) and cached for fast loads (service worker)
    VitePWA({
      registerType: 'autoUpdate', // installed copies pick up new deploys on their own
      includeAssets: ['apple-touch-icon.png', 'vite.svg'],
      manifest: {
        name: 'Social Network',
        short_name: 'Social',
        description: 'Post, comment and keep up with your friends.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#2a1060',
        background_color: '#f1ecff',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // only the site's own files are cached; API calls always go to the network
        // so posts and login state are never stale. page loads for API paths (like the
        // Google sign-in link) must also skip the cached index.html.
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [new RegExp(`^(${apiRoutes.join('|')})`)],
      },
    }),
  ],
  base: '/',

  server: {
    proxy: Object.fromEntries(apiRoutes.map((route) => [route, 'http://localhost:3000'])),
  },

  test: {
    include: ['src/**/*.spec.{js,jsx}'], // spec/ holds the backend's jasmine tests
    coverage: {
      provider: 'v8',                // use the installed coverage provider
      reporter: ['text', 'html'],    // HTML report = open in browser
      reportsDirectory: './coverage' // directory where reports go
    },
  },
})
