export type StopKind = 'start' | 'battle' | 'elite' | 'treasure' | 'shop' | 'mystery' | 'relic' | 'boss'

export interface Stop {
  id: number
  /** 0 is the start, the last row is the boss, or the big relic of the first map. */
  row: number
  lane: number
  kind: StopKind
  /** Place on the stage. */
  x: number
  y: number
  /** Stops you can go to from here. */
  next: number[]
}

export interface RunMap {
  stops: Stop[]
  /** Side of the map the river is on. */
  river: Side
  decor: Decor[]
}

export type Side = 'left' | 'right'

/** A tree, ruin or other drawing in the landscape, standing on x, y. */
export interface Decor {
  name: string
  x: number
  y: number
  scale: number
}

/** Rows with stops between the start and the last one. */
const ROWS = 5
export const LAST_ROW = ROWS + 1
const LANES = 5
const WALKS = 6

const between = (min: number, max: number) => min + Math.random() * (max - min)
const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]

/** Always a new map: other paths, other stops and another landscape. `end` is what waits at the top. */
export function createMap(end: 'relic' | 'boss'): RunMap {
  const stops = layBalancedPaths()
  stops.at(-1)!.kind = end
  chooseKinds(stops)
  if (import.meta.env.DEV) {
    // To try something out: /?only=mystery makes every stop before the last a mystery. Works for every kind of stop.
    const only = new URLSearchParams(location.search).get('only') as StopKind | null
    if (only) for (const stop of stops) if (stop.row > 0 && stop.row < LAST_ROW) stop.kind = only
  }
  const river = pick(['left', 'right'] as const)
  return { stops, river, decor: decorate(stops, river) }
}

// ---------------------------------------------------------------- paths

/** Uses the whole width of the paper: both outer lanes, and both sides in every row in between. */
function isBalanced(stops: Stop[]) {
  const middle = stops.filter((s) => s.row > 0 && s.row < LAST_ROW)
  const offset = middle.reduce((sum, s) => sum + s.lane - 2, 0) / middle.length
  const rows = Array.from({ length: ROWS }, (_, i) => middle.filter((s) => s.row === i + 1).map((s) => s.lane))
  return Math.abs(offset) <= 0.15 && [0, 4].every((lane) => middle.some((s) => s.lane === lane)) && rows.every((lanes) => Math.min(...lanes) < 2 && Math.max(...lanes) > 2)
}

function layBalancedPaths(): Stop[] {
  let stops = layPaths()
  for (let i = 0; i < 500 && !isBalanced(stops); i++) stops = layPaths()
  // Later walks have to go around earlier ones, which favours one side. Mirroring evens that out.
  if (Math.random() < 0.5) for (const stop of stops) Object.assign(stop, { lane: 4 - stop.lane, x: 1280 - stop.x })
  return stops
}

/** A few walks from bottom to top. Where they meet they share a stop, which gives forks and joins. */
function layPaths(): Stop[] {
  const start: Stop = { id: 0, row: 0, lane: 2, kind: 'start', x: 640, y: 674, next: [] }
  const stops = [start]
  const at = (row: number, lane: number) => {
    let stop = stops.find((s) => s.row === row && s.lane === lane)
    if (!stop) {
      stop = { id: stops.length, row, lane, kind: 'battle', x: 400 + lane * 120 + between(-12, 12), y: 662 - row * 70 + between(-4, 4), next: [] }
      stops.push(stop)
    }
    return stop
  }
  const link = (from: Stop, to: Stop) => {
    if (!from.next.includes(to.id)) from.next.push(to.id)
  }
  const crosses = (row: number, from: number, to: number) => {
    const other = stops.find((s) => s.row === row && s.lane === to)
    return from !== to && !!other?.next.some((id) => stops[id].lane === from)
  }

  for (let walk = 0; walk < WALKS; walk++) {
    // The first and last row stay near the middle, so every line to the start and the boss is clear.
    let here = at(1, walk < 3 ? 1 + walk : pick([1, 2, 3]))
    link(start, here)
    for (let row = 1; row < ROWS; row++) {
      const lanes = [here.lane - 1, here.lane, here.lane + 1].filter((lane) =>
        lane >= 0 && lane < LANES && !(row + 1 === ROWS && (lane < 1 || lane > 3)) && !crosses(row, here.lane, lane))
      // Mostly slanted steps: those give more forks, and their lines are easier to follow.
      const slanted = lanes.filter((lane) => lane !== here.lane)
      const next = at(row + 1, pick(slanted.length && Math.random() < 0.8 ? slanted : lanes))
      link(here, next)
      here = next
    }
  }
  const boss: Stop = { id: stops.length, row: LAST_ROW, lane: 2, kind: 'boss', x: 640, y: 190, next: [] }
  for (const stop of stops) if (stop.row === ROWS) stop.next.push(boss.id)
  return [...stops, boss]
}

// ---------------------------------------------------------------- what is at every stop

const isFight = (kind: StopKind) => kind === 'battle' || kind === 'elite'

/** Tries many random maps and keeps the one that breaks the fewest rules. Nearly always that is none. */
function chooseKinds(stops: Stop[]) {
  const middle = stops.filter((s) => s.row > 1 && s.row < LAST_ROW)
  let best: StopKind[] = []
  let fewest = Infinity
  for (let i = 0; i < 3000 && fewest > 0; i++) {
    for (const stop of middle) stop.kind = pick(['battle', 'battle', 'elite', 'shop', 'treasure', 'mystery'])
    const broken = brokenRules(stops, middle)
    if (broken < fewest) {
      fewest = broken
      best = middle.map((s) => s.kind)
    }
  }
  middle.forEach((stop, i) => (stop.kind = best[i]))
}

function brokenRules(stops: Stop[], middle: Stop[]): number {
  let broken = 0
  const count = (kind: StopKind) => middle.filter((s) => s.kind === kind).length
  for (const kind of ['elite', 'shop', 'treasure', 'mystery'] as const) if (!count(kind)) broken += 2
  if (count('treasure') > 2) broken++
  if (count('elite') > 2) broken++
  for (const stop of middle) if (stop.kind === 'elite' && stop.row < 3) broken++ // no hard fight with a fresh deck
  for (const stop of stops) {
    const next = stop.next.map((id) => stops[id])
    // The same thing twice in a row is dull, and so is a fork with the same thing on both sides.
    if (stop.kind !== 'battle') broken += next.filter((s) => s.kind === stop.kind).length
    if (stop.row > 0) broken += next.length - new Set(next.map((s) => s.kind)).size
  }
  // No path skips the fighting, none is only fighting, and there is always a way around the elite.
  const all = paths(stops)
  if (all.every((path) => path.some((s) => s.kind === 'elite'))) broken++
  for (const path of all) {
    const fights = path.filter((s) => isFight(s.kind)).length
    if (fights < 2 || fights > 3) broken++
  }
  return broken
}

/** Every way to walk from the start to the boss. */
export function paths(stops: Stop[], from = stops[0]): Stop[][] {
  return from.next.length ? from.next.flatMap((id) => paths(stops, stops[id]).map((rest) => [from, ...rest])) : [[from]]
}

// ---------------------------------------------------------------- landscape

/**
 * Left and right edge of the water, every 15 units down from y = 300. Measured from the drawings in
 * art/map-scene.ts. On the right, the wide rows are the cliff with the waterfall.
 */
const WATER: Record<Side, [number, number][]> = {
  left: [[147, 152], [140, 157], [178, 221], [236, 279], [275, 311], [300, 326], [303, 329], [285, 321], [241, 306], [201, 269], [170, 229], [157, 198], [151, 190], [151, 192], [158, 213], [177, 243], [203, 277], [231, 302], [260, 316], [274, 324], [278, 328], [272, 327], [256, 320], [246, 306], [241, 300]],
  right: [[1166, 1169], [1110, 1153], [1080, 1113], [1035, 1185], [1020, 1186], [1011, 1188], [1002, 1189], [1000, 1184], [971, 1046], [947, 998], [936, 976], [936, 978], [948, 1007], [970, 1063], [1013, 1103], [1060, 1129], [1091, 1141], [1101, 1147], [1100, 1147], [1081, 1143], [1051, 1127], [1026, 1102], [1002, 1078], [988, 1054], [980, 1039]],
}

/** Width and height of the drawings in art/map-props.ts. */
const SIZES: Record<string, [number, number]> = {
  ruinArch: [90, 80], ruinWall: [90, 60], ruinColumns: [84, 84], ruinTower: [100, 110], trees: [90, 80], pines: [80, 84], pine: [36, 60],
  bushes: [80, 40], rocks: [50, 30], flowers: [50, 34], tent: [70, 54], signpost: [34, 50], mushrooms: [40, 34],
}
const LANDMARKS = ['ruinTower', 'ruinArch', 'ruinWall', 'ruinColumns', 'tent']
const NATURE = ['trees', 'trees', 'pines', 'pines', 'pine', 'pine', 'bushes', 'bushes', 'rocks', 'flowers', 'flowers', 'mushrooms', 'signpost']

function decorate(stops: Stop[], river: Side): Decor[] {
  const decor: Decor[] = []
  const place = (name: string, left: number, right: number, top: number, bottom: number) => {
    for (let i = 0; i < 60; i++) {
      const y = between(top, bottom)
      const scale = 0.72 + ((y - 300) / 400) * 0.33 // smaller in the distance
      const half = (SIZES[name][0] * scale) / 2
      const height = SIZES[name][1] * scale
      const x = between(left + half, right - half)
      const clear = decor.every((d) => {
        const front = d.y > y ? d : { name, y, scale }
        const apart = (half + (SIZES[d.name][0] * d.scale) / 2) * 0.85
        // Next to each other, or far enough behind to stick out above the one in front.
        return Math.abs(d.x - x) > apart || Math.abs(d.y - y) > SIZES[front.name][1] * front.scale * 0.8
      })
      if (clear && !inWater(river, x, y, half, height) && !nearPath(stops, x, y - height / 2, Math.max(half, height / 2))) return void decor.push({ name, x, y, scale })
    }
  }
  const landmarks = [...LANDMARKS].sort(() => Math.random() - 0.5)
  for (const [i, [left, right]] of [[94, 336], [944, 1184]].entries()) {
    place(landmarks[i * 2], left, right, 370, 480)
    place(landmarks[i * 2 + 1], left, right, 510, 640)
    for (let n = 0; n < 11; n++) {
      const name = pick(NATURE)
      const enough = decor.filter((d) => d.name === name).length >= (name === 'signpost' ? 1 : 4)
      if (!enough) place(name, left, right, 335, 645)
    }
  }
  // Just a few small things on the bare paper between the paths.
  for (let n = 0; n < 5; n++) place(pick(['flowers', 'rocks', 'bushes', 'mushrooms', 'pine']), 350, 930, 330, 670)
  return decor.sort((a, b) => a.y - b.y)
}

/** Only the lower half counts: the top of a tree may stick out in front of the water behind it. */
function inWater(side: Side, x: number, y: number, half: number, height: number) {
  return WATER[side].some(([left, right], i) => {
    const row = 300 + i * 15
    return row > y - height * 0.5 && row < y + 14 && x + half > left - 2 && x - half < right + 2
  })
}

/** Seen from the middle of a drawing. */
function nearPath(stops: Stop[], x: number, y: number, radius: number) {
  const middle: [number, number] = [x, y]
  return stops.some((s) => Math.hypot(s.x - middle[0], s.y - middle[1]) < radius + 34 || s.next.some((id) => distance(middle, [s.x, s.y], [stops[id].x, stops[id].y]) < radius + 8))
}

/** From a point to the nearest place on a line. */
function distance([px, py]: [number, number], [ax, ay]: [number, number], [bx, by]: [number, number]) {
  const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)))
  return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay))
}
