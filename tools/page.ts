// Builds the page into dist/, or serves it while somebody works on it.
//
//   node tools/page.ts                        writes dist/, which any web server can hand out
//   node tools/page.ts --serve [port]         serves it, and builds it anew at each load
//   node tools/page.ts --serve --data FOLDER  the same, with the game's files out of a folder, so that nobody has to choose them. For tests only.

import { build, type BuildOptions } from 'esbuild'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const Root = fileURLToPath(new URL('..', import.meta.url))
const Page = join(Root, 'src/browser/page')
const NOTICE = `/* The engine of Red Alert (1996), Copyright 2025 Electronic Arts Inc., translated to TypeScript and changed.
   GNU General Public License v3 with additional terms: see LICENSE.md. Not made or supported by Electronic Arts. */`

const Settings = (data: string | null): BuildOptions => ({
  entryPoints: [join(Page, 'main.ts')], bundle: true, format: 'esm', target: 'es2022', legalComments: 'none', banner: { js: NOTICE },
  define: { DEVELOPMENT_DATA: JSON.stringify(data) },
})

/** Hands out the page, and the files of `data` under /data/, on this machine alone. */
export function Serve(port: number, data: string | null): Promise<Server> {
  const server = createServer(async (request, response) => {
    const Send = (type: string, body: string | Uint8Array): void => void response.writeHead(200, { 'content-type': type }).end(body)
    const path = decodeURIComponent(new URL(request.url!, 'http://localhost').pathname)
    const names = data === null ? [] : readdirSync(data)
    if (path === '/') return Send('text/html', readFileSync(join(Page, 'index.html')))
    if (path === '/LICENSE.md') return Send('text/plain', readFileSync(join(Root, 'LICENSE.md')))
    if (path === '/page.js') {
      const made = await build({ ...Settings(data && '/data/'), write: false, sourcemap: 'inline' })
      return Send('text/javascript', made.outputFiles![0]!.contents)
    }
    if (path === '/data/' && data !== null) return Send('application/json', JSON.stringify(names))
    if (path.startsWith('/data/') && names.includes(path.slice(6))) return Send('application/octet-stream', readFileSync(join(data!, path.slice(6))))
    response.writeHead(404).end()
  })
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)))
}

async function Write_Dist(): Promise<void> {
  const dist = join(Root, 'dist')
  rmSync(dist, { recursive: true, force: true })
  mkdirSync(dist)
  await build({ ...Settings(null), minifyWhitespace: true, minifySyntax: true, outfile: join(dist, 'page.js') })
  writeFileSync(join(dist, 'index.html'), readFileSync(join(Page, 'index.html')))
  cpSync(join(Root, 'LICENSE.md'), join(dist, 'LICENSE.md'))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { argv } = process
  const data = argv.indexOf('--data')
  const serve = argv.indexOf('--serve')
  if (serve === -1) await Write_Dist()
  else {
    const port = Number(argv[serve + 1]) || 8000
    await Serve(port, data === -1 ? null : argv[data + 1]!)
    console.log(`http://localhost:${port}/`)
  }
}
