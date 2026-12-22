// Vite plugin: after the build, write dist/sw.js from sw/sw.js with the list of files to keep offline and a
// build id made from their contents. Same files, same id; any change, new id and a fresh cache.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]))

/** @returns {import('vite').Plugin} */
export function serviceWorker() {
  let root = '.', outDir = 'dist'
  return {
    name: 'knot-service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const files = walk(outDir).map((p) => relative(outDir, p).split(sep).join('/')).filter((f) => f !== 'sw.js' && !f.endsWith('.map')).sort()
      const hash = createHash('sha256')
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)))
      const build = hash.digest('hex').slice(0, 12)
      const urls = ['./', ...files.filter((f) => f !== 'index.html')]
      const source = readFileSync(resolve(root, 'sw/sw.js'), 'utf8').replace('__BUILD__', build).replace('__FILES__', JSON.stringify(urls))
      writeFileSync(join(outDir, 'sw.js'), source)
      this.info?.(`sw.js: ${urls.length} files, build ${build}`)
    },
  }
}
