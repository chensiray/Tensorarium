import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// Keep the standalone HTML labs usable both offline and under a hosted subpath.
function labs(): Plugin {
  const pages = new Map([
    [
      'index.html',
      () =>
        readFileSync(new URL('../../block-lab/index.html', import.meta.url), 'utf8')
          .replaceAll('../interaction-lab/index.html#', './interaction-lab/#')
          .replace('<title>', '<link rel="canonical" href="https://tensorarium.com/"><title>')
          .replace(
            '/* hosted-experiments */',
            "{ name: '单通道卷积', url: './convolution.html' },",
          ),
    ],
    [
      'interaction-lab/index.html',
      () =>
        readFileSync(new URL('../../interaction-lab/index.html', import.meta.url), 'utf8').replace(
          '../block-lab/favicon.svg',
          '../favicon.svg',
        ),
    ],
  ])
  return {
    name: 'tensorarium-labs',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0]?.slice(1) ?? ''
        const page = pages.get(!path || path.endsWith('/') ? path + 'index.html' : path)
        if (!page) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(page())
      })
    },
    generateBundle() {
      for (const [fileName, read] of pages)
        this.emitFile({ type: 'asset', fileName, source: read() })
    },
  }
}
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), labs()],
  build: { rollupOptions: { input: 'convolution.html' } },
})
