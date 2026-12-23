import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left. The coat is pearl white with a
// lavender shadow and never takes a colour of its own: only the crystals say which magic it is.
// L is the far side of the animal, R the side that faces the viewer.

const INK = '#554b80'
const FAR_INK = '#4f467a'
const SHADE = '#a79bd4'
const DEEP = '#7a6db0'
const HOOF = '#2b2546'

type Point = [number, number]

const n1 = (v: number) => v.toFixed(1)
const poly = (points: Point[]) => `M${points.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`

// ---------------------------------------------------------------- crystal

/** `ramp` runs from the plane in the shadow to the plane in the sun. */
interface Magic { ink: string; glow: string; ramp: string[] }

const MAGIC: Record<string, Magic> = {
  Fire: { ink: '#8c1a30', glow: '#ff6a3c', ramp: ['#cf2f3e', '#f04c3c', '#ff7a4d', '#ffac78', '#ffe9d2'] },
  Storm: { ink: '#8a4d0c', glow: '#ffd850', ramp: ['#dd9612', '#f8bd24', '#ffd84a', '#ffee90', '#fffde6'] },
  Ward: { ink: '#1d4796', glow: '#56c4ff', ramp: ['#2b70cf', '#3a9bf0', '#5cc3ff', '#a6e6ff', '#f0fdff'] },
  Arcane: { ink: '#4b2496', glow: '#b26eff', ramp: ['#6f3dcc', '#9258ef', '#b57bff', '#d8b6ff', '#f8efff'] },
}

interface Gem { d: string; planes: [string, number][]; edge: string }

/** How much a plane that faces this way looks at the sun, from 0 to 4. */
const sun = (x: number, y: number) => Math.max(0, Math.min(4, Math.round(2 + 1.7 * (x * 0.64 - y * 0.77))))

/** Pointed crystal that grows from `from` to `to`. */
function shard(from: Point, to: Point, w: number): Gem {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const len = Math.hypot(dx, dy)
  const at = (t: number, side: number): Point => [from[0] + dx * t - (dy / len) * side * w, from[1] + dy * t + (dx / len) * side * w]
  const planes: [string, number][] = []
  for (const s of [-1, 1]) {
    const tone = sun((-dy / len) * s, (dx / len) * s)
    planes.push([poly([at(0, 0.1), at(0, s * 0.75), at(0.42 - s * 0.05, s), at(0.3, 0.1)]), Math.max(0, tone - 1)])
    planes.push([poly([at(0.3, 0.1), at(0.42 - s * 0.05, s), at(1, 0)]), tone])
  }
  return { d: poly([at(0, -0.75), at(0.47, -1), at(1, 0), at(0.37, 1), at(0, 0.75)]), planes, edge: nib(at(0.3, 0.1), at(0.6, 0.12), at(0.97, 0), 1.6, '#fff', 0.85) }
}

/** Main stem of an antler: x, y and half its width at every bend. The last bend is the tip. */
function beam(knots: [number, number, number][]): Gem {
  const side = (s: number) => knots.map(([x, y, w], i): Point => {
    const [a, b] = [knots[Math.max(0, i - 1)], knots[Math.min(knots.length - 1, i + 1)]]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [x - ((b[1] - a[1]) / len) * w * s, y + ((b[0] - a[0]) / len) * w * s]
  })
  const [left, right] = [side(-1), side(1)]
  const spine = knots.map(([x, y]): Point => [x, y])
  const planes = knots.slice(1).flatMap((_, i) => [left, right].map((edge, s): [string, number][] => {
    const [dx, dy] = [spine[i + 1][0] - spine[i][0], spine[i + 1][1] - spine[i][1]]
    const len = Math.hypot(dx, dy) * (s ? 1 : -1)
    const tone = sun(-dy / len, dx / len) + (i % 2 ? 0 : s ? -1 : 1)
    const cap = (t: number) => Math.max(0, Math.min(4, t))
    return [[poly([spine[i], edge[i], edge[i + 1], spine[i + 1]]), cap(tone)], [poly([spine[i], edge[i], edge[i + 1]]), cap(tone + (s ? -1 : 1))]]
  }).flat())
  const edge = spine.slice(1).map((p, i) => nib(spine[i], [(spine[i][0] + p[0]) / 2, (spine[i][1] + p[1]) / 2], p, 1.5, '#fff', 0.75)).join('')
  return { d: poly([...left, ...right.reverse()]), planes, edge }
}

const line = (gem: Gem, { ink }: Magic) => `<path d="${gem.d}" fill="${ink}" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>`
const facets = (gem: Gem, { ramp }: Magic, dim = 0) =>
  gem.planes.map(([d, tone]) => { const c = ramp[Math.max(0, tone - dim)]; return `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="1"/>` }).join('') + gem.edge

/** Crystals that lie over each other, each with its own outline. */
const cluster = (gems: Gem[], magic: Magic) => gems.map((g) => line(g, magic) + facets(g, magic)).join('')
/** Crystals that grew together: one outline around them all. */
const grown = (gems: Gem[], magic: Magic, dim = 0) => gems.map((g) => line(g, magic)).join('') + gems.map((g) => facets(g, magic, dim)).join('')
const aura = (gems: Gem[], { glow }: Magic, width: number, opacity: number) =>
  `<g filter="url(#soft)" opacity="${opacity}">${gems.map((g) => `<path d="${g.d}" fill="${glow}" stroke="${glow}" stroke-width="${width}" stroke-linejoin="round"/>`).join('')}</g>`

const ANTLER_NEAR = [
  shard([350, 259], [317, 125], 16), shard([430, 196], [542, 168], 15), shard([430, 196], [397, 51], 17), shard([477, 131], [587, 66], 16), shard([488, 71], [553, -22], 14),
  beam([[311, 315, 23], [356, 252, 24], [428, 198, 22], [475, 131, 19], [488, 64, 15], [458, -29, 0]]),
]
const ANTLER_FAR = [
  shard([242, 265], [266, 138], 14), shard([173, 207], [76, 187], 13), shard([175, 202], [201, 69], 15), shard([130, 140], [30, 90], 14), shard([117, 82], [58, 2], 12),
  beam([[283, 317, 19], [240, 261, 21], [175, 207, 18], [130, 140, 16], [117, 75, 13], [145, -9, 0]]),
]
const MANE = [
  shard([402, 360], [498, 246], 21), shard([440, 396], [522, 334], 13), shard([464, 416], [580, 314], 21), shard([488, 440], [578, 392], 13), shard([510, 462], [628, 380], 18),
]
const BACK = [shard([566, 502], [664, 412], 17), shard([602, 508], [682, 456], 12), shard([636, 512], [736, 446], 16), shard([682, 512], [748, 474], 10)]

/** The crystal in the chest: one large jewel between smaller ones. */
const gem = (x: number, y: number, magic: Magic) => {
  const { ink, ramp } = magic
  const face = (points: Point[], tone: number) => `<path d="${poly(points)}" fill="${ramp[tone]}" stroke="${ramp[tone]}" stroke-width="1"/>`
  const [a, b, c, d, e, f] = [[-4, -72], [36, -34], [32, 30], [0, 84], [-34, 30], [-38, -32]] as Point[]
  const [k, l, m, o] = [[0, -36], [16, -14], [2, 40], [-18, -10]] as Point[]
  return `<g transform="translate(${x} ${y}) rotate(6)">
    ${cluster([shard([16, 50], [72, 0], 12), shard([14, 40], [64, -76], 15), shard([-12, 46], [-68, -28], 14)], magic)}
    <path d="${poly([a, b, c, d, e, f])}" fill="${ink}" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
    ${face([a, b, l, k], 4)}${face([b, c, m, l], 3)}${face([c, d, m], 2)}${face([d, e, m], 0)}${face([e, f, o, m], 1)}${face([f, a, k, o], 2)}${face([k, l, m, o], 3)}
    ${patch(poly([k, l, [-2, 6], o]), '#fff', 0.8)}</g>`
}

// ---------------------------------------------------------------- coat

const TORSO = outline('360,520 440,500 560,476 600,484 670,492 740,480 800,484 844,514 866,572 864,650 840,700 780,700 720,656 680,638 600,664 510,698 440,706 380,672 336,640 322,600 330,552')
const NECK = outline('300,300! 348,290 366,304 401,312! 394,334 432,344! 424,366 465,377! 456,400 497,410! 488,434 530,443! 526,462 560,476 606,486! 584,504 594,548! 566,536 548,556 550,584! 526,582 504,604 494,652! 468,626 440,692! 418,664 386,712! 372,676 336,696! 334,658 292,660! 302,622 266,604! 290,580 272,540! 300,522 292,484! 322,466 334,430 316,400')

const RUFF_SHADOW = `<g transform="translate(-6 20)">${patch(NECK, DEEP, 0.35)}</g>`

const hoof = (points: string, split = '') => shaded(outline(points), 'url(#hoof)', HOOF, split, 5)
const HIND_HOOF = '786,964! 822,966! 830,984 826,1000! 764,1000! 772,980'

// The lines of both near legs fade out at the top, where they are part of the body.
const HIND = outline('708,630 710,676 734,722 780,772 808,814 808,850 800,900 795,936 782,968 820,972 829,952 822,932 830,880 844,836 864,800 853,766 850,722 864,656 860,600 834,545 790,522 742,545 714,590')
const FORE = outline('396,640 410,590 450,570 492,590 504,650 494,700 474,750 460,795 463,820 454,850 448,900 446,934 454,952 444,972 410,972 418,944 421,900 422,850 418,822 423,795 417,740 402,694')

export const stagArt: RigArt = {
  textureScale: 0.5,
  origin: [560, 1000],
  defs: [
    softFilter(12),
    light('coat', [470, 780, 560, 480], [[0, '#c9c0ea'], [0.4, '#ebe7f9'], [0.8, '#ffffff']]),
    light('neck', [330, 660, 470, 400], [[0, '#dcd5f3'], [0.5, '#f6f3fd'], [1, '#ffffff']]),
    light('leg', [0, 960, 0, 620], [[0, '#d2caee'], [0.6, '#ebe7f9'], [0.95, '#ffffff']]),
    light('far', [0, 960, 0, 640], [[0, '#bbb1e0'], [1, '#a094ce']]),
    light('hoof', [0, 1000, 0, 950], [[0, '#352d56'], [1, '#6a5f98']]),
    light('face', [-150, 70, -70, -50], [[0, '#d2caee'], [0.5, '#f3f0fc'], [1, '#ffffff']]),
    light('ear', [330, 340, 400, 260], [[0, '#d9d2f2'], [1, '#ffffff']]),
    light('iris', [0, -24, 0, 10], [[0.2, '#a59cf0'], [0.7, '#ffffff']]),
    ...[['hindInk', 800, 575, 130], ['foreInk', 452, 590, 100]].map(([id, x, y, r]) =>
      radial(`${id}`, [[0.55, INK, 0], [1, INK]], `gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"`)),
    `<clipPath id="ruff"><path d="${NECK}"/></clipPath>`,
    ...Object.entries(MAGIC).map(([name, { glow }]) => radial(`halo${name}`, [[0, glow, 0.8], [0.5, glow, 0.35], [0.9, glow, 0]])),
  ].join(''),
  parts: [
    { name: 'body', box: [340, 480, 520, 250], pivot: [800, 1000], svg: '<path d="M380 520 L820 520 L840 650 L740 640 L680 620 L600 640 L420 680 L360 630Z" fill="#c9c0ea"/>' },
    {
      name: 'tail', parent: 'body', box: [810, 480, 130, 230], pivot: [856, 530],
      svg: shaded(outline('830,524! 866,504 900,530 918,580 922,636! 904,624 902,676! 882,650 872,690! 856,640 846,590'), 'url(#coat)', INK, `
        ${patch('M830 520 C860 560 872 620 878 700 L830 700Z', SHADE, 0.5)}${nib([880, 540], [896, 580], [896, 620], 3, DEEP, 0.5)}`),
    },
    {
      name: 'legBackL', parent: 'body', box: [570, 490, 290, 520], pivot: [740, 600],
      svg: `<g transform="translate(-30 4) rotate(13 784 580)">
        ${shaded(HIND, 'url(#far)', FAR_INK, `${nib([846, 810], [828, 880], [820, 934], 3, '#e2dcf6', 0.7)}${patch('M680 640 L870 640 L860 760 C800 700 760 700 680 690Z', DEEP, 0.4)}`)}
        </g><g transform="translate(-118 0)">${hoof(HIND_HOOF)}</g>`,
    },
    {
      name: 'legFrontL', parent: 'body', box: [260, 610, 210, 360], pivot: [400, 680],
      svg: `
        ${shaded(outline('360,650 430,630 448,690 410,734 360,768 328,792 325,808 336,850 346,888 340,906 320,908 312,890 304,850 288,808 281,780 298,752 336,716 352,690'), 'url(#far)', FAR_INK, `
          ${patch('M340 640 L460 640 L460 720 C410 740 390 700 340 720Z', DEEP, 0.4)}${nib([350, 762], [312, 786], [324, 850], 3, '#e2dcf6', 0.7)}`)}
        ${hoof('315,903! 344,896! 352,924 342,958! 308,952! 306,926', nib([318, 910], [312, 930], [314, 946], 2.5, '#a99fd4'))}`,
    },
    ...Object.entries(MAGIC).map(([name, magic]): Part => ({
      name: `crystals${name}`, parent: 'body', hidden: name !== 'Fire', box: [500, 350, 310, 200], pivot: [640, 510],
      svg: aura(BACK, magic, 16, 0.55) + cluster([...BACK].reverse(), magic),
    })),
    {
      name: 'torso', parent: 'body', box: [300, 460, 600, 280], pivot: [560, 700],
      svg: shaded(TORSO, 'url(#coat)', INK, `
        ${RUFF_SHADOW}
        ${patch('M310 640 C420 690 560 660 660 628 C720 612 740 640 740 740 L310 740Z', SHADE, 0.55)}
        ${nib([600, 660], [634, 650], [670, 640], 3.5, DEEP, 0.5)}${nib([640, 520], [656, 540], [690, 548], 3, SHADE, 0.6)}`),
    },
    {
      name: 'legBackR', parent: 'body', box: [690, 500, 190, 510], pivot: [790, 600],
      svg: `
        ${shaded(HIND, 'url(#leg)', 'url(#hindInk)', `
          ${patch('M690 660 C740 720 800 760 820 806 C824 850 814 900 806 980 L770 980 L780 800 L690 740Z', SHADE, 0.6)}
          ${nib([848, 690], [838, 740], [848, 790], 4, '#fff', 0.9)}${nib([806, 640], [816, 690], [800, 730], 3.5, SHADE, 0.6)}${nib([760, 620], [762, 660], [780, 694], 3.5, SHADE, 0.6)}`)}
        ${hoof(HIND_HOOF, nib([806, 1000], [800, 984], [808, 968], 2, HOOF))}`,
    },
    {
      name: 'legFrontR', parent: 'body', box: [380, 550, 140, 460], pivot: [446, 640],
      svg: `
        ${shaded(FORE, 'url(#leg)', 'url(#foreInk)', `
          ${RUFF_SHADOW}
          ${patch('M390 640 C420 700 430 760 438 810 C438 860 434 920 432 980 L400 980 L390 700Z', SHADE, 0.6)}
          ${nib([486, 690], [464, 740], [455, 795], 4, '#fff', 0.9)}`)}
        ${hoof('412,964! 448,966! 456,984 452,1000! 390,1000! 398,980', nib([432, 1000], [426, 984], [434, 968], 2, HOOF))}`,
    },
    { name: 'neck', parent: 'body', box: [330, 320, 200, 260], pivot: [500, 530], svg: '<path d="M350 340 L390 340 L500 460 L500 560 L350 560Z" fill="#e6e1f7"/>' },
    ...Object.entries(MAGIC).map(([name, magic]): Part => ({
      name: `mane${name}`, parent: 'neck', hidden: name !== 'Fire', box: [330, 180, 350, 330], pivot: [470, 430],
      svg: aura(MANE, magic, 16, 0.55) + cluster([0, 2, 4, 1, 3].map((i) => MANE[i]), magic),
    })),
    {
      name: 'ruff', parent: 'neck', box: [250, 270, 390, 460], pivot: [500, 530],
      svg: shaded(NECK, 'url(#neck)', INK, `
        <g fill="${SHADE}" opacity=".5"><path d="${outline('290,380! 372,380 384,440 372,500 340,540! 372,540 384,590! 410,576 420,624! 446,600 470,640! 480,690 440,730 250,730 250,480')}"/><path d="M300 380 C360 436 392 420 404 330 L300 300Z"/></g>
        ${[[430, 420, 440, 460, 424, 500], [470, 450, 486, 500, 466, 546], [400, 480, 414, 520, 398, 560], [520, 490, 524, 530, 504, 566]].map(([a, b, c, d, e, f]) => nib([a, b], [c, d], [e, f], 4, SHADE, 0.75)).join('')}`),
    },
    { name: 'head', parent: 'neck', box: [200, 270, 170, 140], pivot: [326, 336], svg: '<path d="M250 330 L330 300 L360 340 L340 380 L260 380Z" fill="#d9d2f2"/>' },
    {
      name: 'earL', parent: 'head', box: [150, 230, 150, 110], pivot: [276, 316],
      svg: shaded(outline('286,330! 246,322 204,298 172,262! 214,256 258,270 290,300'), 'url(#far)', FAR_INK, patch('M184 268 Q230 272 276 314 L240 314Z', DEEP, 0.6)),
    },
    ...Object.entries(MAGIC).map(([name, magic]): Part => ({
      name: `antlers${name}`, parent: 'head', hidden: name !== 'Fire', box: [-30, -80, 680, 440], pivot: [300, 310],
      svg: `${aura([...ANTLER_NEAR, ...ANTLER_FAR], magic, 18, 0.55)}${grown(ANTLER_FAR, magic, 1)}${grown(ANTLER_NEAR, magic)}`,
    })),
    {
      name: 'face', parent: 'head', box: [80, 240, 300, 250], pivot: [326, 336],
      svg: `<g transform="translate(318 330) rotate(-30)">
        ${shaded(outline('30,-34 16,-52! 2,-52 -12,-76! -22,-58 -40,-74! -48,-54 -78,-46 -106,-24 -150,-9 -196,-9 -222,-5 -236,10 -234,28 -224,38! -214,48 -194,50 -160,42 -122,44 -86,60 -50,76 -14,76 14,56 36,20 42,-8'), 'url(#face)', INK, `
          ${patch('M-240 36 C-190 34 -150 18 -112 22 L-88 30 C-60 44 -20 36 8 16 L50 -20 L50 90 L-240 90Z', SHADE, 0.5)}
          ${patch('M-120 -20 C-100 -6 -100 10 -124 18 C-150 18 -170 8 -196 10 C-170 -4 -140 -6 -120 -20Z', SHADE, 0.4)}
          ${nib([-224, 38], [-192, 34], [-160, 20], 3.5, INK)}
          ${nib([-30, 60], [0, 50], [16, 26], 3.5, DEEP, 0.4)}`)}
        ${shaded(outline('-206,-11! -226,-6 -238,10 -234,28 -224,34! -214,22 -204,10'), '#5a5088', HOOF, `${nib([-228, 2], [-218, -4], [-208, -4], 2.4, '#d9d2f2')}${nib([-222, 16], [-216, 8], [-208, 10], 4, HOOF)}`, 4)}
      </g>`,
    },
    {
      name: 'eyes', parent: 'head', box: [200, 310, 110, 90], pivot: [252, 358],
      svg: `<g transform="translate(318 330) rotate(-30)">${shaded(outline('-104,6! -84,-8 -58,-14 -34,-12! -48,2 -68,11 -88,12'), 'url(#iris)', '#2f2752', '<ellipse cx="-76" cy="1" rx="6.5" ry="13" fill="#2f2752"/>', 4)}
        ${patch(outline('-114,14! -98,-8 -62,-22 -12,-26! -36,-12 -62,-10 -88,0'), '#2f2752', 1)}</g>`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: [200, 310, 110, 90], pivot: [252, 358],
      svg: '<g transform="translate(318 330) rotate(-30)"><path d="M-98 -22 L-50 -6 L-96 8" fill="none" stroke="#2f2752" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>',
    },
    {
      name: 'earR', parent: 'head', box: [310, 250, 170, 110], pivot: [336, 318],
      svg: shaded(outline('326,304! 358,282 404,276 452,288! 426,316 388,334 344,334'), 'url(#ear)', INK, patch('M346 320 C370 300 408 292 442 291 C414 312 386 326 350 328Z', DEEP, 0.5)),
    },
    ...Object.entries(MAGIC).map(([name, magic]): Part => ({
      name: `gem${name}`, parent: 'body', hidden: name !== 'Fire', box: [220, 440, 270, 300], pivot: [350, 580],
      svg: `<circle cx="350" cy="580" r="115" fill="url(#halo${name})" clip-path="url(#ruff)"/>${gem(350, 580, magic)}`,
    })),
  ],
}
