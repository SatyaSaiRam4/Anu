import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Local backend for `npm run dev`. /api and /ws are proxied so cookies stay first-party.
  const api = env.VITE_DEV_API || 'http://127.0.0.1:8000'
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const siteUrl = (env.VITE_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : '')).replace(/\/$/, '')
  return {
    devtools: { apply: 'serve' },
    plugins: [
      react(),
      tailwindcss(),
      {
        // Absolute site URL for link previews (WhatsApp needs absolute og:image URLs).
        // On Vercel this is filled in automatically from the production domain.
        name: 'site-url',
        transformIndexHtml: (html: string) =>
          html.replaceAll('__SITE_URL__', siteUrl),
      },
    ],
    server: {
      proxy: {
        '/api': { target: api, changeOrigin: true },
        '/ws': { target: api.replace(/^http/, 'ws'), ws: true, changeOrigin: true },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (id.includes('gsap')) return 'gsap'
              if (id.includes('framer-motion') || id.includes('motion-dom')) return 'motion'
              if (id.includes('react')) return 'react'
            }
          },
        },
      },
    },
  }
})
