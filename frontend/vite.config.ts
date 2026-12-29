import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig(({ isSsrBuild, isPreview }) => {
  return {
    appType: isPreview ? 'mpa' : 'spa',
    plugins: [
      react(),
      {
        name: 'static-page-preview',
        configurePreviewServer(server) {
          // Mirror directory redirects and the custom error page on the static host.
          server.middlewares.use((req, res, next) => {
            if (!req.url) return next()
            const { pathname, search } = new URL(req.url, 'http://localhost')
            const clean = pathname.replace(/\/index\.html$/, '/').replace(/^\/(projects|contact)$/, '/$1/')
            if (clean !== pathname && ['/', '/projects/', '/contact/'].includes(clean)) {
              res.writeHead(301, { Location: clean + search }).end()
              return
            }
            if (pathname.endsWith('/')) req.url = pathname + 'index.html' + search
            next()
          })
          return () => {
            server.middlewares.use((_req, res) => {
              res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
              res.end(readFileSync(join(server.config.build.outDir, '404.html')))
            })
          }
        },
      },
    ],
    build: isSsrBuild
      ? { copyPublicDir: false }
      : {
          rollupOptions: {
            output: {
              manualChunks(id: string) {
                if (id.endsWith('/three/build/three.core.js')) return 'three-core'
              },
            },
          },
        },
  }
})
