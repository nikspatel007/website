import { defineConfig, type Plugin } from 'vite'
import { existsSync, readFileSync, statSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// Serve generated Markdown and article pages in development using the same
// artifacts as the production build. Only allow the known personal surface.
function personalContentPreview(): Plugin {
  const root = path.resolve(__dirname, '.personal-preview')
  const endpoints = new Set([
    '/', '/index.html', '/index.md', '/llms.txt', '/llms-full.txt', '/content.json', '/feed.xml', '/sitemap.xml', '/robots.txt',
    '/kite.webp', '/news.woff2', '/sans.woff2', '/credits.txt', '/tokens.css', '/style.css', '/navigation.css',
    '/film.css', '/film.js', '/entry.css', '/study.css', '/study.js', '/kite-motion.js', '/entry.js', '/copy.js', '/contact.js',
  ])
  const types: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.md': 'text/markdown; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
  }
  return {
    name: 'personal-content-preview',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url || '/', 'http://localhost').pathname
        if (/^\/(?:writing|lens|pursuits|work|contact)$/.test(pathname) || /^\/writing\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pathname)) {
          res.statusCode = 302
          res.setHeader('Location', pathname + '/')
          res.end()
          return
        }
        const section = /^\/(?:lens|pursuits|work|contact)\/(?:index\.html|[a-z0-9-]+\.md)?$/.test(pathname)
        if (!endpoints.has(pathname) && !section && !/^\/writing\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?(?:index\.(?:html|md))?$/.test(pathname)) return next()
        const filename = path.join(root, pathname.endsWith('/') ? pathname + 'index.html' : pathname)
        if (!filename.startsWith(root + path.sep) || !existsSync(filename) || !statSync(filename).isFile()) return next()
        const type = types[path.extname(filename)]
        if (!type) return next()
        res.setHeader('Content-Type', type)
        res.end(readFileSync(filename))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [personalContentPreview(), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'framer-motion': ['framer-motion'],
          'radix-ui': [
            '@radix-ui/react-accordion',
            '@radix-ui/react-dialog',
            '@radix-ui/react-separator',
          ],
        },
      },
    },
  },
})

