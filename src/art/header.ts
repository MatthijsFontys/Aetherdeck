import { uri } from './icon'
import { gradient, nib, patch, shaded, svg } from './rig'

// Light comes from the upper right, as on the heart and shield. Shown at about 30 pixels on a
// dark bar, so the shapes are big and light, and the marks on the map stay few.
const draw = (defs: string, body: string) => uri(svg('0 0 48 48', 192, 192, defs, body))

// ---------------------------------------------------------------- map, with folds at x = 17 and x = 31

const SHEET = 'M4 11.4 Q10.5 9.6 17 6 Q24 9.6 31 10.8 Q37.5 9.4 44 5.6 V36.6 Q37.5 40.6 31 42.6 Q24 41 17 37 Q10.5 40.8 4 42.6Z'
const MAP_INK = '#4f2f1a'
const DRAWN = '#9a6a3c'

const dot = ([x, y]: number[]) => `<circle cx="${x}" cy="${y}" r="1.25" fill="${DRAWN}"/>`

const map = draw(
  gradient('left', [[0, '#f9e6b6'], [0.45, '#f3d99f'], [1, '#d5ab6a']], 'h') + gradient('middle', [[0, '#dcb677'], [1, '#e6c68a']], 'h') + gradient('right', [[0, '#dcb475'], [0.4, '#fae5b3'], [1, '#fff4d2']], 'h'),
  shaded(SHEET, '#e6c68a', MAP_INK, `
    ${patch('M4 0 H17 V48 H4Z', 'url(#left)', 1)}
    ${patch('M17 0 H31 V48 H17Z', 'url(#middle)', 1)}
    ${patch('M31 0 H44 V48 H31Z', 'url(#right)', 1)}
    ${patch('M0 40 Q10.5 37.6 17 33.4 Q24 37.6 31 39.4 Q37.5 37.4 46 32 V48 H0Z', '#b67c3e', 0.28)}
    ${nib([17, 5], [17, 22], [17, 38], 0.6, '#8a5a30', 0.9)}
    ${nib([31, 9.8], [31, 26], [31, 43.6], 0.6, '#8a5a30', 0.9)}
    <path d="M6.6 23.4 L9.7 15.4 L11.6 18.4 L12.8 16.6 L15.2 20.6Z" fill="${DRAWN}" stroke="${DRAWN}" stroke-width="1" stroke-linejoin="round"/>
    ${[[9, 33.8], [13.2, 31.6], [20.4, 32.2], [24.4, 31.7], [28, 29.2], [33.8, 27.2]].map(dot).join('')}
    <path d="M34.8 15.9 L40.4 21.3 M40.3 14.1 L34.9 23.1" fill="none" stroke="#d8323a" stroke-width="2.7" stroke-linecap="round"/>`, 2.4),
)

// ---------------------------------------------------------------- coin, drawn lying flat and then tilted

const oval = (rx: number, ry: number, y = 0) => `M${-rx} ${y} A${rx} ${ry} 0 0 1 ${rx} ${y} A${rx} ${ry} 0 0 1 ${-rx} ${y}Z`
const COIN_INK = '#6b3a10'

/** Five-pointed star, flattened like the face of the coin. */
const starPath = (r: number, y: number) =>
  'M' + Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const s = i % 2 ? r * 0.56 : r
    return `${(Math.cos(a) * s).toFixed(1)} ${(Math.sin(a) * s * 0.64 + y).toFixed(1)}`
  }).join(' L') + 'Z'

const coin = draw(
  gradient('edge', [[0, '#b8691c'], [0.6, '#dc8f28'], [1, '#f2ab3a']], 'h') + gradient('rim', [[0, '#ffd45a'], [1, '#fff0a0']], 'h') + gradient('floor', [[0, '#f5ae2c'], [1, '#ffd048']]),
  `<g transform="translate(22 20.9) rotate(-33)">
    ${shaded(oval(20.6, 16.7, 3.7), 'url(#edge)', COIN_INK, `
      <path d="${oval(20.6, 13)}" fill="url(#rim)"/>
      <path d="${oval(15, 8.8)}" fill="#c67a1c"/>
      <path d="${oval(14.2, 7.5, 0.9)}" fill="url(#floor)"/>
      <path d="${starPath(8, 1.7)}" fill="#c67a1c" stroke="#c67a1c" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="${starPath(8, 0.6)}" fill="#fff3ae" stroke="#fff3ae" stroke-width="1.2" stroke-linejoin="round"/>
      ${nib([3, -10.2], [11.6, -8.9], [16.4, -3.2], 1.5, '#fff', 0.95)}`, 2.4)}
  </g>`,
)

export const headerIcons = { map, coin }
