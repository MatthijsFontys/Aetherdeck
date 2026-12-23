import { hem, light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// Three opera singers who happen to be tree frogs. Light comes from the upper right, shadows fall
// to the lower left. All three share one drawing scale, so their lines are equally thin in the game.

type Point = [number, number]
/** A spot on a limb, and how thick the limb is there. */
type Bead = [x: number, y: number, r: number]

interface Palette {
  /** From the shadow side to the light. */
  skin: [string, string, string]
  shade: string
  ink: string
  /** Blotches on the crown and the legs. */
  mark: string
  glint: string
  /** Throat, belly and lower jaw, from the light to the shadow. */
  pale: [string, string, string]
  paleShade: string
  /** Line between the chin and the throat. */
  chin: string
  pad: string
  lid: [string, string]
  eye: [string, string, string]
}

interface Limb {
  beads: Bead[]
  palm: Point
  /** Angle in degrees (0 is right, 90 is down) and length. */
  fingers: [number, number][]
  /** How much the fingers bend, in degrees. */
  curl?: number
}

interface Build {
  /** Middle, width, height and tilt of the head. */
  head: { x: number; y: number; sx: number; sy: number; tilt: number }
  body: string
  belly: string
  /** Lines and shadows on the belly. */
  folds: string
  legs: { beads: Bead[]; toes: Point[] }[]
  armL: Limb
  armR: Limb
  /** How the upper lids hang: height at the outer and the inner corner, from -1 (open) to 1 (closed). */
  lids: [outer: number, inner: number]
  lashes?: boolean
  clothing: Part
  cape?: Part
  defs: string
  /** The parts that lie on the body, from back to front. */
  order: string[]
}

const n = (v: number) => v.toFixed(1)
const rad = (deg: number) => (deg * Math.PI) / 180

/** Round tube through a few beads. */
function tube(beads: Bead[]): string {
  const at = (i: number) => beads[Math.max(0, Math.min(beads.length - 1, i))]
  const line: Bead[] = []
  for (let i = 0; i < beads.length - 1; i++) {
    for (let s = 0; s < 36; s++) {
      const t = s / 36
      line.push([0, 1, 2].map((k) => {
        const [a, b, c, d] = [at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k]]
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
      }) as Bead)
    }
  }
  line.push(at(beads.length))
  const facing = line.map((_, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]]
    return Math.atan2(b[1] - a[1], b[0] - a[0])
  })
  const spot = (i: number, turn: number) => {
    const [x, y, r] = line[i]
    return `${n(x + Math.cos(facing[i] + turn) * r)} ${n(y + Math.sin(facing[i] + turn) * r)}`
  }
  const cap = (i: number, from: number) => Array.from({ length: 17 }, (_, s) => spot(i, from + (s / 16) * Math.PI))
  const last = line.length - 1
  return `M${[...line.map((_, i) => spot(i, -Math.PI / 2)), ...cap(last, -Math.PI / 2), ...line.map((_, i) => spot(last - i, Math.PI / 2)), ...cap(0, Math.PI / 2)].join('L')}Z`
}

const oval = (x: number, y: number, rx: number, ry = rx) => {
  const [a, b] = [rx * 0.552, ry * 0.552]
  return `M${n(x - rx)} ${n(y)}C${n(x - rx)} ${n(y - b)} ${n(x - a)} ${n(y - ry)} ${n(x)} ${n(y - ry)}C${n(x + a)} ${n(y - ry)} ${n(x + rx)} ${n(y - b)} ${n(x + rx)} ${n(y)}C${n(x + rx)} ${n(y + b)} ${n(x + a)} ${n(y + ry)} ${n(x)} ${n(y + ry)}C${n(x - a)} ${n(y + ry)} ${n(x - rx)} ${n(y + b)} ${n(x - rx)} ${n(y)}Z`
}

/** Area around a few shapes, with room for the outline. */
function around(shapes: string[], room = 12): Part['box'] {
  const all = shapes.join(' ').match(/-?[\d.]+/g)!.map(Number)
  const [xs, ys] = [0, 1].map((k) => all.filter((_, i) => i % 2 === k))
  const [x, y] = [Math.floor(Math.min(...xs)) - room, Math.floor(Math.min(...ys)) - room]
  return [x, y, Math.ceil(Math.max(...xs)) + room - x, Math.ceil(Math.max(...ys)) + room - y]
}

let clips = 0

/** Overlapping shapes that become one: a single outline, and a cel shadow along the lower left. */
function fused(shapes: string[], p: Palette, inside = '', ink = p.ink): string {
  const id = `f${clips++}`
  const d = shapes.join('')
  return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="10.5" stroke-linejoin="round"/>
    <clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${p.shade}"/><path d="${d}" fill="url(#skin)" transform="translate(6 -6)"/>${inside}</g>`
}

/** Arm with a slender hand. The fingers end in the round pads of a tree frog. */
function arm({ beads, palm: [x, y], fingers, curl = 5 }: Limb, p: Palette, ink?: string) {
  const [, , wrist] = beads[beads.length - 1]
  const tip = (a: number, length: number): Point => [x + Math.cos(rad(a)) * length, y + Math.sin(rad(a)) * length]
  const shapes = [
    tube([...beads, [x, y, wrist * 1.15]]),
    oval(beads[1][0], beads[1][1], beads[1][2]),
    ...fingers.map(([a, length]) => {
      const [mx, my] = tip(a + curl, length * 0.55)
      return tube([[x, y, 9], [mx, my, 6.5], [...tip(a, length), 6]])
    }),
  ]
  const pads = fingers.map(([a, length]) => oval(...tip(a, length), 9))
  const [first, second] = beads
  const gleam = nib([(first[0] + second[0]) / 2 + 6, (first[1] + second[1]) / 2 - 6], [second[0] + 4, second[1] - 4], [(beads[2][0] + second[0]) / 2 + 3, (beads[2][1] + second[1]) / 2 - 3], 2.4, p.glint, 0.55)
  return {
    box: around([...shapes, ...pads]),
    svg: fused([...shapes, ...pads], p, `${pads.map((d) => `<path d="${d}" fill="${p.pad}"/>`).join('')}${fingers.map(([a, length]) => { const [u, v] = tip(a, length); return `<path d="${oval(u + 3, v - 4, 3.6, 2.6)}" fill="#fff" opacity=".8"/>` }).join('')}${gleam}`, ink),
  }
}

function frog(p: Palette, b: Build): RigArt {
  // ---- the head is drawn around 0,0 and then fitted, so the lines keep their width
  const { x: hx, y: hy, sx, sy, tilt } = b.head
  const [cos, sin] = [Math.cos(rad(tilt)), Math.sin(rad(tilt))]
  const at = (x: number, y: number): Point => [+(hx + x * sx * cos - y * sy * sin).toFixed(1), +(hy + x * sx * sin + y * sy * cos).toFixed(1)]
  const fit = (d: string) => d.replace(/(-?[\d.]+)[ ,](-?[\d.]+)/g, (_, x, y) => at(+x, +y).join(' '))
  const pts = (points: string) => outline(points.split(' ').map((s) => `${at(...(s.replace('!', '').split(',').map(Number) as Point)).join(',')}${s.endsWith('!') ? '!' : ''}`).join(' '))
  const pen = (from: Point, bend: Point, to: Point, w: number, color = p.ink, opacity = 1) => nib(at(...from), at(...bend), at(...to), w, color, opacity)

  const skull = pts('-122,4 -114,-34 -80,-60 -20,-68 50,-68 98,-50 122,-14 118,22 92,48 40,62 -20,64 -78,56 -112,36')
  const bulges = [fit(oval(-62, -62, 36, 40)), fit(oval(50, -66, 45, 47))]
  const jaw = fit('M-140 26 C-100 40 -44 36 0 38 C46 40 90 32 140 8 L140 90 L-140 90Z')

  // ---- eyes
  const balls = [{ x: -67, y: -64, rx: 25, ry: 25, look: -5, side: -1 }, { x: 45, y: -68, rx: 32, ry: 32, look: -7, side: 1 }]
  const eye = ({ x, y, rx, ry, look, side }: (typeof balls)[number]) => {
    const [outer, inner] = b.lids.map((v) => y + v * ry)
    const [o, i] = [x + side * rx * 1.15, x - side * rx * 1.15]
    const bow = (outer + inner) / 2 - ry * 0.22
    return `${shaded(fit(oval(x, y, rx, ry)), 'url(#eye)', p.ink, `
      <path d="${fit(oval(x + look, y + ry * 0.24, rx * 0.5, ry * 0.3))}" fill="${p.ink}"/>
      <path d="${fit(`M${o} ${outer} Q${x} ${bow} ${i} ${inner} L${i} ${y - ry * 2} L${o} ${y - ry * 2}Z`)}" fill="url(#lid)" stroke="${p.ink}" stroke-width="6"/>
      <path d="${fit(oval(x + look + rx * 0.3, y + ry * 0.12, rx * 0.15, ry * 0.15))}" fill="#fff"/>`, 4)}
      ${pen([x - rx * 0.1, y - ry * 0.8], [x + rx * 0.4, y - ry * 0.82], [x + rx * 0.72, y - ry * 0.45], 2.4, p.glint, 0.8)}
      ${b.lashes ? [[0.86, -0.42, 1.36, -0.62, 1.72, -1.16, 6.5], [0.98, 0.02, 1.42, -0.06, 1.74, -0.42, 5]].map(([u, v, w, z, q, t, thick]) => pen([x + side * rx * u, y + ry * v], [x + side * rx * w, y + ry * z], [x + side * rx * q, y + ry * t], thick)).join('') : ''}`
  }
  const eyes = balls.map(eye).join('')
  const eyeBox = around(balls.map(({ x, y, rx, ry }) => fit(oval(x, y, rx * 1.8, ry * 1.4))), 8)

  // ---- the open mouth hangs from the upper lip and covers the closed jaw
  const open = pts('-108,20! -60,2 0,4 56,2 106,-4! 122,24 108,58 78,86 36,107 -14,113 -62,102 -96,76 -112,46')
  const hole = pts('-92,16! -60,2 0,4 56,2 92,-1! 86,40 66,72 28,91 -14,95 -54,85 -81,56')
  const singing = [open, hole]

  const throat = pts('-50,16 -30,6 20,6 42,14 68,40 80,68 70,96 36,116 -6,121 -50,113 -80,90 -85,62 -72,36')
  /** No line where the arm grows out of the chest. The circle cuts the line at a slant, so it ends in a point. */
  const shoulder = (limb: Limb) => {
    const [x, y, r] = limb.beads[0]
    return `<radialGradient id="${limb === b.armL ? 'inkL' : 'inkR'}" gradientUnits="userSpaceOnUse" cx="${x + (x < 240 ? 1 : -1) * r * 0.45}" cy="${y}" r="${r * 1.15}"><stop offset=".95" stop-color="${p.ink}" stop-opacity="0"/><stop offset="1" stop-color="${p.ink}"/></radialGradient>`
  }

  const legs = b.legs.map(({ beads, toes }) => {
    const [x, y, r] = beads[beads.length - 1]
    const pads = toes.map(([dx, dy]) => oval(x + dx, y + dy, 11.5, 9.5))
    const shapes = [tube(beads), ...toes.map(([dx, dy]) => tube([[x, y, r], [x + dx * 0.55, y + dy * 0.62, 8], [x + dx, y + dy, 6.5]])), ...pads]
    const [knee, shin] = [beads[1], beads[2]]
    return {
      shapes,
      svg: fused(shapes, p, `${pads.map((d) => `<path d="${d}" fill="${p.pad}"/>`).join('')}
        ${patch(tube([[knee[0] - 8, knee[1] - 34, 8], [knee[0] + 4, knee[1] - 26, 9]]), p.mark, 0.5)}${patch(oval(knee[0] + 6, knee[1] - 4, 9, 7), p.mark, 0.5)}
        ${nib([knee[0] + knee[2] * 0.5, knee[1] - 16], [knee[0] + knee[2] * 0.72, knee[1] + 4], [(knee[0] + shin[0]) / 2 + shin[2] * 0.6, (knee[1] + shin[1]) / 2], 2.6, p.glint, 0.6)}
        ${toes.map(([dx, dy]) => `<path d="${oval(x + dx + 3, y + dy - 3.5, 4, 2.6)}" fill="#fff" opacity=".8"/>`).join('')}`),
    }
  })

  const [armL, armR] = [arm(b.armL, p, b.order.includes('armL') ? 'url(#inkL)' : p.ink), arm(b.armR, p, b.order.includes('armR') ? 'url(#inkR)' : p.ink)]
  const joint = (limb: Limb): Point => [limb.beads[0][0], limb.beads[0][1]]
  const back = (name: string) => (b.order.includes(name) ? { parent: 'body' } : {})

  const parts: Part[] = [
    { name: 'legs', box: around(legs.flatMap((l) => l.shapes)), pivot: [240, 496], svg: legs.map((l) => l.svg).join('') },
    { name: 'armL', ...back('armL'), pivot: joint(b.armL), ...armL },
    { name: 'armR', ...back('armR'), pivot: joint(b.armR), ...armR },
    {
      name: 'body', box: around([outline(b.body)]), pivot: [240, 470],
      svg: shaded(outline(b.body), 'url(#skin)', p.ink, `
        ${shaded(outline(b.belly), 'url(#pale)', p.shade, b.folds, 4)}
        ${patch(oval(hx - 8, hy + 52 * sy, 116 * sx, 56 * sy), p.shade, 0.4)}`, 6),
    },
    {
      name: 'throat', parent: 'body', box: around([throat]), pivot: at(-6, 34),
      svg: shaded(throat, 'url(#pouch)', p.ink, `
        ${patch(fit('M-110 0 L-52 0 C-72 50 -46 102 66 98 L66 130 L-110 130Z'), p.paleShade, 0.4)}
        ${patch(fit('M-110 0 L110 -10 L110 50 C60 76 -50 86 -110 66Z'), p.paleShade, 0.55, true)}
        ${pen([-52, 78], [-20, 94], [18, 92], 2, p.paleShade, 0.9)}${pen([56, 72], [58, 88], [36, 100], 4, '#fff', 0.95)}`, 5),
    },
    {
      name: 'head', parent: 'body', box: around([skull, ...bulges]), pivot: at(10, 46),
      svg: fused([skull, ...bulges], p, `
        ${patch(fit(oval(-6, -44, 13, 8)), p.mark, 0.5)}${patch(fit(oval(-20, -26, 6, 4)), p.mark, 0.5)}${patch(fit(oval(6, -26, 7, 5)), p.mark, 0.5)}
        ${patch(pts('70,-40 96,-38 118,-18 134,16 116,8 94,-14'), p.mark, 0.6)}
        ${patch(fit('M-130 22 C-90 8 -40 14 0 16 C46 18 90 10 130 -6 L130 60 L-130 60Z'), p.shade, 0.4)}
        <path d="${jaw}" fill="url(#pale)" stroke="${p.shade}" stroke-width="3"/>
        ${patch(fit('M-130 44 C-100 50 -30 54 30 52 C70 50 100 40 130 20 L130 90 L-130 90Z'), p.paleShade, 0.45)}
        <path d="${fit(oval(-44, -44, 42, 20))}" fill="url(#sheen)"/>${pen([-4, -58], [14, -62], [28, -52], 4, p.glint, 0.7)}
        ${pen([-86, -16], [-80, -22], [-72, -18], 3)}${pen([-44, -14], [-36, -20], [-28, -14], 3)}
        ${pen([60, -108], [84, -102], [90, -74], 4, p.glint, 0.85)}${pen([-56, -98], [-38, -96], [-30, -74], 3.4, p.glint, 0.8)}`, 'url(#chin)'),
    },
    b.clothing,
    ...(['mouth', 'mouthHurt'] as const).map((name): Part => ({
      name, parent: 'head', hidden: name === 'mouthHurt', box: around([fit('M-124 -34 L124 60')]), pivot: at(-10, 20),
      svg: name === 'mouth'
        // A sneer: the front corner hangs down, the other one is pulled up.
        ? `${pen([-114, 30], [-84, 6], [-4, 17], 4.6)}${pen([-44, 14.5], [50, 24], [108, -6], 4.6)}${pen([102, -15], [112, -8], [109, 6], 3.4)}${pen([-116, 22], [-117, 30], [-108, 36], 3)}`
        : shaded(pts('-90,22! -62,8 -30,16 4,6 36,12 80,0! 76,24 40,26 6,34 -30,30 -60,38'), '#7c1c40', p.ink, patch(fit('M-90 40 C-50 20 10 24 60 14 L60 60 L-90 60Z'), '#f27a8c', 1), 5),
    })),
    {
      name: 'sing', parent: 'head', hidden: true, box: around(singing), pivot: at(0, 14),
      svg: `${shaded(open, 'url(#skin)', p.ink, `${patch(fit('M-120 0 L-98 10 C-96 80 -30 116 50 100 L30 130 L-120 130Z'), p.shade, 0.7)}${pen([97, 26], [90, 62], [64, 88], 3, p.glint, 0.7)}`, 5.5)}
        ${shaded(hole, 'url(#maw)', p.ink, `
          ${patch(pts('-66,100 -62,66 -34,50 -4,58 24,48 56,60 62,100'), '#f0647c', 1)}${pen([-6, 62], [-10, 78], [-8, 92], 3, '#b22a56', 0.8)}${pen([24, 56], [40, 58], [46, 70], 3.4, '#ffc0c0', 0.9)}
          ${patch(pts('-14,0 14,0 8,20 6,34 0,38 -6,34 -8,20'), '#c93a62', 1)}`, 5)}`,
    },
    { name: 'eyes', parent: 'head', box: eyeBox, pivot: at(-10, -58), svg: eyes },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: eyeBox, pivot: at(-10, -58),
      svg: `<g fill="none" stroke="${p.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="${fit('M-84 -80 L-50 -62 L-82 -50')}"/><path d="${fit('M72 -86 L22 -66 L70 -48')}"/></g>`,
    },
  ]
  if (b.cape) parts.unshift(b.cape)

  const named = (name: string) => parts.find((q) => q.name === name)!
  const onBody = b.order.map(named)
  const rest = parts.filter((q) => !b.order.includes(q.name))
  const spot = rest.findIndex((q) => q.name === 'body') + 1

  return {
    textureScale: 0.5,
    origin: [240, 500],
    defs: [
      softFilter(9),
      light('skin', [120, 460, 350, 40], [[0, p.skin[0]], [0.5, p.skin[1]], [1, p.skin[2]]]),
      light('pale', [120, 440, 320, 120], [[0, p.pale[2]], [0.5, p.pale[1]], [1, p.pale[0]]]),
      radial('pouch', [[0, '#ffffff'], [0.4, p.pale[0]], [1, p.pale[1]]], 'cx="0.66" cy="0.5" r="0.7"'),
      gradient('lid', [[0, p.lid[1]], [1, p.lid[0]]]),
      gradient('eye', [[0.2, p.eye[0]], [0.65, p.eye[1]], [1, p.eye[2]]]),
      gradient('maw', [[0, '#3f0c30'], [1, '#8c1f48']]),
      light('chin', [0, hy + 44 * sy, 0, hy + 62 * sy], [[0, p.ink], [1, p.chin]]),
      radial('sheen', [[0, p.glint, 0.6], [1, p.glint, 0]]),
      shoulder(b.armL), shoulder(b.armR),
      b.defs,
    ].join(''),
    parts: [...rest.slice(0, spot), ...onBody, ...rest.slice(spot)],
  }
}

// ---------------------------------------------------------------- the bass

const WINE = '#5c0f30'
const lobeL = outline('214,250! 186,222 158,210 140,214 136,240 140,272 152,284 182,276')
const lobeR = outline('226,250! 254,220 284,208 302,214 306,240 302,270 288,282 258,274')

export const frogBassArt = frog({
  skin: ['#1a4c98', '#1c78b4', '#35bcd2'], shade: '#123a7c', ink: '#0f2458', mark: '#123f86', glint: '#c8fbff',
  pale: ['#fff8e2', '#f8e6c6', '#d9bfae'], paleShade: '#b08f9c', chin: '#6d6590', pad: '#7fe0de',
  lid: ['#1d5fa6', '#2f9cc8'], eye: ['#ff9d1c', '#ffc83a', '#fff2a0'],
}, {
  head: { x: 224, y: 126, sx: 1.1, sy: 1, tilt: 5 },
  body: '160,168 124,214 102,276 98,342 120,404 168,438 236,448 308,438 354,400 368,338 354,268 330,210 296,170 228,156',
  belly: '140,160 112,220 104,290 114,360 148,412 206,430 264,414 298,362 304,292 290,220 270,165',
  folds: `${patch('M90 200 L134 210 C126 300 140 390 230 432 L90 440Z', '#b08f9c', 0.4)}${nib([130, 374], [190, 402], [268, 378], 3, '#b08f9c', 0.8)}${nib([152, 402], [200, 418], [244, 404], 2.4, '#b08f9c', 0.7)}`,
  legs: [
    { beads: [[170, 382, 36], [146, 430, 33], [144, 469, 15]], toes: [[-54, 12], [-18, 22], [18, 20]] },
    { beads: [[310, 382, 36], [334, 428, 34], [320, 469, 15]], toes: [[-44, 16], [-6, 23], [34, 18]] },
  ],
  armL: { beads: [[146, 226, 26], [96, 312, 19], [50, 276, 13]], palm: [34, 260], fingers: [[172, 42], [198, 50], [224, 48], [290, 40]], curl: -16 },
  armR: { beads: [[330, 240, 26], [400, 308, 20], [312, 322, 13]], palm: [284, 316], fingers: [[150, 52], [175, 62], [199, 58], [243, 40]] },
  lids: [-0.4, 0.06],
  defs: light('silk', [150, 290, 290, 210], [[0, '#a3153f'], [0.5, '#d92a4c'], [1, '#ff6a62']]),
  clothing: {
    name: 'clothing', parent: 'body', box: [122, 196, 196, 102], pivot: [220, 236],
    svg: `<g transform="translate(24 26) scale(0.89)">${shaded(lobeL, 'url(#silk)', WINE, `${patch('M130 250 C160 262 190 262 216 250 L190 290 L130 296Z', '#7c1038', 0.45)}${nib([206, 248], [180, 238], [158, 240], 3, WINE, 0.7)}${nib([204, 256], [184, 262], [170, 262], 2.4, WINE, 0.6)}${nib([148, 222], [166, 222], [184, 234], 3.4, '#ffc2b0', 0.8)}`)}
      ${shaded(lobeR, 'url(#silk)', WINE, `${patch('M222 252 C254 264 284 262 312 246 L306 292 L230 292Z', '#7c1038', 0.45)}${nib([234, 248], [258, 236], [282, 238], 3, WINE, 0.7)}${nib([236, 256], [256, 262], [272, 260], 2.4, WINE, 0.6)}${nib([268, 220], [284, 214], [297, 222], 3.4, '#ffc2b0', 0.8)}`)}
      ${shaded(outline('206,236 220,231 234,236 238,250 234,265 220,270 206,265 202,250'), '#c01f46', WINE, `${patch('M196 246 C210 262 226 262 240 256 L240 276 L196 276Z', '#7c1038', 0.5)}${nib([220, 238], [230, 240], [231, 252], 3, '#ffc2b0', 0.9)}`)}</g>`,
  },
  order: ['throat', 'clothing', 'armR'],
})

// ---------------------------------------------------------------- the tenor

const NIGHT = '#241a5c'
const CAPE = outline('186,184! 240,176 292,190! 330,226 366,290 396,350 442,398! 414,404 398,418! 372,410 350,420! 326,408 300,412! 270,400 232,396! 200,300')
const DRAPE = outline('146,196! 180,206 224,206 288,184! 308,204 318,236! 280,244 240,262 206,284! 176,262 136,240!')

export const frogTenorArt = frog({
  skin: ['#cc3420', '#f2662c', '#ffa446'], shade: '#b02a2c', ink: '#6a1a26', mark: '#b5301f', glint: '#fff0c0',
  pale: ['#fffaea', '#ffeccb', '#f0c8a4'], paleShade: '#d08c78', chin: '#a8503c', pad: '#ffd27a',
  lid: ['#c8402a', '#f07a38'], eye: ['#1fa08c', '#5fe0b4', '#eaffd8'],
}, {
  head: { x: 214, y: 126, sx: 0.88, sy: 0.92, tilt: 9 },
  body: '176,170 146,210 132,258 142,310 166,350 206,372 250,366 282,336 292,284 284,224 262,172',
  belly: '166,170 138,214 128,260 136,310 158,344 192,356 224,338 238,290 238,230 234,170',
  folds: `${patch('M120 220 L152 230 C150 290 170 340 220 360 L120 370Z', '#d08c78', 0.4)}${nib([154, 322], [184, 338], [218, 324], 2.6, '#d08c78', 0.8)}`,
  legs: [
    { beads: [[196, 350, 30], [150, 398, 21], [158, 470, 11]], toes: [[-52, 14], [-20, 22], [16, 21]] },
    { beads: [[250, 346, 33], [312, 396, 24], [288, 470, 12]], toes: [[-42, 16], [-6, 22], [32, 18]] },
  ],
  armL: { beads: [[160, 220, 20], [96, 232, 14], [54, 162, 10]], palm: [46, 142], fingers: [[186, 36], [214, 48], [240, 50], [300, 42]], curl: -16 },
  armR: { beads: [[284, 220, 21], [366, 276, 15], [306, 312, 10]], palm: [286, 308], fingers: [[134, 40], [159, 52], [183, 52], [226, 36]] },
  lids: [-0.5, 0.14],
  defs: [
    light('cape', [230, 420, 420, 220], [[0, '#2f2a86'], [0.5, '#4a40ac'], [1, '#7a5cd6']]),
    light('drape', [150, 270, 310, 190], [[0, '#352e92'], [0.5, '#5447b8'], [1, '#8a6ae4']]),
    radial('gem', [[0, '#eafff4'], [0.4, '#4fe0b0'], [1, '#13806e']], 'cx="0.65" cy="0.3" r="0.8"'),
  ].join(''),
  cape: {
    name: 'cape', box: [170, 164, 288, 270], pivot: [250, 196],
    svg: shaded(CAPE, 'url(#cape)', NIGHT, `
      ${patch('M180 180 L262 180 C280 280 300 360 330 430 L180 430Z', NIGHT, 0.4)}${patch('M330 226 C340 300 360 360 392 424 L352 424 C330 360 312 290 306 220Z', NIGHT, 0.35)}
      ${hem(CAPE, 6)}${nib([336, 252], [372, 330], [416, 384], 3, '#cbb8ff', 0.6)}`),
  },
  clothing: {
    name: 'clothing', parent: 'body', box: [122, 170, 210, 128], pivot: [218, 206],
    svg: `${shaded(DRAPE, 'url(#drape)', NIGHT, `
      ${patch('M130 190 L170 200 C176 230 190 250 214 290 L130 260Z', NIGHT, 0.4)}
      ${nib([200, 216], [180, 224], [164, 238], 3, NIGHT, 0.6)}${nib([224, 214], [252, 220], [282, 214], 3, NIGHT, 0.6)}${nib([214, 226], [222, 242], [240, 248], 3, NIGHT, 0.6)}
      ${hem(DRAPE, 6)}`)}
      <path d="${oval(206, 252, 18, 19)}" fill="#f0bc4e" stroke="#6d4526" stroke-width="4"/><path d="${oval(206, 252, 10, 11)}" fill="url(#gem)" stroke="#6d4526" stroke-width="2"/>`,
  },
  order: ['armR', 'clothing', 'throat'],
})

// ---------------------------------------------------------------- the soprano

const PLUM = '#7a589e'
/** Feather from the collar, pointing along `a` in degrees. The splits in its edge keep it from looking like a leaf. */
function plume(x: number, y: number, a: number, length: number, width: number): string {
  const spot = (t: number, side = 0): Point => [x + Math.cos(rad(a)) * length * t - Math.sin(rad(a)) * side * width, y + Math.sin(rad(a)) * length * t + Math.cos(rad(a)) * side * width]
  const edge = '0,-.5 .3,-.9 .6,-1 .84,-.76 1,-.2! .97,.3 .86,.72! .76,.52! .66,.94 .46,1.06! .4,.84! .2,.84 0,.5'
  const d = outline(edge.split(' ').map((p) => `${spot(...(p.replace('!', '').split(',').map(Number) as Point)).map(n).join(',')}${p.endsWith('!') ? '!' : ''}`).join(' '))
  return shaded(d, 'url(#down)', PLUM, `
    ${patch(tube([[...spot(0, 0.75), width * 0.6], [...spot(0.95, 0.75), width * 0.45]]), '#b79ad8', a < 100 ? 0.35 : 0.55)}${nib(spot(0.1), spot(0.5, 0.12), spot(0.9, -0.1), 1.8, PLUM, 0.6)}`, 4)
}
/** Around the neck, from the outer sides to the middle, so the middle lies on top. */
const COLLAR = [0, 7, 1, 6, 2, 5, 3, 4].map((i) => {
  const a = 190 - i * 28.6
  return [234 + Math.cos(rad(a)) * 58, 289 + Math.sin(rad(a)) * 22, a] as const
})

export const frogSopranoArt = frog({
  skin: ['#8a24b0', '#cf46c8', '#ff8ace'], shade: '#82209c', ink: '#4a1060', mark: '#8f2ab4', glint: '#ffe6fb',
  pale: ['#fffafa', '#ffe8ec', '#eebfd8'], paleShade: '#c284bc', chin: '#97559f', pad: '#ffc2e6',
  lid: ['#6a2cc0', '#a04ae0'], eye: ['#ffa51e', '#ffd84a', '#fffbc0'],
}, {
  head: { x: 226, y: 218, sx: 0.84, sy: 0.84, tilt: 7 },
  body: '188,262 162,298 148,344 156,394 188,426 238,434 290,424 320,388 324,340 308,296 282,262',
  belly: '176,262 152,300 144,346 152,390 180,416 216,420 250,400 266,356 264,300 256,262',
  folds: `${patch('M130 300 L172 306 C166 360 186 400 240 424 L130 440Z', '#c284bc', 0.4)}${nib([172, 390], [204, 406], [238, 392], 2.6, '#c284bc', 0.8)}`,
  legs: [
    { beads: [[178, 394, 28], [168, 438, 25], [172, 473, 12]], toes: [[-48, 11], [-18, 18], [14, 17]] },
    { beads: [[297, 400, 24], [312, 436, 26], [296, 473, 12]], toes: [[-38, 13], [-5, 18], [30, 14]] },
  ],
  armL: { beads: [[180, 324, 19], [124, 374, 14], [184, 402, 10]], palm: [204, 398], fingers: [[20, 46], [-5, 54], [-30, 50], [-76, 27]] },
  armR: { beads: [[292, 316, 20], [366, 322, 14], [392, 244, 10]], palm: [404, 224], fingers: [[-62, 34], [-20, 46], [6, 46], [36, 38]], curl: -18 },
  lids: [-0.5, 0.05],
  lashes: true,
  defs: light('down', [150, 350, 310, 260], [[0, '#d9c6f0'], [0.45, '#f8f0ff'], [1, '#ffffff']]) + radial('gem', [[0, '#e8ffff'], [0.4, '#48d8e8'], [1, '#1470a8']], 'cx="0.65" cy="0.3" r="0.8"'),
  clothing: {
    name: 'clothing', parent: 'body', box: [96, 236, 276, 146], pivot: [234, 284],
    svg: `${COLLAR.map(([x, y, a]) => plume(x, y, a, a > 40 && a < 140 ? 52 : 68, 20)).join('')}${COLLAR.slice(2).map(([x, y, a]) => plume(x * 0.86 + 33, y - 6, a + 14, 34, 13)).join('')}
      <path d="${oval(230, 328, 16, 17)}" fill="#f0bc4e" stroke="#6d4526" stroke-width="4"/><path d="${oval(230, 328, 9, 10)}" fill="url(#gem)" stroke="#6d4526" stroke-width="2"/>`,
  },
  order: ['armL', 'clothing', 'throat'],
})
