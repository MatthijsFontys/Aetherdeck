import { gradient, radial, svg } from './rig'

type Circle = [x: number, y: number, r: number]

/** Puffy shape made of overlapping circles with one shared outline: treetops, bushes and clouds. */
function puff(circles: Circle[], fill: string, outline: string, light: string, shade: string, w = 5): string {
  const id = `p${Math.abs(circles.reduce((h, c) => (h * 31 + c[0] * 7 + c[1] * 13 + c[2]) | 0, 7))}`
  const all = (attrs: string) => circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`).join('')
  return `
    <clipPath id="${id}">${all('')}</clipPath>
    ${all(`fill="${outline}" stroke="${outline}" stroke-width="${w * 2}"`)}
    ${all(`fill="${shade}"`)}
    <g clip-path="url(#${id})">
      ${circles.map(([x, y, r]) => `<circle cx="${x - r * 0.08}" cy="${y - r * 0.16}" r="${r * 0.94}" fill="${fill}"/>`).join('')}
      ${circles.map(([x, y, r]) => `<path d="M${x - r * 0.62} ${y - r * 0.38} Q${x - r * 0.3} ${y - r * 0.84} ${x + r * 0.2} ${y - r * 0.72}" fill="none" stroke="${light}" stroke-width="${Math.max(4, r * 0.13)}" stroke-linecap="round" opacity=".75"/>`).join('')}
    </g>`
}

const LEAF = '#3f6b3a'
const leaves = (c: Circle[]) => puff(c, '#7cbb58', LEAF, '#a5d873', '#5d9c4b')
const farLeaves = (c: Circle[]) => puff(c, '#8fcb80', '#6aa668', '#afe09a', '#79b873', 3)
const bush = (c: Circle[]) => puff(c, '#569a4c', '#2f5a35', '#7dbd5c', '#417f43')

const tuft = (x: number, y: number, s = 1, c = '#5d9c42') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M-16 0 Q-14 -12 -20 -18 M-6 0 Q-6 -18 -8 -28 M4 0 Q6 -18 12 -26 M12 0 Q16 -10 22 -14" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`

const flower = (x: number, y: number, c: string, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-8" rx="6" ry="8" transform="rotate(${a})" fill="${c}" stroke="#00000030" stroke-width="1.5"/>`).join('')}<circle r="5" fill="#ffd95e"/></g>`

const trunk = (x: number, w: number, top: number, bottom: number) => `
  <path d="M${x - w * 0.42} ${top} C${x - w * 0.34} ${(top + bottom) / 2} ${x - w * 0.5} ${bottom - 40} ${x - w * 1.05} ${bottom} Q${x - w * 0.4} ${bottom - 10} ${x - w * 0.15} ${bottom + 8} Q${x + w * 0.3} ${bottom - 10} ${x + w * 1.05} ${bottom + 2} C${x + w * 0.5} ${bottom - 40} ${x + w * 0.34} ${(top + bottom) / 2} ${x + w * 0.46} ${top}Z" fill="url(#trunk)" stroke="#5a3b28" stroke-width="5" stroke-linejoin="round"/>
  <path d="M${x - w * 0.12} ${top + 60} Q${x - w * 0.02} ${(top + bottom) / 2} ${x - w * 0.2} ${bottom - 40} M${x + w * 0.18} ${top + 90} Q${x + w * 0.2} ${(top + bottom) / 2 + 30} ${x + w * 0.3} ${bottom - 50}" fill="none" stroke="#7a5236" stroke-width="5" stroke-linecap="round"/>`

export interface Layer {
  name: string
  x: number
  y: number
  w: number
  h: number
  svg: string
}

const layer = (name: string, x: number, y: number, w: number, h: number, body: string, defs = ''): Layer => ({
  name,
  x,
  y,
  w,
  h,
  svg: svg(`0 0 ${w} ${h}`, w * 1.5, h * 1.5, defs, body),
})

const wood = gradient('trunk', [[0, '#8d5f3e'], [0.5, '#a97650'], [1, '#855839']], 'h')

/** Ordered from back to front, in 1280x720 stage units. */
export const scenery: Layer[] = [
  layer('sky', 0, 0, 1280, 400, `<rect width="1280" height="400" fill="url(#sky)"/>`, gradient('sky', [[0, '#5fb8ee'], [1, '#d3f1fb']])),
  layer('cloud1', 330, 78, 200, 90, puff([[45, 56, 26], [85, 40, 32], [128, 48, 28], [160, 60, 20]], '#ffffff', '#b9dcf0', '#ffffff', '#dcedf8', 2)),
  layer('cloud2', 800, 70, 250, 110, puff([[50, 74, 28], [100, 52, 38], [152, 50, 34], [200, 72, 26]], '#ffffff', '#b9dcf0', '#ffffff', '#dcedf8', 2)),
  layer(
    'hills', 0, 210, 1280, 200,
    `<path d="M0 120 C120 60 260 70 380 120 C480 30 640 -10 800 70 C860 110 960 60 1080 74 C1180 84 1240 100 1280 90 V200 H0Z" fill="url(#hill)"/>
     <path d="M0 160 C200 110 420 130 560 150 C760 120 1000 120 1280 150 V200 H0Z" fill="#a6d98a"/>`,
    gradient('hill', [[0, '#86c9b4'], [1, '#a9dda9']]),
  ),
  layer(
    'farTrees', 0, 110, 1280, 260,
    `${trunk(250, 26, 110, 236)}${farLeaves([[205, 90, 44], [250, 58, 50], [300, 84, 46], [255, 108, 44]])}
     ${trunk(1010, 26, 120, 236)}${farLeaves([[962, 96, 42], [1008, 62, 50], [1056, 92, 44], [1010, 114, 42]])}
     ${farLeaves([[330, 224, 24], [364, 208, 30], [402, 226, 24]])}${farLeaves([[900, 226, 22], [932, 212, 28], [966, 228, 22]])}
     ${farLeaves([[516, 236, 16], [536, 222, 20], [560, 236, 16]])}`,
    wood,
  ),
  layer(
    'ground', 0, 330, 1280, 390,
    `<path d="M0 30 C240 -4 480 10 660 14 C880 4 1080 6 1280 28 V390 H0Z" fill="url(#grass)"/>
     <path d="M190 150 C330 84 940 78 1090 148 C1200 216 960 282 640 284 C300 284 80 222 190 150Z" fill="url(#clearing)"/>
     ${tuft(520, 92, 0.8)}${tuft(700, 150, 0.7)}${tuft(470, 250)}${tuft(810, 262, 0.9)}${tuft(260, 236)}${tuft(1010, 96, 0.8)}${tuft(600, 56, 0.6)}${tuft(1130, 262)}
     ${flower(196, 100, '#ff9d9d', 0.8)}${flower(560, 200, '#ffffff', 0.7)}${flower(1070, 130, '#ffd0ec', 0.8)}${flower(690, 82, '#ffffff', 0.55)}${flower(330, 296, '#bfe3ff')}${flower(930, 300, '#ffb3a6')}${flower(1086, 212, '#ffe08a', 0.9)}`,
    gradient('grass', [[0, '#a5d86c'], [1, '#79b84e']]) + radial('clearing', [[0, '#d6f09a', 0.9], [0.7, '#c8e88a', 0.55], [1, '#c8e88a', 0]]),
  ),
  layer(
    'sign', 700, 262, 110, 120,
    `<path d="M48 14 h14 v92 h-14z" fill="#9b6a45" stroke="#5a3b28" stroke-width="4" stroke-linejoin="round"/>
     <path d="M10 40 L26 22 H92 Q96 22 96 27 V54 Q96 58 92 58 H26Z" fill="#bf8a5a" stroke="#5a3b28" stroke-width="4" stroke-linejoin="round"/>
     <path d="M34 34 H84 M30 46 H70" stroke="#9b6a45" stroke-width="3" stroke-linecap="round"/>
     <path d="M16 96 h12 v-16 h-12z" fill="#fff1dc" stroke="#6b4637" stroke-width="3" stroke-linejoin="round"/>
     <path d="M2 84 C2 60 42 60 42 84 Q22 92 2 84Z" fill="#e8694f" stroke="#6b3337" stroke-width="3"/><circle cx="16" cy="74" r="4" fill="#ffe9d2"/><circle cx="29" cy="78" r="3" fill="#ffe9d2"/>
     ${tuft(74, 108, 0.7)}`,
  ),
  layer('trunkL', 20, 90, 260, 330, trunk(110, 78, 20, 312), wood),
  layer('treeL', -90, -90, 440, 300, leaves([[60, 180, 74], [150, 212, 66], [250, 204, 68], [340, 170, 62], [310, 90, 74], [200, 100, 96], [90, 90, 80]])),
  layer('trunkR', 1010, 90, 260, 330, trunk(150, 78, 20, 312), wood),
  layer('treeR', 940, -90, 440, 300, leaves([[380, 180, 74], [290, 212, 66], [190, 204, 68], [100, 170, 62], [130, 90, 74], [240, 100, 96], [350, 90, 80]])),
  layer('bushSideL', -40, 300, 200, 130, bush([[40, 80, 44], [92, 62, 42], [140, 90, 32]]) + flower(70, 66, '#ffcf6b') + flower(112, 92, '#ff9bb0', 0.9)),
  layer('bushSideR', 1130, 300, 200, 130, bush([[60, 90, 34], [106, 64, 42], [160, 80, 44]]) + flower(92, 90, '#ff9bb0', 0.9) + flower(128, 62, '#ffcf6b')),
  layer('bushL', -60, 560, 330, 200, bush([[60, 90, 72], [150, 120, 62], [230, 158, 52], [90, 170, 70]]) + flower(188, 108, '#bfe3ff')),
  layer('bushR', 1010, 560, 330, 200, bush([[270, 90, 72], [180, 120, 62], [100, 158, 52], [240, 170, 70]]) + flower(140, 116, '#ffb3a6')),
]
