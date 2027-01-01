import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// Keep the standalone HTML labs usable both offline and under a hosted subpath.
function labs(): Plugin {
  const pages = new Map([
    [
      'block-lab/index.html',
      () =>
        readFileSync(new URL('../../block-lab/index.html', import.meta.url), 'utf8')
          .replace('./favicon.svg', '../favicon.svg')
          .replaceAll('../interaction-lab/index.html#', '../interaction-lab/#')
          .replace(
            '/* hosted-experiments */',
            "{ name: '单通道卷积', url: '../convolution.html' },",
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
  function hosted(source: string, script: string) {
    // Both offline documents omit the optional head/body tags. Give Vite an explicit
    // head so its development runtime is loaded before the navigation module.
    return source
      .replace('<html lang="zh-CN">', '<html lang="zh-CN"><head>')
      .replace('</html>', '</body></html>')
      .replace(
        '<header>',
        `
      <style>
        header > .brand, header > .row { display: none }
        header { height:auto; min-height:56px; background:#f5f7fc }
        header nav button { height:52px }
        @media(max-width:760px){
          header:has(#reset) { padding:0; gap:0; flex-wrap:nowrap }
          header #reset { order:4; font-size:0; border:0; min-width:44px; padding:0; background:transparent }
          header #reset:before { content:'↺'; font-size:21px }
        }
      </style>
      </head><body>
      <div id="lab-nav" data-base="../"></div>
      <script type="module" src="../${script}"></script>
      <header>`,
      )
  }
  return {
    name: 'tensorarium-labs',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0]?.slice(1) ?? ''
        const page = pages.get(!path || path.endsWith('/') ? path + 'index.html' : path)
        if (!page) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        server
          .transformIndexHtml(req.url!, hosted(page(), 'src/site/lab-nav.tsx'))
          .then((html) => res.end(html))
          .catch(next)
      })
    },
    generateBundle(_, bundle) {
      const nav = Object.values(bundle).find(
        (file) => file.type === 'chunk' && file.name === 'lab-nav',
      )
      if (!nav) throw new Error('Missing navigation entry')
      for (const [fileName, read] of pages)
        this.emitFile({ type: 'asset', fileName, source: hosted(read(), nav.fileName) })
    },
  }
}
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), labs()],
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        convolution: 'convolution.html',
        'lab-nav': 'src/site/lab-nav.tsx',
      },
    },
  },
})
