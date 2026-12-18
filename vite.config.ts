import { pathToFileURL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  publicDir: isSsrBuild ? false : 'public',
  build: isSsrBuild
    ? {}
    : {
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'react-runtime',
                  test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                },
                { name: 'supabase', test: /[\\/]node_modules[\\/]@supabase[\\/]/ },
              ],
            },
          },
        },
      },
  plugins: [
    react(),
    !isSsrBuild && {
      name: 'storefront-first-paint',
      apply: 'build',
      async transformIndexHtml(html, { bundle }) {
        if (
          process.env.VERCEL_ENV === 'production' &&
          !(
            process.env.VITE_SUPABASE_URL &&
            (process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
              process.env.VITE_SUPABASE_ANON_KEY)
          )
        ) {
          throw Error('Production requires Supabase URL and public API key')
        }
        if (process.env.VERCEL_ENV === 'production') {
          html = html.replace(
            '</head>',
            `<script>
            window.indigoCatalog = fetch('/api/catalog', { credentials: 'omit', signal: AbortSignal.timeout?.(9000) }).catch(() => null)
          </script></head>`,
          )
        }
        const path = pathToFileURL('dist-ssr/prerender.js').href
        const { landing } = await import(path)
        // Inline the shared stylesheet so cold visits need no extra blocking requests.
        for (const asset of Object.values(bundle ?? {})) {
          if (asset.type === 'asset' && asset.fileName.endsWith('.css')) {
            html = html.replace(
              new RegExp('<link rel="stylesheet"[^>]+href="/' + asset.fileName + '"[^>]*>'),
              () => '<style>' + asset.source + '</style>',
            )
          }
        }
        return html.replace(
          '<div id="root"></div>',
          () =>
            '<div id="root"><template id="landing">' +
            landing +
            '</template>' +
            '<script>if(location.pathname==="/") {const t=document.getElementById("landing"); t.replaceWith(t.content)}</script></div>',
        )
      },
    },
    !isSsrBuild &&
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['favicon.svg'],
        manifest: {
          name: 'Indigo Accessories',
          short_name: 'Indigo',
          description: 'فروشگاه و پنل مدیریت اکسسوری‌های ایندیگو',
          lang: 'fa',
          dir: 'rtl',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait-primary',
          theme_color: '#f8f5ef',
          background_color: '#f8f5ef',
          categories: ['shopping', 'lifestyle'],
          icons: [
            {
              src: '/pwa-64x64.png',
              sizes: '64x64',
              type: 'image/png',
            },
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: '/maskable-icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'پنل مدیریت',
              short_name: 'مدیریت',
              description: 'ورود سریع به پنل مدیریت ایندیگو',
              url: '/admin',
            },
            {
              name: 'فروشگاه',
              short_name: 'فروشگاه',
              description: 'مشاهده محصولات ایندیگو',
              url: '/shop',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,png,jpg,jpeg,webp,svg,woff2}'],
          globIgnores: ['catalog/**', 'products/**', 'thumbs/**'],
          runtimeCaching: [
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin &&
                /^\/(catalog|products|thumbs)\/.+\.(jpg|webp)$/.test(url.pathname),
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'indigo-photos',
                expiration: { maxEntries: 96, maxAgeSeconds: 86400 * 30 },
              },
            },
          ],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
        },
      }),
  ],
}))
