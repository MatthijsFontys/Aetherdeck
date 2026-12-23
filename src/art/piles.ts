import { uri } from './icon'
import { gradient, nib, patch, radial, shaded, softFilter, svg } from './rig'

// Both piles are the same stack of cards, leaning away from each other. Everything is drawn flat,
// around the middle of the top card, and then tilted. Light comes from the upper right.
const W = 108
const H = 137
const R = 24
const TILT = { deck: 'matrix(.98 -.19 .33 .945 255 206)', discard: 'matrix(.98 .19 -.33 .945 225 206)' }

/** Rounded card with a thickness: `dx, dy` is the way its side shows, `x, y` shifts the whole card. */
function slab(dx: number, dy: number, x = 0, y = 0): string {
  const m = dx < 0 ? 1 : -1
  const ex = -Math.abs(dx)
  const len = Math.hypot(dx, dy)
  const nx = (-dy / len) * R
  const ny = (ex / len) * R
  const p = (px: number, py: number) => `${(px * m + x).toFixed(1)} ${(py + y).toFixed(1)}`
  const arc = (px: number, py: number) => `A${R} ${R} 0 0 ${m > 0 ? 1 : 0} ${p(px, py)}`
  const [w, h] = [W - R, H - R]
  return `M${p(-w + nx, -h + ny)} ${arc(-w, -H)} L${p(w, -H)} ${arc(W, -h)} L${p(W, h)} ${arc(w - nx, h - ny)} L${p(w - nx + ex, h - ny + dy)} ${arc(w + ex, H + dy)} L${p(-w + ex, H + dy)} ${arc(-W + ex, h + dy)} L${p(-W + ex, -h + dy)} ${arc(-w + nx + ex, -h + ny + dy)}Z`
}

const rect = (inset: number, r: number, attrs: string) =>
  `<rect x="${-W + inset}" y="${-H + inset}" width="${(W - inset) * 2}" height="${(H - inset) * 2}" rx="${r}" ${attrs}/>`

/** Sunken field on the top card: the upper right rim throws a shadow into it. */
const panel = (fill: string, ink: string, shade: string, inside: string) => shaded(
  'M-78 -118 H78 Q89 -118 89 -107 V107 Q89 118 78 118 H-78 Q-89 118 -89 107 V-107 Q-89 -118 -78 -118Z', fill, ink,
  `<path d="M-120 -140 H120 V140 H81 V-99 Q81 -109 71 -109 H-120Z" fill="${shade}" opacity=".4"/>${inside}`, 4)

interface Look { ink: string; line: string; sides: string[]; edge: string; shade: string }

/** Cards under the top one, from the bottom up: how far down, and how sloppily they were put there. */
const LAYERS: [number, number, number][] = [[2, 5, 1], [1, -4, 0], [0, 0, 0]]
const STEP: [number, number] = [18, 20]

function stack(kind: 'deck' | 'discard', look: Look, top: string, behind: (shapes: string) => string): string {
  const side = kind === 'deck' ? -1 : 1
  const [dx, dy] = [STEP[0] * side, STEP[1]]
  const cards = LAYERS.map(([n, jx, jy]) => slab(dx, dy, dx * n + jx, dy * n + jy))
  const shapes = cards.map((d) => `<path d="${d}"/>`).join('')
  const body = cards.map((d, i) => {
    const [n, jx, jy] = LAYERS[i]
    const [x, y] = [dx * n + jx, dy * n + jy]
    const corner = [x + (W - 7) * side, y + H - 7]
    return shaded(d, look.sides[i], look.line, `
      <path d="${slab(dx * 0.36, dy * 0.36, x, y)}" fill="none" stroke="${look.edge}" stroke-width="6" opacity=".6"/>
      ${patch(`M${corner} l${dx * 4} ${dy * 4} L${-side * 160} ${y + H + 80} L${-side * 160} ${y + H - 12}Z`, look.shade, 0.6, true)}`, 4)
  }).join('')
  return `<g transform="${TILT[kind]}">${behind(shapes)}<g fill="${look.ink}" stroke="${look.ink}" stroke-width="10" stroke-linejoin="round">${shapes}</g>${body}${top}</g>`
}

// ---------------------------------------------------------------- draw pile

const GOLD_INK = '#5b2c17'
const chevron = (y: number) => `M-66 ${y - 24} L0 ${y + 20} L66 ${y - 24} V${y - 7} L0 ${y + 37} L-66 ${y - 7}Z`

const deckTop = `
  ${shaded(slab(-0.1, 0.1), 'url(#face)', GOLD_INK, `
    ${rect(4, 20, 'fill="none" stroke="#ffe0a6" stroke-width="5" opacity=".7"')}
    ${nib([97, -96], [99, -50], [98, 10], 4, '#fff0c8', 0.9)}
    ${panel('url(#panel)', GOLD_INK, '#5f2b15', `
      <ellipse cx="0" cy="-4" rx="88" ry="100" fill="url(#shine)"/>
      ${rect(31, 5, 'fill="none" stroke="#eab163" stroke-width="3" opacity=".55"')}
      ${nib([-70, 60], [-58, 82], [-30, 98], 3, '#6b3319', 0.5)}${nib([-72, 78], [-66, 90], [-52, 99], 2.5, '#6b3319', 0.5)}
      ${nib([40, 84], [56, 88], [70, 72], 2.5, '#6b3319', 0.45)}
      ${nib([-66, -92], [-40, -99], [-8, -96], 2.5, '#ffd694', 0.5)}`)}
    ${nib([-100, -70], [-97, -40], [-100, 0], 3, '#a3602f', 0.6)}${nib([-98, 30], [-95, 44], [-97, 62], 2.5, '#a3602f', 0.6)}${nib([10, 127], [36, 124], [66, 127], 3, '#a3602f', 0.6)}${nib([-60, -128], [-20, -125], [30, -128], 3, '#fff0c8', 0.8)}`, 4)}
  <g stroke="${GOLD_INK}" stroke-width="5" stroke-linejoin="round" transform="translate(0 3)">
    <path d="${chevron(38)}" fill="#dd9238"/>
    <path d="${chevron(9)}" fill="#efb04c"/>
    <path d="M0 -76 L68 -30 L0 16 L-68 -30Z" fill="url(#gold)"/>
  </g>
  <path d="M0 -67 L59 -27 L48 -20 Q20 -42 -10 -60Z" fill="#fff9dc" opacity=".85"/>`

const deck = svg('0 0 480 480', 288, 288, [
  softFilter(9),
  '<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="13"/></filter><filter id="rim" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>',
  '<linearGradient id="face" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c37e44"/><stop offset=".55" stop-color="#e2a562"/><stop offset="1" stop-color="#f8cd8a"/></linearGradient>',
  '<linearGradient id="panel" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8f4c27"/><stop offset=".6" stop-color="#b56b38"/><stop offset="1" stop-color="#cf8748"/></linearGradient>',
  gradient('gold', [[0, '#fff0b0'], [1, '#f6bd55']]),
  radial('shine', [[0, '#ffc46a', 0.55], [1, '#ffc46a', 0]]),
].join(''), stack('deck',
  { ink: '#4a2316', line: GOLD_INK, sides: ['#a9683a', '#c17c45', '#d6965a'], edge: '#f3c386', shade: '#5a2a18' }, deckTop,
  (shapes) => `
    <g fill="#ffd55e" stroke="#ffd55e" stroke-width="44" stroke-linejoin="round" filter="url(#glow)" opacity=".9">${shapes}</g>
    <g fill="#fff4bd" stroke="#fff4bd" stroke-width="29" stroke-linejoin="round" filter="url(#rim)">${shapes}</g>`))

// ---------------------------------------------------------------- graveyard

const STONE_INK = '#3a3d55'
const CROSS = 'M-14 -82 H14 V-52 H45 V-25 H14 V45 H55 V72 H-55 V45 H-14 V-25 H-45 V-52 H-14Z'

const discardTop = `
  ${shaded(slab(0.1, 0.1), 'url(#stone)', STONE_INK, `
    ${rect(4, 20, 'fill="none" stroke="#f2f6fd" stroke-width="5" opacity=".75"')}
    ${panel('url(#slate)', '#666c86', '#565c77', `
      ${nib([-70, 88], [-30, 104], [40, 102], 3, '#6b7189', 0.6)}
      ${nib([-68, -92], [-40, -99], [-8, -96], 2.5, '#eef3fb', 0.7)}
      <g fill="#6b7189" opacity=".6"><circle cx="-62" cy="-74" r="5"/><circle cx="-48" cy="-84" r="3"/><circle cx="66" cy="20" r="5"/><circle cx="58" cy="34" r="3"/><circle cx="-70" cy="6" r="4"/></g>`)}
    <path d="M110 -84 L86 -76 L72 -84 L54 -74 M86 -76 L78 -60" fill="none" stroke="#50566f" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${patch('M-110 -68 L-101 -52 L-103 -40 L-110 -26Z', STONE_INK, 1)}${nib([-98, 20], [-95, 40], [-98, 66], 3, '#7c849b', 0.7)}${nib([0, 127], [30, 124], [66, 127], 3, '#7c849b', 0.7)}`, 4)}
  <path d="${CROSS}" fill="#f6f9ff" transform="translate(-4 5)" opacity=".85"/>
  ${shaded(CROSS, '#3d415a', STONE_INK, '<path d="M-14 -73 H7 V-43 H38 V-25 H7 V54 H48 V72 H-55 V54 H-14 V-25 H-45 V-43 H-14Z" fill="url(#cross)"/>', 4)}`

const discard = svg('0 0 480 480', 288, 288, [
  softFilter(9),
  '<linearGradient id="stone" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#99a1b5"/><stop offset=".55" stop-color="#bcc4d3"/><stop offset="1" stop-color="#e3e9f3"/></linearGradient>',
  '<linearGradient id="slate" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8a92a8"/><stop offset=".6" stop-color="#a9b1c3"/><stop offset="1" stop-color="#c6cedc"/></linearGradient>',
  gradient('cross', [[0, '#5a6079'], [1, '#6d748d']]),
].join(''), stack('discard',
  { ink: '#2c2e44', line: STONE_INK, sides: ['#80879e', '#979eb3', '#adb4c6'], edge: '#d5dce9', shade: '#34374f' }, discardTop,
  (shapes) => `<g fill="#173a2c" filter="url(#soft)" opacity=".5" transform="translate(4 12)">${shapes}</g>`))

/** Draw pile and discard pile, shown in the bottom corners. */
export const pileIcons = { deck: uri(deck), discard: uri(discard) }
