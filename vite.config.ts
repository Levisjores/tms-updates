import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  // Important pour les builds servis depuis un serveur simple (serve, IIS, Nginx static, etc.)
  // Évite les 404 d'assets et pages blanches en production
  base: './',
  //base: '/',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['images/logo_galaxie.png'],
      // Utiliser le manifest personnalisé dans public/manifest.json
      manifest: false,
      // Activer le service worker en mode développement aussi
      devOptions: {
        enabled: true,
        type: 'module'
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\./i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 // 24 heures
              }
            }
          },
          {
            urlPattern: /^https:\/\/.*\.(?:png|jpg|jpeg|svg|gif|webp)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 7 jours
              }
            }
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Optimisations de build
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Supprimer les console.log en production
        drop_debugger: true
      }
    },
    // Optimiser le chunk splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Séparer les dépendances lourdes
          'vendor': ['vue', 'vue-router', 'pinia'],
          'ui-vendors': ['@headlessui/vue', '@heroicons/vue', 'tailwindcss']
        }
      }
    },
    // Optimisation CSS
    cssCodeSplit: true,
    // Réduire la taille des assets
    reportCompressedSize: false,
    // Améliorer la cache
    sourcemap: false,
    // Réduire le bruit de build
    chunkSizeWarningLimit: 1000
  },
  server: {
    host: true,
    port: 5173
  },
  preview: {
    host: true,
    port: 5173
  }
})
