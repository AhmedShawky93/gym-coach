import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/gym-coach/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'ex/**/*.jpg'],
      manifest: {
        name: 'مدرّب الجيم — Gym Coach',
        short_name: 'مدرّب الجيم',
        description: 'دليل تمارين وخطط وتمرين أوفلاين بالكامل',
        lang: 'ar',
        dir: 'rtl',
        start_url: '/gym-coach/',
        scope: '/gym-coach/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#07070d',
        theme_color: '#07070d',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,jpg,png,svg,webmanifest}'],
        navigateFallback: '/gym-coach/index.html',
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        cleanupOutdatedCaches: true
      }
    })
  ]
})
