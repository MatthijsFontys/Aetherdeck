import { outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, star, svg } from './rig'

// The stops on the run map. Light comes from the upper right, shadows fall to the lower left.
// Only the loose crown is lit from the upper left, because the jellyfish it sits on is too.

type Point = [number, number]
type Stops = [number, string][]

/** Gradient from the lit upper right corner to the shaded lower left. */
const lit = (id: string, stops: Stops) => gradient(id, stops).replace('x1="0" y1="0" x2="0" y2="1"', 'x1=".85" y1=".1" x2=".15" y2=".9"')
const lift = (color: string, opacity = 0.4) =>
  `<filter id="lift" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="-1.4" dy="1.8" stdDeviation="0.9" flood-color="${color}" flood-opacity="${opacity}"/></filter>`

const round = (x: number, y: number, r: number, ry = r) => `M${x - r} ${y} a${r} ${ry} 0 1 1 ${r * 2} 0 a${r} ${ry} 0 1 1 ${-r * 2} 0Z`
const hoop = (x: number, y: number, r: number, stroke: string, width: number, opacity = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`
const sparkle = (x: number, y: number, r: number, color = '#fff3c4') =>
  `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q1.1 -1.8 7.6 0 Q1.1 1.8 0 10 Q-1.1 1.8 -7.6 0 Q-1.1 -1.8 0 -10Z" fill="${color}"/>`

/** Symmetrical shape from the points of its right half, top to bottom, as distances from the middle line. */
function mirrored(middle: number, half: string): string {
  const right = half.trim().split(/\s+/).map((p) => p.split(',') as [string, string])
  const left = right.filter(([dx]) => Number(dx)).reverse()
  return outline([...right.map(([dx, y]) => `${middle + Number(dx)},${y}`), ...left.map(([dx, y]) => `${middle - Number(dx)},${y}`)].join(' '))
}

/** The icons may end up in one page together, so every icon gets its own ids. */
const drawing = (name: string, [w, h]: Point, scale: number, defs: string, body: string) =>
  svg(`0 0 ${w} ${h}`, w * scale, h * scale, defs, body).replace(/( id="|url\(#)/g, `$1${name}-`)

// ---------------------------------------------------------------- medallion

interface Medal {
  /** Lit, middle and shaded colour. */
  disc: [string, string, string]
  shade: string
  defs?: string
  symbol: string
  iron?: boolean
}

const BRONZE = { ink: '#4a2d1c', metal: [[0, '#ffe9b4'], [0.35, '#e2b26c'], [0.7, '#b67f46'], [1, '#85552f']] as Stops, shine: '#fff6d8', groove: '#7a4c28' }
const IRON = { ink: '#2c1a28', metal: [[0, '#d3b9b4'], [0.35, '#91747a'], [0.7, '#655058'], [1, '#43333f']] as Stops, shine: '#ffe9e0', groove: '#3a2733' }

function medal(name: string, { disc, shade, defs = '', symbol, iron }: Medal): string {
  const { ink, metal, shine, groove } = iron ? IRON : BRONZE
  const rivets = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * (i + 0.5)
    const [x, y] = [48 + Math.cos(a) * 36.9, 48 + Math.sin(a) * 36.9]
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="${groove}"/><circle cx="${(x + 0.35).toFixed(1)}" cy="${(y - 0.35).toFixed(1)}" r="1.25" fill="${shine}"/>`
  }).join('')
  return drawing(name, [96, 96], 2, softFilter(2.4) + lift(shade) + lit('metal', metal) + lit('bevel', [[0, groove], [0.55, metal[1][1]], [1, shine]]) + lit('disc', disc.map((c, i) => [i / 2, c])) + defs, `
    ${shaded(round(48, 48, 40.8), 'url(#metal)', ink, `
      ${patch(`${round(48, 48, 44)}${round(49.1, 46.9, 39.4)}`, groove, 0.5).replace('<path', '<path fill-rule="evenodd"')}
      ${nib([51, 8.6], [80, 10], [87.4, 43], 1.7, shine, 0.9)}
      ${hoop(48, 48, 33.6, 'url(#bevel)', 2.4)}${rivets}`, 2.4)}
    ${shaded(round(48, 48, 32.2), 'url(#disc)', ink, `
      <path fill-rule="evenodd" d="${round(48, 48, 36)}${round(45.8, 50.4, 31.6)}" fill="${shade}" opacity=".38"/>
      ${nib([17.6, 52], [21, 74], [42, 78.6], 1.4, '#fff', 0.35)}`, 1.9)}
    <g filter="url(#lift)">${symbol}</g>`)
}

// ---------------------------------------------------------------- battle

const STEEL_INK = '#263850'
const WOOD_INK = '#4a2417'

/** Drawn upright around the crossing point and then tilted. The left side becomes the upper, lit side. */
const sword = `<g transform="translate(48 47.4) rotate(45)">
  ${shaded('M-2.7 14 H2.7 V26 H-2.7Z', '#a4562e', WOOD_INK, patch('M0 12 H4 V28 H0Z', '#7a3820', 1), 1.9)}
  ${shaded('M0 -35 L5.4 -20.5 L4.6 15 H-4.6 L-5.4 -20.5Z', '#f4f9ff', STEEL_INK, `
    ${patch('M0 -36 H8 V16 H0Z', '#88a3c4', 1)}${patch('M-7 4 L7 -3 V16 H-7Z', '#5a7499', 0.45)}`, 2.1)}
  ${shaded('M-8.6 11 H8.6 A2.7 2.7 0 0 1 8.6 16.4 H-8.6 A2.7 2.7 0 0 1 -8.6 11Z', '#dc9a45', WOOD_INK, `
    ${patch('M-12 14.2 H12 V18 H-12Z', '#a8602b', 0.9)}${nib([-9, 12.4], [-2, 12.2], [4, 12.4], 0.6, '#ffe9b0')}`, 1.9)}
  ${shaded(round(0, 27.4, 3.5), '#e0a04a', WOOD_INK, '<circle cx="-1" cy="26.4" r="1" fill="#ffeec0"/>', 1.9)}
</g>`

const battle = medal('battle', {
  disc: ['#fff6df', '#f9e7c0', '#e8c78e'], shade: '#8a5a2c',
  symbol: `<g transform="translate(96 0) scale(-1 1)">${sword}</g>${sword}`,
})

// ---------------------------------------------------------------- elite

const BONE_INK = '#3d2027'
const SKULL = mirrored(48, '0,27.5 9,28.8 15.5,34 17.4,42 16.6,48.5 15.4,55 11.8,58! 11.2,67! 6,69.8 0,70.2')
const HORN = outline('59,31! 65.5,29.5 69.6,24.6 70,15.4! 75.6,22 76,31.5 71.6,38.6 64.6,42!')
const SOCKET = outline('51.6,47.6! 57,46 62.4,41.6! 63.4,47.6 60,52.4 54.6,52.4!')
const flip = (body: string) => `${body}<g transform="translate(96 0) scale(-1 1)">${body}</g>`

const elite = medal('elite', {
  iron: true,
  disc: ['#a04652', '#74303f', '#44202f'], shade: '#210c18',
  defs: gradient('horn', [[0, '#fff0cf'], [0.5, '#dcb793'], [1, '#8a6257']]) + lit('bone', [[0, '#fffaea'], [0.5, '#f4e2c2'], [1, '#c79f82']]) + radial('ember', [[0, '#fff3a8'], [0.45, '#ffb13c'], [1, '#e8431f']]),
  symbol: `<g transform="translate(0 1.6)">
    ${flip(shaded(HORN, 'url(#horn)', BONE_INK, `${nib([62, 32], [71, 31], [71, 18], 1, '#fff3da', 0.6)}`, 2.1))}
    ${shaded(SKULL, 'url(#bone)', BONE_INK, `
      ${patch('M28 30 H36 C33 40 34 50 39 56 L41 72 H28Z', '#a4735f', 0.5)}
      ${nib([52, 30.6], [60, 32], [62.4, 39], 1.1, '#fff', 0.9)}
      ${patch('M44.4 57.6 L48 51.8 L51.6 57.6 L48 56.4Z', BONE_INK, 1)}
      ${[42.6, 48, 53.4].map((x) => nib([x, 61.8], [x, 66], [x, 72], 0.9, BONE_INK)).join('')}`, 2.1)}
    ${flip(`<path d="${SOCKET}" fill="#35141f"/><ellipse cx="58" cy="48.4" rx="3.4" ry="2.3" transform="rotate(-24 58 48.4)" fill="url(#ember)"/>`)}</g>`,
})

// ---------------------------------------------------------------- rest

const FLAME_INK = '#8a1f1c'
const LOG_INK = '#43241b'
const FLAME = outline('51,13! 53.6,22 59,28.6 61.6,32! 63.6,29 63.6,25! 68.4,34 69,46 64,56.4 56,62 48,63.4 39,62 31.4,56 27.6,47 28.6,37.6 31.4,29.4! 33.6,33 36.4,35.6! 39,26.6 44.6,20.4')

const log = (lean: number) => `<g transform="translate(48 68.4) rotate(${lean}) scale(${lean < 0 ? -1 : 1} 1)">
  ${shaded('M-21 -4.4 H20 Q23 0 20 4.4 H-21 Q-24 0 -21 -4.4Z', '#9a603d', LOG_INK, `
    ${patch('M-26 .8 H26 V6 H-26Z', '#5f3625', 0.75)}${nib([-16, -2.6], [-2, -3], [12, -2.4], 0.7, '#dc9f68')}`, 2)}
  ${shaded(round(20, 0, 3.3, 4.4), '#ecc48c', LOG_INK, '<ellipse cx="20" cy="0" rx="1.3" ry="2" fill="none" stroke="#a96f42" stroke-width=".9"/>', 1.8)}
</g>`

const rest = medal('rest', {
  disc: ['#ffd18a', '#fbb566', '#e58a45'], shade: '#8c3f1c',
  defs: radial('warm', [[0, '#fff8d8', 0.95], [0.55, '#ffeab4', 0.7], [1, '#ffd890', 0]]) + gradient('flame', [[0, '#f2452a'], [0.5, '#f9692c'], [1, '#ff9436']]) + gradient('core', [[0, '#ffc93c'], [0.6, '#ffec7a'], [1, '#fffbd6']]),
  symbol: `
    <circle cx="48" cy="47" r="25" fill="url(#warm)"/><g transform="translate(48 49) scale(.92) translate(-48 -48)">
    ${shaded(FLAME, 'url(#flame)', FLAME_INK, `
      ${patch('M26 28 L36 34 C31 42 32 54 44 64 H24Z', '#d22a24', 0.65)}
      ${nib([52.4, 18], [55, 26], [60, 31.6], 0.9, '#ffd98a', 0.9)}${nib([66, 33], [68.4, 42], [64.6, 51], 1, '#ffd98a', 0.9)}`, 2.1)}
    <path d="${outline('49.6,30! 51,38 58.4,44 60,52 56,60 48,63 40,60 36.4,53 37.4,46 40,42! 42,44.6 44.4,45.6! 45,38')}" fill="url(#core)"/>
    ${log(12)}${log(-12)}</g>`,
})

// ---------------------------------------------------------------- treasure

const CHEST_INK = '#47230f'
const GOLD_INK = '#6b3a10'
const LID = 'M23.6 45 C22.6 33 25.4 25.4 32 24.4 L64.6 28.6 C58.6 30.4 55.8 38 56.6 50Z'
const CAP = 'M56.6 50 C55.8 38 58.6 30.4 64.6 28.6 C70.4 29.6 73.4 36 73 43.6Z'

const treasure = medal('treasure', {
  disc: ['#7fd6cb', '#3fa8a6', '#22747f'], shade: '#0d444f',
  defs: gradient('wood', [[0, '#c9793f'], [1, '#9a532b']]) + gradient('lid', [[0, '#e19a58'], [1, '#b0642f']]) + lit('gold', [[0, '#fff3b6'], [0.5, '#ffcf55'], [1, '#e09a2c']]),
  symbol: `<g transform="translate(48 48) scale(.95) translate(-48.4 -47.6)">
    ${shaded('M23.6 45 L56.6 50 V70 L24.6 64Z', 'url(#wood)', CHEST_INK, `
      ${patch('M23 44 L57 49 V54.6 L23 49.6Z', '#5a2c14', 0.6)}${nib([25, 57.6], [40, 60], [56, 62.4], 0.6, '#6b3518', 0.9)}`, 2.1)}
    ${shaded('M56.6 50 L73 43.6 V62 L56.6 70Z', '#d58a4c', CHEST_INK, `
      ${patch('M56 50 L74 43 V48 L56 55Z', '#7a3f1c', 0.55)}`, 2.1)}
    ${shaded(LID, 'url(#lid)', CHEST_INK, `${nib([25, 36], [40, 36], [56, 41], 0.6, '#7d421f', 0.9)}${patch('M22 40 L58 45 V52 L22 47Z', '#7d421f', 0.35)}`, 2.1)}
    ${shaded(CAP, '#e8a262', CHEST_INK, '', 2.1)}
    ${[
      'M30.4 24.8 L36.6 25.4 C31 28 29.4 36 30 46 L30.4 65.2 L24.6 64 L23.6 45 C22.6 33 24.6 26 30.4 24.8Z',
      'M58.6 27.8 L64.6 28.6 C58.6 30.4 55.8 38 56.6 50 V70 L50.8 68.9 L50.6 49 C50 37 52.4 29.6 58.6 27.8Z',
      'M23.4 42.4 L56.5 47.4 L73 41 V46.4 L56.6 53 L23.6 48Z',
    ].map((d) => shaded(d, 'url(#gold)', GOLD_INK, '', 1.5)).join('')}
    ${shaded('M35.6 42 L46 43.6 V53 L40.8 57.6 L35.6 51.4Z', '#ffdc6e', GOLD_INK, `${patch('M34 40 H38 V58 H34Z', '#d98f28', 0.7)}<circle cx="41" cy="48" r="1.9" fill="${CHEST_INK}"/><path d="M41 48 V52.6" stroke="${CHEST_INK}" stroke-width="1.7"/>`, 1.8)}</g>`,
})

// ---------------------------------------------------------------- shop

const BAG_INK = '#4b2817'

const shop = medal('shop', {
  disc: ['#b9e08a', '#7dbb63', '#4a8a4d'], shade: '#1f5130',
  defs: lit('bag', [[0, '#e0a66c'], [0.45, '#b97a48'], [1, '#84502f']]) + lit('gold', [[0, '#fff4b8'], [0.5, '#ffd257'], [1, '#e8a02e']]),
  symbol: `<g transform="translate(48 48.6) scale(.9) translate(-46.4 -47)">
    ${shaded(outline('38,34! 35,28.6 30.8,24 31.4,20.4 35.6,20.4 38.8,18 42.6,17.4 46,19.2 50,17.4 54.6,17.8 57.4,20.6 56,25.4 52.6,29.4 52,34!'), 'url(#bag)', BAG_INK, `
      ${patch('M28 16 L38 20 L42 36 H34Z', '#6b3d22', 0.55)}${nib([44.6, 21], [44, 27], [46, 34], 0.9, BAG_INK, 0.8)}${nib([50.6, 22], [50, 27], [49.4, 33], 0.8, BAG_INK, 0.7)}`, 2.1)}
    ${shaded(outline('38,35! 28,45 20.8,58 22,69 30,74.4 45,75.6 60,74 68,67 67.6,56 61,44 52,35!'), 'url(#bag)', BAG_INK, `
      ${patch('M34 34 C26 48 26 62 40 78 H14 V34Z', '#6b3d22', 0.45)}
      ${nib([42, 37], [38, 43], [36, 50], 1.1, BAG_INK, 0.7)}${nib([49, 37], [53, 43], [54, 48], 1, BAG_INK, 0.6)}
      ${nib([56.6, 42], [63, 49], [65, 57], 1.2, '#ffdca6', 0.8)}`, 2.1)}
    ${shaded('M36.4 32.6 Q45 35.6 53.6 32.6 Q55.6 35 53.6 37.4 Q45 40.4 36.4 37.4 Q34.4 35 36.4 32.6Z', '#ffe2a0', BAG_INK, patch('M33 36.4 Q45 39.6 57 36.4 V42 H33Z', '#c98b43', 0.8), 1.8)}
    ${shaded(round(62, 63.4, 12.4), 'url(#gold)', GOLD_INK, `
      ${hoop(62, 63.4, 8.8, '#c67a1c', 1.3)}${star(62, 63.8, 5.8, 'fill="#fff6c4" stroke="#b86e18" stroke-width="1.2" stroke-linejoin="round"')}
      ${nib([63, 53], [70.6, 54.6], [72.2, 62], 0.9, '#fff')}`, 2.1)}</g>`,
})

// ---------------------------------------------------------------- mystery

const HOOK = 'M34.6 37.6 C34 26.6 40.6 21.4 48.6 21.4 C57.4 21.4 63 27 62.6 34 C62 43.6 49 43.6 48.7 53.4'
const mark = (color: string, width: number, extra = '') =>
  `<path d="${HOOK}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/><circle cx="48.6" cy="70.4" r="${width / 2 + 0.7}" fill="${color}" ${extra}/>`

const mystery = medal('mystery', {
  disc: ['#b994f0', '#8560cf', '#533a9c'], shade: '#251552',
  symbol: `<g transform="translate(48 48) scale(.9) translate(-48.6 -46.6)">${mark('#4b2a10', 14)}${mark('#dc8f34', 10)}${mark('#ffe08a', 7.4, 'transform="translate(.9 -.9)"')}
    ${nib([44, 20.4], [57.4, 18.6], [62.4, 30], 0.9, '#fffbe4')}<circle cx="50.8" cy="68" r="1.2" fill="#fffbe4"/>
    </g>${sparkle(27.6, 52, 5, '#eadcff')}${sparkle(68.4, 56.6, 6.4, '#eadcff')}`,
})

// ---------------------------------------------------------------- boss

const RING_INK = '#33245c'
const JELLY_INK = '#3a3180'

/** Tapered tube through the beads (x, y, half width) with a round tip. The start is always hidden. */
function limb(beads: [number, number, number][]): string {
  const at = (i: number) => beads[Math.max(0, Math.min(beads.length - 1, i))]
  // A B-spline: it passes near the beads instead of through them, so it never kinks.
  const spots = beads.flatMap((_, i) => [0, 0.2, 0.4, 0.6, 0.8].map((t) => {
    const weights = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3]
    return [0, 1, 2].map((k) => weights.reduce((sum, w, j) => sum + (w * at(i - 1 + j)[k]) / 6, 0))
  })).concat([at(beads.length)])
  const side = (sign: number) => spots.map(([x, y, r], i) => {
    const [p, q] = [spots[Math.max(0, i - 1)], spots[Math.min(spots.length - 1, i + 1)]]
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
    return `${(x - (sign * r * (q[1] - p[1])) / len).toFixed(2)} ${(y + (sign * r * (q[0] - p[0])) / len).toFixed(2)}`
  })
  const tip = at(beads.length)[2]
  return `M${side(1).join('L')}A${tip} ${tip} 0 0 0 ${side(-1).reverse().join('L')}Z`
}

/** Point on the ring: `a` in degrees clockwise from the top, `aside` along the ring. */
const onRing = (a: number, r: number, aside = 0): string => {
  const [s, c] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]
  return `${(100 + s * r + c * aside).toFixed(1)} ${(100 - c * r + s * aside).toFixed(1)}`
}
const kite = (a: number, r: number, long: number, wide: number) => `M${onRing(a, r + long)}L${onRing(a, r, wide)}L${onRing(a, r - long)}L${onRing(a, r, -wide)}Z`
/** Gold point with a gem. The facet of the gem that faces the upper right catches the light. */
const point = (a: number, r: number, long: number, wide: number) => {
  const [s, c] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]
  const facet = `M${onRing(a, r)}L${onRing(a, s + c > -0.01 ? r + long : r - long)}L${onRing(a, r, c > s ? wide : -wide)}Z`
  return shaded(kite(a, r, long, wide), 'url(#gold)', RING_INK, '', 2)
    + shaded(kite(a, r, long * 0.58, wide * 0.56), 'url(#gem)', RING_INK, patch(facet, '#e4fbff', 0.7), 1.5)
}

// Made-up signs, so they neither spell letters nor look like historical runes.
const DOT = 'h.01'
const RUNES = [
  `M0 -3.8 L3 0 L0 3.8 L-3 0Z M0 0 ${DOT}`,
  'M-3 2.8 L0 -3.8 L3 2.8Z',
  `M-3 -1.6 Q-1.5 -4.4 0 -1.6 T3 -1.6 M-1.6 3 ${DOT} M1.6 3 ${DOT}`,
  `M0 -3.2 A3.2 3.2 0 1 0 .01 -3.2 M0 0 ${DOT}`,
  'M-2.4 1.2 A3.2 3.2 0 1 1 2.4 1.2 M-2.8 3.7 H2.8',
  'M-1.6 -3.4 H1.6 M-3 0 H3 M-1.6 3.4 H1.6',
]
const runes = Array.from({ length: 24 }, (_, i) => {
  const a = Math.floor(i / 3) * 45 + 22.5 + ((i % 3) - 1) * 7.6
  return `<path transform="translate(${onRing(a, 73.4)}) rotate(${a})" d="${RUNES[(i * 5 + Math.floor(i / 3)) % 6]}"/>`
}).join('')

const BELL = 'M61 97 C61 90.6 64.4 87.6 67.8 85.4 C69.8 84 70.6 82.6 71.4 80.2 C75 69.6 87 62.6 100 62.6 C113 62.6 125 69.6 128.6 80.2 C129.4 82.6 130.2 84 132.2 85.4 C135.6 87.6 139 90.6 139 97 C139 105 133.4 109.6 126 109.4 C124.4 109.4 123 109 122 108.6 C118.6 111.6 113 111.6 109.4 108.8 C104.6 112 95.4 112 90.6 108.8 C87 111.6 81.4 111.6 78 108.6 C77 109 75.6 109.4 74 109.4 C66.6 109.6 61 105 61 97Z'
const FRILL = 'M78 105 C72.6 107.6 72.6 114.4 77.6 115.2 C80.4 115.6 82.6 114.6 84 113 C86.6 117.4 91.4 117.4 94 113.8 C97 118 103 118 106 113.8 C108.6 117.4 113.4 117.4 116 113 C117.4 114.6 119.6 115.6 122.4 115.2 C127.4 114.4 127.4 107.6 122 105Z'
const EYE = 'M76.6 85 C84.6 85.6 90.4 90 91.8 98.2 C86.6 98.8 82 97 79.6 93.4 C77.8 90.8 76.8 88 76.6 85Z'
const NODES: Point[] = [[87, 75.4], [95.6, 82], [106, 74.4], [113.4, 78.8]]

const arm = (tint: 'pink' | 'blue' | 'lilac', beads: [number, number, number][]) => {
  const d = limb(beads)
  return shaded(d, `url(#${tint})`, { pink: '#7a3f97', blue: '#345596', lilac: '#4d4299' }[tint], `<path d="${d}" fill="#fff" opacity=".45" transform="translate(${beads[1][2] * 1.25} -1)"/>`, 1.5)
}
const antenna = (side: 1 | -1) => {
  const x = (v: number) => 100 + v * side
  return `${shaded(limb([[x(13), 76, 1.5], [x(14.4), 68.6, 1.5], [x(18.4), 62.4, 1.5], [x(25), 60, 1.4]]), '#a9dcf6', '#345596', '', 1.3)}
    ${shaded(round(x(28), 59.6, 4), '#f9a8e0', '#7a3f97', `<circle cx="${x(28) - 1.6}" cy="61.4" r="3.4" fill="#d272d0" opacity=".6"/><circle cx="${x(28) + 1.2}" cy="58" r="1.3" fill="#fff"/>`, 1.5)}`
}

/** The ring of runes around the last stop of a map. */
const EMBLEM_DEFS = [
  softFilter(3.4),
  '<filter id="near" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.2"/></filter>',
  lit('gold', [[0, '#fff2bd'], [0.35, '#f3c566'], [0.7, '#c98a3d'], [1, '#955c2e']]),
  lit('band', [[0, '#5fb2e6'], [0.45, '#3a74c4'], [1, '#40409a']]),
  lit('gem', [[0, '#b9f0ff'], [0.5, '#4fb4f2'], [1, '#2a68c8']]),
  radial('night', [[0, '#6a52c4'], [0.5, '#3c3392'], [1, '#1f1d58']], 'cx="0.52" cy="0.52" r="0.56"'),
].join('')
const EMBLEM = `
  ${shaded(round(100, 100, 85), 'url(#gold)', RING_INK, nib([104, 16.6], [160, 18], [182.6, 84], 2.2, '#fffbe2', 0.9), 2.4)}
  ${shaded(round(100, 100, 80), 'url(#band)', RING_INK, `<path fill-rule="evenodd" d="${round(100, 100, 84)}${round(97.6, 102.4, 79)}" fill="#1d2468" opacity=".45"/>`, 1.8)}
  <g fill="none" stroke="#c2f0ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".9">${runes}</g>
  ${shaded(round(100, 100, 66.6), 'url(#gold)', RING_INK, '', 1.8)}
  ${shaded(round(100, 100, 61.6), 'url(#night)', RING_INK, `
    <ellipse cx="72" cy="126" rx="30" ry="14" fill="#a04fc8" opacity=".5" filter="url(#soft)" transform="rotate(-30 72 126)"/>
    <ellipse cx="132" cy="66" rx="26" ry="11" fill="#4f7fe0" opacity=".5" filter="url(#soft)" transform="rotate(-30 132 66)"/>
    <path fill-rule="evenodd" d="${round(100, 100, 66)}${round(97.4, 102.8, 60.6)}" fill="#0f0d38" opacity=".5"/>
    ${[[60, 76, 1], [136, 60, 0.9], [150, 92, 1.1], [52, 106, 1], [146, 126, 1], [128, 150, 0.9], [78, 151, 1], [118, 47, 0.9], [84, 46, 1.1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8e4ff"/>`).join('')}
    ${sparkle(56, 90, 5.6)}${sparkle(147, 108, 6.4)}${sparkle(146, 79, 4.6, '#d8eaff')}${sparkle(59, 127, 4.4, '#ffd0f4')}`, 2)}
  ${[45, 135, 225, 315].map((a) => point(a, 75, 16.6, 7.6)).join('')}${[0, 90, 180, 270].map((a) => point(a, 76.4, 17, 11)).join('')}
`

const boss = drawing('boss', [200, 200], 2, EMBLEM_DEFS + [
  gradient('glass', [[0, '#e4c4f4'], [0.3, '#a8d8f6'], [0.62, '#a9a4ee'], [1, '#f4b4e6']]),
  gradient('frill', [[0, '#8a86d8'], [1, '#efdcf8']]),
  gradient('pink', [[0, '#7f7fd4'], [0.45, '#d494e2'], [1, '#ff9fdc']]),
  gradient('blue', [[0, '#5f86d8'], [0.5, '#7ccaf0'], [1, '#a9d4fb']]),
  gradient('lilac', [[0, '#6a68c4'], [0.6, '#a08ce0'], [1, '#a4c8f2']]),
  radial('eye', [[0, '#ffffff'], [0.5, '#f0ffff'], [1, '#7ce0fb']]),
].join(''), `
  ${EMBLEM}
  <path d="${BELL}" fill="#b9a4ff" stroke="#b9a4ff" stroke-width="5" opacity=".6" filter="url(#soft)"/>
  ${arm('pink', [[82, 108, 2.4], [80, 118, 2.4], [71, 125, 2.5], [67.4, 134, 2.2], [71, 141, 1.3]])}
  ${arm('pink', [[118, 108, 2.4], [120, 118, 2.4], [129, 125, 2.5], [132.6, 134, 2.2], [129, 141, 1.3]])}
  ${arm('lilac', [[91, 110, 3], [89, 122, 3], [92.4, 132, 2.6], [90, 143, 1.4]])}
  ${arm('lilac', [[110, 110, 3], [109, 122, 3], [106, 132, 2.6], [110, 143, 1.4]])}
  ${arm('pink', [[86, 110, 3.2], [82.6, 122, 3.2], [79.4, 131, 3.2], [84, 141, 2.6], [82, 150, 1.5]])}
  ${arm('blue', [[114, 110, 3.2], [116.4, 122, 3.2], [120.6, 131, 3.1], [116, 141, 2.5], [118.6, 149, 1.5]])}
  ${arm('blue', [[100, 110, 5], [99, 122, 4.9], [97, 132, 4.4], [102, 143, 3.4], [100, 154, 1.7]])}
  ${shaded(FRILL, 'url(#frill)', JELLY_INK, '', 1.6)}
  ${antenna(-1)}${antenna(1)}
  ${shaded(BELL, 'url(#glass)', JELLY_INK, `
    <path d="M70 100 C64 94 70 87 76 85 C80 74 90 71 100 72 C112 71 122 76 124 85 C131 88 135 95 130 100 C122 105 80 106 70 100Z" fill="#2b2a80" filter="url(#near)"/>
    <ellipse cx="86" cy="77" rx="12" ry="5" fill="#d882e6" opacity=".8" filter="url(#near)" transform="rotate(-28 86 77)"/>
    <ellipse cx="121" cy="82" rx="5" ry="8" fill="#7fdcf6" opacity=".8" filter="url(#near)" transform="rotate(-28 121 82)"/>
    <ellipse cx="127" cy="99" rx="8" ry="5" fill="#a45cd6" opacity=".4" filter="url(#near)"/>
    <path d="${BELL}" fill="none" stroke="#fff" stroke-width="4.4" opacity=".75" filter="url(#near)"/>
    <path d="M${NODES.join('L')}" fill="none" stroke="#ffd6f6" stroke-width="1"/>${NODES.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join('')}
    ${[[70, 92], [73.6, 98], [125, 90], [128, 97], [98, 101.6], [111, 102]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#fff" opacity=".9"/>`).join('')}
    <ellipse cx="118.6" cy="72.6" rx="5" ry="2.2" fill="#fffbe8" transform="rotate(36 118.6 72.6)"/>`, 1.9)}
  ${['', 'translate(198 0) scale(-1 1)'].map((t) => `<g transform="${t}"><path d="${EYE}" fill="#4fbcff" stroke="#4fbcff" stroke-width="3.6" opacity=".7" filter="url(#near)"/><path d="${EYE}" fill="url(#eye)" stroke="#1d3f7c" stroke-width="1.3" stroke-linejoin="round"/></g>`).join('')}
  ${shaded('M88.6 65 L85.4 50.4 L93.4 56.4 L100 46.6 L106.6 56.4 L114.6 50.4 L111.4 65 Q100 69.4 88.6 65Z', 'url(#gold)', GOLD_INK, `${patch('M84 61 Q100 66 116 61 V72 H84Z', '#b86e22', 0.55)}`, 1.8)}
  ${[[85.4, 50], [100, 46], [114.6, 50]].map(([x, y]) => shaded(round(x, y, 1.9), '#fff0b0', GOLD_INK, '', 1.2)).join('')}
  <path d="M100 58 L102.4 61 L100 64.4 L97.6 61Z" fill="#7fe4ff" stroke="${GOLD_INK}" stroke-width=".9"/>`)

// ---------------------------------------------------------------- pawn

const ICE_INK = '#17357f'
const plate = (y: number, rx: number, ry: number, h: number) => `M${40 - rx} ${y} A${rx} ${ry} 0 0 1 ${40 + rx} ${y} V${y + h} A${rx} ${ry} 0 0 1 ${40 - rx} ${y + h}Z`
const tier = (y: number, rx: number, ry: number, h: number) => shaded(plate(y, rx, ry, h), 'url(#side)', ICE_INK, `
  <path d="${round(40, y, rx, ry)}" fill="url(#top)"/>
  <path d="M${40 - rx} ${y} A${rx} ${ry} 0 0 0 ${40 + rx} ${y}" fill="none" stroke="#e6fbff" stroke-width="1.1" opacity=".85"/>`, 1.9)

const BODY = mirrored(40, '0,54 8,54.4! 8.4,64 10.2,73 13.4,82 15.8,88.4! 9,91 0,91.6')
const HAT = outline('24,38! 27.4,27 32,16.6 38.4,8 47,4 56,6.8 62.4,16.4! 55.6,15 51.4,17 52,24 54.6,31.6 57.6,38.4! 40,44')
const BRIM = outline('7.4,43.4 10.4,40.2 18,36.6 28,34 42,33.4 57,34.4 67,36 73,37.8 74,40.8 66,46.6 54,50.4 40,51.6 25,50.6 13,47.6')

const PAWN_DEFS = [
  softFilter(2),
  '<linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2459bd"/><stop offset=".45" stop-color="#3f97ec"/><stop offset=".8" stop-color="#8fdcff"/><stop offset="1" stop-color="#4ea4ee"/></linearGradient>',
  gradient('top', [[0, '#3f8ae0'], [1, '#a8e8ff']], 'h'),
  lit('hat', [[0, '#a9e9ff'], [0.4, '#4aa9f4'], [1, '#2358c0']]),
  radial('ball', [[0, '#d9f7ff'], [0.45, '#59b4f6'], [1, '#2459bd']], 'cx=".66" cy=".4" r=".7"'),
  gradient('gold', [[0, '#e09a34'], [0.7, '#ffdf83'], [1, '#ffc954']], 'h'),
].join('')

const STAND = `
  <ellipse cx="38.6" cy="102.6" rx="28" ry="6" fill="#3a2a4c" opacity=".42" filter="url(#soft)"/>
  ${tier(95, 24, 7, 2)}${tier(89.6, 20, 5.8, 3)}
  ${shaded(BODY, 'url(#side)', ICE_INK, `
    ${patch('M20 50 H36.4 L33 74 L29.4 94 H18Z', '#1c449f', 0.62)}
    ${patch('M36.4 58 L33 74 L29.4 94 H42 L41 72Z', '#6cc3fa', 0.4)}
    ${patch('M42.6 62 L45.6 62 L47.6 74 L51.6 92 H45 L42.8 76Z', '#eefcff', 0.85)}
    ${patch('M22 86 Q40 92 58 86 V98 H22Z', '#a6f6ff', 0.75, true)}`, 1.9)}
  ${shaded(round(40, 52, 12.2, 10), 'url(#ball)', ICE_INK, '', 1.9)}`
const COLLAR = shaded('M28.6 58.6 Q40 63 51.4 58.6 Q53 61 51.4 63 Q40 67.6 28.6 63 Q27 61 28.6 58.6Z', 'url(#gold)', GOLD_INK, '', 1.6)
const hat = (shape: string) => `
  ${shaded(BRIM, 'url(#hat)', ICE_INK, `
    ${patch('M6 43 C24 48.6 54 48 76 39 L70 56 H8Z', '#1f4fb4', 0.6)}${nib([12, 43.8], [40, 50.4], [71, 40.4], 0.8, '#d6f7ff', 0.9)}`, 2)}
  ${shaded(shape, 'url(#hat)', ICE_INK, `
    ${patch('M20 42 L30 16 L41 4 L35.6 22 L34.6 46Z', '#1f4aa8', 0.5)}
    ${sparkle(37.4, 25, 3.4, '#fff')}${patch('M46 6 L50.6 14.6 L49.4 24 L52.6 42 H46.6 L43 24Z', '#d9f8ff', 0.6)}
    ${nib([51.4, 17], [48.6, 12.4], [50, 8.6], 0.9, ICE_INK, 0.55)}`, 2)}`
const RIBBON = 'M25.4 33.6 Q40 39 55.4 33.4 L57.8 39 Q40 45.4 23.4 39.2Z'
const BAND = shaded(RIBBON, 'url(#gold)', GOLD_INK, '', 1.6)

const pawn = drawing('pawn', [80, 112], 3, PAWN_DEFS, `${STAND}${COLLAR}${hat(HAT)}${BAND}
  ${star(43.4, 38.2, 6.4, `fill="#ffe684" stroke="${GOLD_INK}" stroke-width="1.6" stroke-linejoin="round"`)}`)

// The same pawn in red glass, with the straw hat, the hair and the moon of the girl mage.
const HAIR_INK = '#6a2118'
const HER_HAT = outline('24,38! 28,29 30,21 27,14.6 20,13.6 14,17 9,24.4! 8.6,13 16,5.4 27,4 38,3.4 46,7 52,16 55.4,27 57.6,38.4! 40,44')
const HER_HAIR = outline('24,46! 19,54 21,62 17,70 8,74.4! 16,79 26,76 31,68! 31,73 28,78! 37,73 38,62 40,54 45,56 52,62 58,70! 62,60 59,52 56,46!')
/** Turns the blue glass into another colour. The numbers make red, green and blue out of the old ones. */
const tinted = (id: string, rows: string) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB"><feColorMatrix values="${rows} 0 0 0 1 0"/></filter>`
const pawnGirl = drawing('pawnGirl', [80, 112], 3, `${PAWN_DEFS}${tinted('red', '.33 .33 .1 0 .18  .08 .3 .1 0 -.08  .1 .3 .12 0 -.05')}${tinted('straw', '.25 .3 .12 0 .5  .3 .42 .1 0 .28  .14 .42 .05 0 .04')}${lit('hair', [[0, '#ffa75c'], [0.5, '#e8703a'], [1, '#b8472a']])}`, `
  <g filter="url(#red)">${STAND}</g>
  ${shaded(HER_HAIR, 'url(#hair)', HAIR_INK, `${nib([24, 50], [27, 62], [20, 73], 1.4, '#ffd09a', 0.8)}${nib([54, 50], [56, 58], [57, 64], 1.2, '#ffd09a', 0.8)}`, 1.9)}
  <path d="${round(40, 51, 8.6, 9)}" fill="#ffdcbc"/>
  ${COLLAR}<g filter="url(#straw)">${hat(HER_HAT)}</g>${shaded(RIBBON, '#d8434c', '#4f1220', patch('M22 38 Q40 43 58 37 V48 H22Z', '#6d1426', 0.5), 1.6)}
  <path d="M46.6 31.6 A7 7 0 1 0 46.6 44 A5.4 5.4 0 1 1 46.6 31.6Z" fill="#ffe684" stroke="${GOLD_INK}" stroke-width="1.6" stroke-linejoin="round"/>`)

// ---------------------------------------------------------------- visited

const CHECK = 'M35.2 49 L44 58 L60.4 39.4'
const done = drawing('done', [96, 96], 2, lit('leaf', [[0, '#8fdc7a'], [0.5, '#4fb35f'], [1, '#2c8450']]), `
  ${shaded(round(48, 48, 28.2), '#fff4d4', '#24523a', '<circle cx="46.6" cy="49.6" r="28" fill="none" stroke="#d9b877" stroke-width="2"/>', 3.6)}
  <circle cx="48" cy="48" r="22.4" fill="url(#leaf)"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${CHECK}" stroke="#1d5a3c" stroke-width="12"/><path d="${CHECK}" stroke="#fffdf0" stroke-width="7.4"/></g>`)

// ---------------------------------------------------------------- relic

const CRYSTAL = 'M100 40 L122 66 L117 128 L100 152 L83 128 L78 66Z'
const SHARD = 'M66 84 L78 98 L77 130 L68 142 L59 129 L56 99Z'

const relic = drawing('relic', [200, 200], 2, EMBLEM_DEFS + gradient('crystal', [[0, '#f2feff'], [0.35, '#8fe2ff'], [0.75, '#4f9cf0'], [1, '#6a5fd8']]), `
  ${EMBLEM}
  <path d="${CRYSTAL}" fill="#8fe2ff" stroke="#8fe2ff" stroke-width="12" stroke-linejoin="round" opacity=".6" filter="url(#soft)"/>
  ${['', 'translate(200 0) scale(-1 1)'].map((t) => `<g transform="${t}">${shaded(SHARD, 'url(#crystal)', '#1d2f72', '<path d="M66 84 L67 101 L56 99Z" fill="#fff" opacity=".75"/><path d="M67 101 L78 98 L77 130 L68 142Z" fill="#3d55b8" opacity=".45"/>', 1.8)}</g>`).join('')}
  ${shaded(CRYSTAL, 'url(#crystal)', '#1d2f72', `
    <path d="M100 40 L94 72 L78 66Z" fill="#fff" opacity=".85"/><path d="M100 40 L122 66 L94 72Z" fill="#fff" opacity=".5"/>
    <path d="M94 72 L122 66 L117 128 L98 132Z" fill="#fff" opacity=".16"/>
    <path d="M78 66 L94 72 L98 132 L83 128Z" fill="#3563c4" opacity=".3"/>
    <path d="M83 128 L98 132 L100 152Z" fill="#2c2f8c" opacity=".55"/><path d="M98 132 L117 128 L100 152Z" fill="#2c2f8c" opacity=".3"/>
    ${nib([112, 74], [113, 96], [110, 118], 1.6, '#fff', 0.8)}`, 2.4)}
  ${sparkle(122, 54, 9, '#fff')}${sparkle(72, 62, 6)}${sparkle(134, 80, 5, '#d8eaff')}`)

// ---------------------------------------------------------------- crown

const RUBY_INK = '#7a2a6a'
/** Five points on a band that curves around the bell. */
const CROWN = 'M16 58 L7 24 Q18 34 26.6 42 L33.6 15 Q42 30 48.6 40.6 L60 8 L71.4 40.6 Q78 30 86.4 15 L93.4 42 Q102 34 113 24 L104 58 Q60 86 16 58Z'
const BACK = 'M18 40 L23.6 24 L34 34 L46.6 19 L60 32 L73.4 19 L86 34 L96.4 24 L102 40 L98 58 H22Z'

const crown = drawing('crown', [120, 84], 3, [
  softFilter(3),
  '<linearGradient id="gold" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#fff0a8"/><stop offset=".4" stop-color="#ffd05a"/><stop offset="1" stop-color="#e0902c"/></linearGradient>',
  '<linearGradient id="band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe58c"/><stop offset=".3" stop-color="#fff3b8"/><stop offset="1" stop-color="#d9862a"/></linearGradient>',
  radial('blue', [[0, '#e6fdff'], [0.5, '#74dcfb'], [1, '#3a86dc']], 'cx=".36" cy=".3" r=".75"'),
  radial('pink', [[0, '#fff0fb'], [0.5, '#ff9fe0'], [1, '#c652c0']], 'cx=".36" cy=".3" r=".75"'),
].join(''), `
  ${shaded(BACK, '#b06a26', GOLD_INK, '', 3)}
  ${shaded(CROWN, 'url(#gold)', GOLD_INK, `
    ${patch('M33.6 15 L48.6 40.6 L46 72 Q38 44 33.6 15Z M60 8 L71.4 40.6 L72 74 Q63 44 60 8Z M86.4 15 L93.4 42 L94 72 Q86 44 86.4 15Z M113 24 L104 58 L98 62 Q104 44 113 24Z', '#bd6a1e', 0.38)}
    ${nib([11, 30], [16, 42], [19, 52], 1.6, '#fffbe0')}${nib([34, 22], [31, 34], [31, 44], 1.4, '#fffbe0')}${nib([58.6, 16], [54, 30], [53, 42], 1.6, '#fffbe0')}`, 3)}
  ${shaded('M13.6 49 Q60 73 106.4 49 L104 60.6 Q60 86.6 16 60.6Z', 'url(#band)', GOLD_INK, `${nib([17, 53], [38, 65], [62, 64.6], 1.2, '#fffef0')}`, 2.8)}
  ${[[7, 23, 5], [33.6, 14, 5.2], [60, 8.6, 6], [86.4, 14, 5.2], [113, 23, 5]].map(([x, y, r]) => shaded(round(x, y, r), 'url(#gold)', GOLD_INK, `<circle cx="${x - 1.6}" cy="${y - 1.6}" r="1.6" fill="#fffef0"/>`, 2.6)).join('')}
  ${shaded('M60 56.6 L67.6 65 L60 73.4 L52.4 65Z', 'url(#pink)', RUBY_INK, '', 2.4)}
  ${shaded(round(35, 64.6, 4), 'url(#blue)', '#285a9c', '', 2.2)}${shaded(round(85, 64.6, 4), 'url(#blue)', '#285a9c', '', 2.2)}`)

/** Stops on the run map, the pawns that walk between them and the crown of the boss. */
export const mapIcons = { battle, elite, rest, treasure, shop, mystery, relic, boss, pawn, pawnGirl, done, crown }
