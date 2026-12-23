import { light } from './mage'
import { nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// Warm grey boulders in the sun. Light comes from the upper right, shadows fall to the lower left.
const INK = { stone: '#54433f', far: '#574849', moss: '#335c36', petal: '#8a4a5c', glow: '#1f6f78' }
const SHADE = '#5b4a52'

type Point = [number, number]
type Tone = 'stone' | 'far'

/** Colours of a plane that faces away from the light, sideways, and towards it. */
const RAMP: Record<Tone, string[]> = {
  stone: ['#a08e85', '#b09f92', '#c8b9a8', '#e8dccb', '#f8efdf'],
  far: ['#92827e', '#a29389', '#b8a99b', '#d5c8b8', '#e6dbcb'],
}

const blur = (id: string, size: number) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${size}"/></filter>`
const SUN = 'cx="0.75" cy="0.15" r="1"'

const defs = [
  softFilter(9),
  blur('blend', 3),
  radial('stone', [[0, '#f7eedd'], [0.5, '#e4d7c5'], [1, '#cdbfae']], SUN),
  radial('far', [[0, '#e4d9c9'], [0.5, '#cfc1b1'], [1, '#b7a99c']], SUN),
  light('socket', [0, 285, 0, 336], [[0, '#43343d'], [1, '#75625f']]),
  radial('moss', [[0, '#b9d45a'], [0.5, '#8ebb48'], [1, '#6d9f42']], SUN),
  light('grass', [0, 0, 0, 1], [[0, '#c3df63'], [0.7, '#7fb045'], [1, '#93be4c']]).replace('gradientUnits="userSpaceOnUse" ', ''),
  radial('halo', [[0, '#8ffff0', 0.75], [0.55, '#53e6dc', 0.3], [1, '#53e6dc', 0]]),
  radial('eye', [[0, '#ffffff'], [0.5, '#d6fffa'], [1, '#54e4dc']]),
  `<pattern id="leaves" width="74" height="58" patternUnits="userSpaceOnUse">${[[12, 14, 0], [44, 8, 20], [62, 30, -15], [28, 34, 10], [8, 48, -20], [48, 50, 5]].map(([x, y, a], i) =>
    `<path d="M-7 2 Q0 -7 7 1 Q0 -2 -7 2Z" transform="translate(${x} ${y}) rotate(${a})" fill="${i % 3 === 1 ? '#4f8340' : '#dcec86'}" opacity="${i % 3 === 1 ? 0.6 : 0.75}"/>`).join('')}</pattern>`,
].join('')

const read = (points: string) => points.trim().split(/\s+/).map((p) => p.split(',').map(Number) as Point)
/** Same points, always clockwise, so that every plane knows which way it faces. */
const clockwise = (points: Point[]) => (points.reduce((sum, [x, y], i) => sum + x * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * y, 0) > 0 ? points : [...points].reverse())
const n = (v: number) => v.toFixed(1)

// ---------------------------------------------------------------- stone

/** Polygon with worn corners. */
function worn(points: Point[], radius: number): string {
  const last = points.length
  const toward = (a: Point, b: Point) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const t = Math.min(radius / len, 0.46)
    return `${n(a[0] + (b[0] - a[0]) * t)} ${n(a[1] + (b[1] - a[1]) * t)}`
  }
  return `${points.map((p, i) => `${i ? 'L' : 'M'}${toward(p, points[(i + last - 1) % last])} Q${p[0]} ${p[1]} ${toward(p, points[(i + 1) % last])}`).join('')}Z`
}

interface Cut { tone?: Tone; /** How large the front plane is. */ front?: number; radius?: number }

/** A chiselled boulder: one large front plane, with a plane along every edge that catches light or shadow. */
function rock(outline: string, inside = '', { tone = 'stone', front = 0.74, radius = 26 }: Cut = {}): string {
  const points = clockwise(read(outline))
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const size = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]
  // Shrinking towards the light leaves wide planes in the shadow and narrow ones in the sun.
  const focus = [(Math.max(...xs) + Math.min(...xs)) / 2 + size[0] * 0.2, (Math.max(...ys) + Math.min(...ys)) / 2 - size[1] * 0.24]
  const inner = points.map(([x, y], i): Point => {
    const k = front + [0.03, -0.04, 0.01, 0.05, -0.02][i % 5]
    return [focus[0] + (x - focus[0]) * k, focus[1] + (y - focus[1]) * k]
  })
  const planes = points.map((a, i) => {
    const j = (i + 1) % points.length
    const b = points[j]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const facing = ((b[1] - a[1]) * 0.6 + (b[0] - a[0]) * 0.8) / len
    const color = RAMP[tone][facing < -0.65 ? 0 : facing < -0.1 ? 1 : facing < 0.35 ? 2 : facing < 0.8 ? 3 : 4]
    const edge = facing > 0.2 ? nib(inner[i], [(inner[i][0] + inner[j][0]) / 2, (inner[i][1] + inner[j][1]) / 2], inner[j], 2.2, '#fffbf0', 0.9) : ''
    return { plane: `<path d="M${a}L${b}L${inner[j]}L${inner[i]}Z" fill="${color}" stroke="${color}" stroke-width="1.5"/>`, edge }
  })
  return shaded(worn(points, radius), RAMP[tone][2], INK[tone],
    `${planes.map((p) => p.plane).join('')}<path d="${worn(inner, radius * 0.6)}" fill="url(#${tone})"/>${planes.map((p) => p.edge).join('')}${inside}`, 5.5)
}

/** Jagged line that is widest near its start and runs out in a point. */
function jag(points: Point[], width: number): string {
  const side = (sign: number) =>
    points.map(([x, y], i) => {
      const [p, q] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]]
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
      const t = i / (points.length - 1)
      const w = sign * width * Math.min(1, 0.3 + t * 5) * (1 - t) ** 0.7
      return `${n(x - ((q[1] - p[1]) / len) * w)} ${n(y + ((q[0] - p[0]) / len) * w)}`
    })
  return `M${[...side(1), ...side(-1).reverse()].join('L')}Z`
}

const crack = (points: Point[], width = 3.5) => {
  const d = jag(points, width)
  return `<path d="${d}" fill="#fff6e4" opacity=".7" transform="translate(-2.5 3)"/><path d="${d}" fill="${SHADE}" opacity=".85"/>`
}

/** Cracks that light shines through: a main line and its side branches. */
const glowCrack = (width: number, ...lines: Point[][]) => {
  const layer = (k: number, attrs: string) => lines.map((line, i) => `<path d="${jag(line, width * k * (i ? 0.7 : 1))}" ${attrs}/>`).join('')
  return layer(4, 'fill="#43e0d6" opacity=".5" filter="url(#blend)"') + layer(1.9, `fill="${INK.glow}"`) + layer(1.1, 'fill="#4fe3da"') + layer(0.45, 'fill="#efffFC"')
}

/** Small chip out of the stone. */
const chip = (x: number, y: number, s = 1, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M-11 2 L-3 -6 L9 -4 L12 3 L2 7Z" fill="${SHADE}" opacity=".45"/><path d="M-11 2 L2 7 L12 3 L3 11Z" fill="#fff8e8" opacity=".7"/><path d="M19 13 l6 -2 l3 4 l-7 2Z" fill="${SHADE}" opacity=".35"/></g>`

/** Carved line that has worn smooth. */
const groove = (d: string, width = 5) =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}"><path d="${d}" stroke="#fff8e8" opacity=".45" transform="translate(-1 3.5)"/><path d="${d}" stroke="${SHADE}" opacity=".7"/></g>`

/** Shadow that one stone throws on the next: its own outline, moved away from the light. */
const cast = (points: string, dx: number, dy: number, opacity = 0.42) => `<g transform="translate(${dx} ${dy})">${patch(worn(read(points), 24), SHADE, opacity)}</g>`

// ---------------------------------------------------------------- plants

/** Closed shape with a lump between every two points, which run clockwise. Long lumps stay shallow. */
function lumps(points: string): string {
  const spots = read(points)
  return `M${spots[0].join(' ')}${spots.map(([x, y], i) => {
    const [nx, ny] = spots[(i + 1) % spots.length]
    const [dx, dy] = [nx - x, ny - y]
    const rise = Math.min(0.5, 17 / Math.hypot(dx, dy))
    const out = (t: number) => `${n(x + dx * t + dy * rise)} ${n(y + dy * t - dx * rise)}`
    return `C${out(0.1)} ${out(0.9)} ${nx} ${ny}`
  }).join('')}Z`
}

/** Shadow of the moss on the stone below it; goes inside the stone. */
const under = (points: string) => `<path d="${lumps(points)}" fill="${SHADE}" opacity=".45" transform="translate(-6 11)"/>`

function moss(points: string): string {
  const d = lumps(points)
  const right = Math.max(...read(points).map((p) => p[0]))
  const top = Math.min(...read(points).map((p) => p[1]))
  return shaded(d, '#5b8d3f', INK.moss, `<path d="${d}" fill="url(#moss)" transform="translate(5 -8)"/>
    <path d="${d}" fill="#c6de68" opacity=".4" transform="translate(${n(right * 0.24)} ${n(top * 0.45 - 8)}) scale(.76 .55)"/>
    <path d="${d}" fill="url(#leaves)" transform="translate(5 -8)"/>`, 5)
}

/** Blades of grass from one spot: how far each tip is from the root, and its width. */
const grass = (x: number, y: number, tips: [number, number, number][]) =>
  tips.map(([dx, dy, w]) => {
    const r = x + dx * 0.16
    const sides = `M${n(r - w)} ${y} Q${n(r - w + dx * 0.1)} ${n(y + dy * 0.6)} ${x + dx} ${y + dy} Q${n(r + w + dx * 0.35)} ${n(y + dy * 0.5)} ${n(r + w)} ${y}`
    return `<path d="${sides} Q${n(r)} ${y + 12} ${n(r - w)} ${y}Z" fill="url(#grass)"/><path d="${sides}" fill="none" stroke="${INK.moss}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
  }).join('')

const flower = (x: number, y: number, r: number, color: string, shade: string) =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})"><g fill="${color}" stroke="${INK.petal}" stroke-width="${32 / r}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="5.2" ry="6" transform="rotate(${a + 10})"/>`).join('')}</g>
  <g fill="${shade}" opacity=".7">${[144, 216].map((a) => `<ellipse cx="0" cy="-6" rx="3" ry="4" transform="rotate(${a + 10})"/>`).join('')}</g><circle r="3.6" fill="#ffd25e" stroke="#a8702c" stroke-width="${24 / r}"/></g>`

// ---------------------------------------------------------------- pieces

const HEAD = '264,300 272,216 322,172 396,152 464,174 500,238 498,330 478,392 426,438 346,446 288,426 262,376'
const CHEST = '262,420 284,280 370,196 520,150 660,160 748,240 768,380 740,510 660,612 540,664 410,650 306,566'
const BELLY = '420,540 600,540 690,610 678,716 610,780 500,796 396,780 340,720 336,620'
const SHOULDER_L = '88,340 108,248 180,196 260,200 330,250 350,350 300,430 196,452 112,414'
const SHOULDER_R = '560,310 584,206 650,148 750,122 852,150 910,228 920,336 874,420 770,460 660,444 588,392'
const FOREARM_L = '92,520 124,456 206,450 252,516 266,620 238,694 160,714 84,690 52,616'
const FOREARM_R = '686,526 726,456 836,450 896,520 928,646 904,742 822,776 726,766 662,700 656,606'

const FAR: Cut = { tone: 'far' }
const FINGER: Cut = { radius: 10, front: 0.72 }
const FAR_FINGER: Cut = { ...FINGER, tone: 'far' }

// Upper edge first, then back along the hanging lower edge.
const MOSS = {
  back: '398,190 432,140 492,104 562,90 632,100 692,134 736,180 716,210 694,200 676,222 652,212 640,190 618,184 604,206 582,226 562,212 556,188 534,180 516,196 494,188 478,204 440,210',
  head: '352,170 392,148 440,156 480,184 502,224 508,268 502,304 486,310 476,286 482,262 466,250 460,226 440,214 424,196 404,206 388,190 368,194',
  left: '110,250 144,208 196,186 250,190 290,214 276,232 256,228 246,248 226,242 214,226 194,234 186,262 168,270 156,250 138,256 128,280 110,276',
  right: '634,166 690,128 756,114 826,130 884,170 914,232 926,290 922,330 904,340 890,318 894,288 872,272 858,290 840,284 830,256 808,240 794,252 790,276 772,282 758,262 754,236 730,222 712,236 692,232 680,208 660,200 644,190',
}

const RUNE = 'M0 -34 L24 0 L0 34 L-24 0Z M-50 -14 L0 -76 L50 -14 M-50 14 L0 76 L50 14'

const EYES = ['M276 300 L313 308 Q311 325 296 325 Q279 320 276 300Z', 'M384 308 L460 297 Q460 322 432 327 Q400 328 384 308Z']
const HURT = ['M272 304 L295 311 L315 305 L311 315 L294 320 L275 312Z', 'M380 306 L420 314 L464 298 L460 310 L422 326 L386 317Z']

const eyes = (shapes: string[]) => `<ellipse cx="290" cy="309" rx="42" ry="32" fill="url(#halo)"/><ellipse cx="424" cy="309" rx="66" ry="38" fill="url(#halo)"/>
  ${shapes.map((d) => `<path d="${d}" fill="url(#eye)" stroke="${INK.glow}" stroke-width="4" stroke-linejoin="round"/>`).join('')}`

export const golemArt: RigArt = {
  textureScale: 0.55,
  origin: [490, 958],
  defs,
  parts: [
    {
      name: 'legL', box: [230, 630, 260, 330], pivot: [400, 710],
      svg: `
        ${rock('322,700 318,790 346,850 420,862 470,830 478,740 460,650 360,650', cast(BELLY, -14, 26), FAR)}
        ${rock('252,908 270,858 322,832 392,824 452,836 480,880 486,926 466,944 274,948 254,936', `${cast('322,700 360,650 460,650 478,740 470,830 420,862 346,850 318,790', -10, 16)}${crack([[326, 948], [332, 922], [320, 904], [330, 886], [324, 874]])}`, { ...FAR, front: 0.76, radius: 15 })}`,
    },
    {
      name: 'legR', box: [470, 630, 290, 350], pivot: [610, 710],
      svg: `
        ${rock('528,700 522,800 556,862 656,872 716,828 728,740 700,650 560,650', `${cast(BELLY, -14, 26)}${crack([[718, 800], [694, 808], [686, 826], [666, 832]])}`)}
        ${rock('494,924 512,868 564,840 634,828 704,836 744,882 754,932 732,960 520,968 496,954', `${cast('528,700 560,650 700,650 728,740 716,828 656,872 556,862 522,800', -10, 16)}${crack([[584, 968], [592, 938], [578, 918], [590, 896], [584, 882]])}`, { front: 0.76, radius: 15 })}`,
    },
    {
      name: 'body', box: [320, 60, 470, 760], pivot: [500, 730],
      svg: `
        ${rock('368,280 404,170 500,100 620,100 728,170 770,300 740,440 560,480 400,420')}
        ${rock(BELLY, `${cast(CHEST, -12, 32, 0.5)}${crack([[628, 774], [614, 746], [626, 726], [608, 706]])}${chip(440, 740, 1.2)}`)}`,
    },
    {
      name: 'armL', parent: 'body', box: [80, 280, 220, 310], pivot: [205, 330],
      svg: rock('112,390 104,480 134,560 190,570 244,540 262,450 240,340 150,330', cast(SHOULDER_L, -8, 30), FAR),
    },
    {
      name: 'fistL', parent: 'armL', box: [35, 430, 250, 430], pivot: [170, 512],
      svg: `
        ${rock('66,716 100,684 220,684 258,722 258,800 222,836 100,836 64,796', cast(FOREARM_L, -6, 24, 0.45), FAR)}
        ${['58,764 72,744 102,742 114,760 112,824 98,838 72,834 60,816', '113,760 124,742 162,742 174,760 170,830 158,844 126,844 114,828', '173,760 184,742 222,744 234,764 230,822 216,838 184,840 173,826'].map((p) => rock(p, '', FAR_FINGER)).join('')}
        ${rock('136,802 152,786 204,778 240,762 262,772 270,798 256,826 218,838 160,836 142,826', groove('M204 784 Q214 806 204 830', 4), FAR_FINGER)}
        ${rock(FOREARM_L,
          `${crack([[268, 606], [240, 610], [230, 628], [208, 632]])}${chip(136, 512, 1.1)}${groove('M62 652 Q150 690 254 652')}${groove('M74 676 Q150 708 244 674')}
           ${glowCrack(3.2, [[112, 660], [118, 638], [108, 620], [126, 596], [120, 578], [136, 552]], [[124, 598], [146, 594], [152, 578], [168, 574]])}`, FAR)}`,
    },
    {
      name: 'shoulderL', parent: 'body', box: [70, 160, 300, 310], pivot: [205, 330],
      svg: `
        ${rock(SHOULDER_L, `${cast(HEAD, -26, 22, 0.35)}${under(MOSS.left)}${chip(160, 370, 1.2, 12)}${crack([[92, 372], [122, 368], [134, 384], [160, 388]])}`, FAR)}
        ${moss(MOSS.left)}
        ${flower(222, 212, 14, '#ffffff', '#c9d2ea')}`,
    },
    {
      name: 'grassL', parent: 'shoulderL', box: [110, 100, 130, 130], pivot: [172, 206],
      svg: grass(172, 206, [[-46, -38, 9], [40, -44, 9], [-22, -72, 11], [18, -62, 11], [0, -40, 10]]),
    },
    {
      name: 'chest', parent: 'body', box: [240, 60, 550, 620], pivot: [500, 640],
      svg: `${rock(CHEST, `
        ${under(MOSS.back)}        ${cast(HEAD, -20, 30, 0.4)}${cast(SHOULDER_R, -30, 26, 0.36)}
        ${crack([[352, 624], [366, 600], [356, 584], [372, 566]])}${chip(604, 590, 1.3, -20)}
        ${glowCrack(3.6, [[462, 548], [498, 540], [520, 552], [556, 540], [580, 556], [620, 546], [656, 566]], [[554, 542], [566, 516], [590, 508], [598, 488]])}
        ${glowCrack(3, [[424, 606], [434, 630], [424, 644], [436, 664]])}
        ${glowCrack(3, [[378, 536], [350, 526], [336, 536], [310, 520], [292, 526]])}`, { front: 0.78 })}${moss(MOSS.back)}`,
    },
    {
      name: 'rune', parent: 'body', box: [280, 400, 280, 280], pivot: [420, 540],
      svg: `
        <clipPath id="onChest"><path d="${worn(read(CHEST), 26)}"/></clipPath><circle cx="420" cy="540" r="125" fill="url(#halo)" clip-path="url(#onChest)"/>
        <g transform="translate(420 540) skewY(5) scale(.86 .98)" fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path d="${RUNE}" stroke="#fff6e4" stroke-width="13" opacity=".8" transform="translate(-3 4)"/>
          <path d="${RUNE}" stroke="${INK.glow}" stroke-width="15"/>
          <path d="${RUNE}" stroke="#4fe3da" stroke-width="9"/>
          <path d="${RUNE}" stroke="#f2fffd" stroke-width="3.6"/>
        </g>`,
    },
    {
      name: 'head', parent: 'body', box: [235, 125, 295, 330], pivot: [440, 350],
      svg: `
        ${rock(HEAD, `${under(MOSS.head)}
          ${patch('M250 282 L330 302 L482 278 L488 312 L464 334 L392 344 L280 340 L250 322Z', 'url(#socket)', 1)}
          ${patch('M302 350 L318 364 L364 364 L352 380 L308 379 L294 366Z', SHADE, 0.35)}
          ${nib([288, 399], [350, 392], [428, 398], 4.5, '#fff8e8', 0.85)}${nib([284, 392], [350, 384], [436, 390], 5.5, '#4a383a')}
          ${nib([322, 414], [352, 421], [386, 413], 3.5, SHADE, 0.45)}
          ${crack([[500, 352], [474, 354], [464, 370], [448, 372]], 3)}`, { front: 0.86 })}
        ${rock('326,284 350,284 374,352 360,367 314,367 302,352', '', { radius: 7, front: 0.68 })}
        ${rock('250,270 256,238 320,222 400,214 478,220 502,246 494,284 440,290 384,302 332,310 290,298 258,290', chip(440, 252, 0.9), { radius: 14 })}
        ${moss(MOSS.head)}
        ${flower(474, 208, 13, '#ffb9c9', '#e87f9f')}`,
    },
    { name: 'eyes', parent: 'head', box: [235, 260, 265, 100], pivot: [370, 310], svg: eyes(EYES) },
    { name: 'eyesHurt', parent: 'head', hidden: true, box: [235, 260, 265, 100], pivot: [370, 310], svg: eyes(HURT) },
    {
      name: 'grassHead', parent: 'head', box: [360, 70, 130, 120], pivot: [420, 164],
      svg: grass(420, 164, [[-44, -34, 9], [38, -38, 9], [-14, -68, 11], [18, -56, 10], [2, -36, 9]]),
    },
    {
      name: 'armR', parent: 'body', box: [660, 280, 240, 330], pivot: [740, 310],
      svg: rock('694,380 684,490 720,574 800,588 866,552 884,460 860,350 740,330', cast(SHOULDER_R, -10, 32)),
    },
    {
      name: 'fistR', parent: 'armR', box: [635, 430, 310, 500], pivot: [780, 520],
      svg: `
        ${rock('672,776 726,738 866,738 920,780 918,862 866,900 726,900 674,856', cast(FOREARM_R, -8, 28, 0.45))}
        ${['690,820 706,796 758,796 774,818 770,892 754,910 708,910 692,890', '773,818 788,794 838,794 854,816 850,894 836,912 790,912 774,892', '853,818 866,798 908,800 926,824 920,880 904,900 868,902 854,884'].map((p) => rock(p, '', FINGER)).join('')}
        ${rock('654,836 674,808 716,804 760,820 808,834 824,858 812,886 748,896 700,898 668,880', groove('M744 826 Q732 856 744 888', 4), FINGER)}
        ${rock(FOREARM_R,
          `${crack([[930, 610], [896, 618], [886, 638], [858, 642]])}${chip(850, 548, 1.2, -14)}${groove('M664 690 Q780 750 916 692', 6)}${groove('M680 722 Q780 772 904 724', 6)}
           ${glowCrack(4, [[738, 700], [746, 668], [734, 644], [756, 614], [748, 592], [768, 560], [764, 540]], [[754, 616], [782, 608], [790, 588], [814, 582]], [[738, 648], [716, 636], [712, 618]])}`)}`,
    },
    {
      name: 'shoulderR', parent: 'body', box: [545, 90, 400, 390], pivot: [740, 310],
      svg: `
        ${rock(SHOULDER_R,
          `${under(MOSS.right)}${glowCrack(4, [[686, 462], [696, 428], [684, 404], [706, 376], [698, 352], [718, 322], [714, 304]], [[704, 378], [732, 368], [742, 350], [766, 346]], [[686, 408], [664, 396], [660, 378]])}
           ${crack([[920, 350], [888, 354], [878, 372], [852, 374]])}${chip(622, 300, 1.3, 20)}${chip(806, 412, 1.2, -10)}`)}
        ${moss(MOSS.right)}
        ${flower(700, 176, 15, '#ffe27a', '#eaa94a')}${flower(852, 208, 16, '#ffffff', '#c9d2ea')}${flower(820, 176, 11, '#ffb9c9', '#e87f9f')}`,
    },
    {
      name: 'grassR', parent: 'shoulderR', box: [680, 25, 160, 145], pivot: [752, 146],
      svg: grass(752, 146, [[-56, -44, 11], [52, -50, 11], [-28, -84, 13], [26, -92, 13], [0, -54, 12]]),
    },
  ],
}
