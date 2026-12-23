// Renders a piece of art so that mistakes stand out, and lints what can be measured.
//   npm run art -- <name> [--zoom x,y,w,h]
// <name> is a file in src/art. Every run is kept in art-checks/<name>/<number>, with a copy of the
// source, so a worse version can be rolled back.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { openBrowser } from './shared.mjs'
import * as inPage from './page.mjs'

const [name, ...flags] = process.argv.slice(2)
const source = `src/art/${name}.ts`
if (!name || !existsSync(source)) {
  console.error(`Usage: npm run art -- <name> [--zoom x,y,w,h]\nNo file "${source}".`)
  process.exit(2)
}
const zoomFlag = flags.indexOf('--zoom')
const zoom = zoomFlag >= 0 ? flags[zoomFlag + 1].split(',').map(Number) : null

// ---- load the art through Vite, so TypeScript and imports just work
// (with its own cache, so it never gets in the way of the dev server or another check)
const cacheDir = join(tmpdir(), `art-check-${process.pid}`)
const vite = await createServer({ cacheDir, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
let art
try {
  const module = await vite.ssrLoadModule(`/${source}`)
  const { partSvg } = await vite.ssrLoadModule('/src/art/rig.ts')
  const values = Object.values(module)
  const rig = values.find((v) => v?.parts && v?.origin)
  const layers = values.find((v) => Array.isArray(v) && v[0]?.svg)
  if (rig) {
    const density = Math.max(1.5, 1400 / Math.max(...rig.parts.map((p) => p.box[1] + p.box[3])))
    art = { kind: 'rig', origin: rig.origin, parts: rig.parts.map((p) => ({ ...p, svg: partSvg(rig, p, density) })) }
  } else if (layers) {
    art = { kind: 'rig', layers: true, origin: [0, 0], parts: layers.map((l) => ({ name: l.name, box: [l.x, l.y, l.w, l.h], pivot: [l.x + l.w / 2, l.y + l.h], svg: l.svg })) }
  } else {
    const sheets = values.filter((v) => v && typeof v === 'object').flatMap((v) => Object.entries(v)).filter(([, v]) => typeof v === 'string')
    if (!sheets.length) throw new Error(`${source} exports no rig, layers or named SVGs`)
    art = { kind: 'sheet', items: sheets }
  }
} finally {
  await vite.close()
  rmSync(cacheDir, { recursive: true, force: true })
}

// ---- output folder
const root = join('art-checks', name)
mkdirSync(root, { recursive: true })
const runs = readdirSync(root).filter((d) => /^\d+$/.test(d)).sort()
const previous = runs.at(-1)
const run = String(Number(previous ?? 0) + 1).padStart(2, '0')
const out = join(root, run)
mkdirSync(out)
copyFileSync(source, join(out, 'source.ts'))

const references = JSON.parse(readFileSync('tools/art/references.json', 'utf8'))
const ref = references[name]
const dataUrl = (file) => `data:image/png;base64,${readFileSync(file).toString('base64')}`
const before = previous && existsSync(join(root, previous, 'plain.png')) ? dataUrl(join(root, previous, 'plain.png')) : null

const browser = await openBrowser()
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: Object.values(inPage).map(String).join('\n') })
  const result = await page.evaluate(
    ([a, r, z, b]) => inspect(a, r, z, b), // eslint-disable-line no-undef
    [art, ref && { ...ref, image: dataUrl(ref.file) }, zoom, before],
  )
  for (const [file, url] of Object.entries(result.images)) writeFileSync(join(out, `${file}.png`), Buffer.from(url.split(',')[1], 'base64'))

  const score = result.score == null ? '' : `match with reference: ${result.score.toFixed(1)}/100`
  const oldScore = previous && existsSync(join(root, previous, 'score.txt')) ? readFileSync(join(root, previous, 'score.txt'), 'utf8') : ''
  writeFileSync(join(out, 'score.txt'), score)
  console.log(`Run ${run} of ${name}${score && ` - ${score}`}${oldScore && ` (previous run: ${oldScore.replace(/.*: /, '')})`}`)
  console.log(`Pictures in ${out.replaceAll('\\', '/')}: ${Object.keys(result.images).join(', ')}`)
  for (const level of ['ERROR', 'CHECK']) for (const line of result.lint.filter((l) => l.level === level)) console.log(`${level} ${line.text}`)
  if (!result.lint.length) console.log('Lint found nothing. That does not mean it looks right: look at the pictures.')
  if (result.lint.some((l) => l.level === 'ERROR')) process.exitCode = 1
} finally {
  await browser.close()
}
