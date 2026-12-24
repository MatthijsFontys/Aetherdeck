/**
 * A character is drawn as separate SVG parts that share one coordinate system.
 * Each part names the area it covers and the joint it turns around, so the
 * battlefield can rebuild the character and tween every part on its own.
 */
export interface Part {
  name: string
  /** Area this part covers: x, y, width, height. */
  box: [number, number, number, number]
  /** Joint the part rotates and scales around. */
  pivot: [number, number]
  /** Moves along with this part, and is drawn on top of it. */
  parent?: string
  hidden?: boolean
  svg: string
}

export interface RigArt {
  /** Texture pixels per drawing unit. Detailed characters are drawn larger, so they need fewer. */
  textureScale: number
  /** Where the feet touch the ground. */
  origin: [number, number]
  defs: string
  /** Ordered from back to front. */
  parts: Part[]
}

export function partSvg(rig: RigArt, part: Part, scale: number): string {
  const [x, y, w, h] = part.box
  return svg(`${x} ${y} ${w} ${h}`, w * scale, h * scale, rig.defs, part.svg)
}

export interface Place {
  x: number
  y: number
  w: number
  h: number
}

const SHEET_WIDTH = 2048
/** Keeps parts from touching each other. */
const SHEET_GAP = 2

export interface Sheet {
  svg: string
  /** Where each picture is, in the same order. */
  places: Place[]
}

/**
 * Puts pictures of these sizes in rows on one sheet.
 * One SVG document per part would be some 700 of them. That made the game start slowly, and
 * Chrome crashes when one tab has seen more than about 2000, so after a few reloads.
 */
function sheet(sizes: [number, number][], defs: string, draw: (place: Place, i: number) => string): Sheet {
  let [x, y, row, width] = [0, 0, 0, 0]
  const places = sizes.map(([w, h]) => {
    if (x && x + w > SHEET_WIDTH) [x, y, row] = [0, y + row + SHEET_GAP, 0]
    const place = { x, y, w, h }
    x += w + SHEET_GAP
    row = Math.max(row, h)
    width = Math.max(width, x)
    return place
  })
  return { svg: svg(`0 0 ${width} ${y + row}`, width, y + row, defs, places.map(draw).join('')), places }
}

/** All parts of a character. They share its colours, so different things in it need different ids. */
export function partSheet({ defs, parts, textureScale }: RigArt): Sheet {
  const sizes = parts.map(({ box }): [number, number] => [Math.ceil(box[2] * textureScale), Math.ceil(box[3] * textureScale)])
  return sheet(sizes, defs, ({ x, y, w, h }, i) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${parts[i].box.join(' ')}">${parts[i].svg}</svg>`)
}

/** Loose pictures together. Each keeps its own colours, also when two of them use the same id. */
export function svgSheet(sources: string[]): Sheet {
  const sizes = sources.map((source): [number, number] => {
    const [, w, h] = source.match(/^<svg [^>]*width="(\d+)" height="(\d+)"/)!
    return [Number(w), Number(h)]
  })
  return sheet(sizes, '', ({ x, y }, i) => sources[i].replace('<svg ', `<svg x="${x}" y="${y}" `).replace(/( id="|url\(#|href="#)/g, `$1s${i}-`))
}

export function svg(viewBox: string, width: number, height: number, defs: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${Math.ceil(width)}" height="${Math.ceil(height)}"><defs>${defs}</defs>${body}</svg>`
}

export function gradient(id: string, stops: [number, string][], dir: 'v' | 'h' | 'd' = 'v'): string {
  const to = dir === 'v' ? 'x2="0" y2="1"' : dir === 'h' ? 'x2="1" y2="0"' : 'x2="1" y2="1"'
  return `<linearGradient id="${id}" x1="0" y1="0" ${to}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
}

export function radial(id: string, stops: [number, string, number?][], at = 'cx="0.5" cy="0.5" r="0.5"'): string {
  return `<radialGradient id="${id}" ${at}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`
}

/** Five-pointed star with soft corners. */
export function star(cx: number, cy: number, r: number, attrs: string): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 ? r * 0.5 : r
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`
  })
  return `<polygon points="${pts.join(' ')}" ${attrs}/>`
}

// ---------------------------------------------------------------- richer shading

let clips = 0

/** A closed shape with shading painted inside it and a thin outline on top. */
export function shaded(d: string, fill: string, ink: string, inside = '', width = 5): string {
  const id = `c${clips++}`
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inside}</g><path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-linejoin="round"/>`
}

/** Curved stroke that is thick in the middle and pointed at both ends, like a pen line. */
export function nib(from: [number, number], bend: [number, number], to: [number, number], width: number, color: string, opacity = 1): string {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const len = Math.hypot(dx, dy) || 1
  const nx = (-dy / len) * width
  const ny = (dx / len) * width
  const n = (v: number) => v.toFixed(1)
  return `<path d="M${from} Q${n(bend[0] + nx)} ${n(bend[1] + ny)} ${to} Q${n(bend[0] - nx)} ${n(bend[1] - ny)} ${from}Z" fill="${color}" opacity="${opacity}"/>`
}

/** Shadow or light patch. Soft patches need the `soft` filter from `softFilter`. */
export function patch(d: string, color: string, opacity: number, soft = false): string {
  return `<path d="${d}" fill="${color}" opacity="${opacity}"${soft ? ' filter="url(#soft)"' : ''}/>`
}

export const softFilter = (blur: number) =>
  `<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${blur}"/></filter>`
