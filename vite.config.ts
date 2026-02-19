import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        VitePWA({
          registerType: 'autoUpdate',
          includeAssets: [
            'favicon.svg',
            'pwa-192.png',
            'pwa-512.png'
          ],
          manifest: {
            name: 'QuickShare',
            short_name: 'QuickShare',
            description: 'QuickShare - Real-time Sync',
            id: '/',
            start_url: '/',
            scope: '/',
            display: 'standalone',
            background_color: '#0b1220',
            theme_color: '#0ea5e9',
            icons: [
              {
                src: '/pwa-192.png',
                sizes: '192x192',
                type: 'image/png'
              },
              {
                src: '/pwa-512.png',
                sizes: '512x512',
                type: 'image/png'
              },
              {
                src: '/pwa-512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any maskable'
              }
            ]
          },
          workbox: {
            // SPA fallback when offline and navigating directly to a route
            navigateFallback: '/index.html',
            runtimeCaching: [
              {
                // Tailwind CDN (dev only usually, but safe to cache)
                urlPattern: /^https:\/\/cdn\.tailwindcss\.com\/.*$/i,
                handler: 'StaleWhileRevalidate',
                options: {
                  cacheName: 'tailwind-cdn',
                  expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 30 }
                }
              },
              {
                // Google Fonts stylesheets
                urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*$/i,
                handler: 'StaleWhileRevalidate',
                options: {
                  cacheName: 'google-fonts-styles',
                  expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }
                }
              },
              {
                // Google Fonts font files
                urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*$/i,
                handler: 'CacheFirst',
                options: {
                  cacheName: 'google-fonts-webfonts',
                  expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 }
                }
              },
              {
                // esm.sh CDN (only relevant if importmap is used at runtime)
                urlPattern: /^https:\/\/esm\.sh\/.*$/i,
                handler: 'StaleWhileRevalidate',
                options: {
                  cacheName: 'esm-sh',
                  expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 }
                }
              }
            ]
          },
          devOptions: {
            enabled: true
          }
        })
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
