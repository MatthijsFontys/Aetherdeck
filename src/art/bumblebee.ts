import { blur, dot, glow, sparkle, tube, type Bead } from './jellyfish'
import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// A little fencer: it hangs in the air with its tail curled forward, stinger first.
// Light comes from the upper right, shadows fall to the lower left.
const INK = { gold: '#6e3014', plum: '#35122f', cream: '#8a5a3c', wing: '#5a63ac', blade: '#4c3260', petal: '#8c2450', eye: '#250c2c' }
const SHADE = { gold: '#c2560e', plum: '#260a2a', cream: '#d49a62' }

const defs = [
  softFilter(8),
  blur('blend', 2.5, 30),
  blur('aura', 15, 60),
  light('gold', [170, 290, 330, 110], [[0, '#f0901c'], [0.5, '#ffbc2e'], [1, '#ffe26a']]),
  light('band', [260, 370, 440, 290], [[0, '#ee8c1a'], [0.55, '#ffb92c'], [1, '#ffdc5c']]),
  light('crown', [70, 180, 200, 110], [[0, '#f49c20'], [0.5, '#ffc136'], [1, '#ffe26a']]),
  light('plum', [270, 420, 430, 210], [[0, '#4a1c42'], [0.5, '#6a2d54'], [1, '#8f4666']]),
  light('face', [80, 270, 200, 150], [[0, '#4c1d48'], [0.6, '#612854'], [1, '#7e3c62']]),
  light('cream', [130, 280, 250, 110], [[0, '#f3cf9c'], [0.5, '#fff0d0'], [1, '#fffaec']]),
  light('headInk', [0, 160, 0, 190], [[0, INK.gold], [1, INK.plum]]),
  light('leg', [150, 340, 250, 250], [[0, '#5a2648'], [1, '#7e3c5e']]),
  light('blade', [0, 404, 0, 442], [[0, '#ffffff'], [0.5, '#f3e6ff'], [1, '#b79ee0']]),
  light('wingF', [290, 130, 440, -20], [[0, '#d9c6ff'], [0.35, '#b4ecff'], [0.7, '#c8fff0'], [1, '#ffd6f4']]),
  light('wingB', [265, 120, 300, -60], [[0, '#b9a8f0'], [0.45, '#a4dcf8'], [1, '#e4c4f8']]),
  gradient('petal', [[0, '#e2517f'], [1, '#ff9db4']], 'h'),
  radial('eye', [[0, '#ffffff'], [0.45, '#d4fff2'], [1, '#3fdcc6']], 'cx="0.45" cy="0.6" r="0.6"'),
  radial('tip', [[0, '#fff3b8'], [0.5, '#ffc83c'], [1, '#ee901c']], 'cx="0.62" cy="0.34" r="0.7"'),
  radial('ember', [[0, '#ff6a1e', 0.8], [0.6, '#ff5a1e', 0.4], [1, '#ff5a1e', 0]]),
  radial('rage', [[0, '#fffbd0'], [0.4, '#ffc93c'], [1, '#ff3d1c']], 'cx="0.45" cy="0.7" r="0.62"'),
  radial('gleam', [[0, '#fff2b0', 0.8], [0.45, '#ffe08a', 0.3], [1, '#ffe08a', 0]]),
].join('')

// ---------------------------------------------------------------- fur

/**
 * Tufts of fur along points that run clockwise. The mark after a point says how the hair up to the
 * next point lies: ">" along with it, "<" against it. Without a mark that stretch is smooth.
 */
function tufts(points: string, depth: number, closed: boolean): string {
  const spots = points.trim().split(/\s+/).map((p) => ({ at: p.replace(/[<>]/, '').split(',').map(Number), lie: p.slice(-1) }))
  const ends = closed ? [...spots.slice(1), spots[0]] : spots.slice(1)
  return `M${spots[0].at}${ends.map(({ at: b }, i) => {
    const { at: a, lie } = spots[i]
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    const len = Math.hypot(dx, dy) || 1
    /** `along` from a to b, `out` away from the body. */
    const p = (along: number, out: number) => `${(a[0] + dx * along + (dy / len) * out).toFixed(1)} ${(a[1] + dy * along - (dx / len) * out).toFixed(1)}`
    const d = depth * [1, 0.75, 1.12, 0.88][i % 4]
    if (lie === '>') return `Q${p(0.5, d * 0.9)} ${p(1.2, d * 0.95)} Q${p(0.98, d * 0.42)} ${b}`
    if (lie === '<') return `Q${p(0.02, d * 0.42)} ${p(-0.2, d * 0.95)} Q${p(0.5, d * 0.9)} ${b}`
    return `Q${p(0.5, len * 0.14)} ${b}`
  }).join('')}`
}
const fur = (points: string, depth = 17) => `${tufts(points, depth, true)}Z`
/** A layer of fur that ends in tufts, and lies over the next layer. */
const layer = (edge: string, rest: string, fill: string, ink: string, inside = '') =>
  shaded(`${tufts(edge, 14, false)} L${rest}Z`, fill, ink, inside, 6)

const BELLY = fur('225,190 290,158 350,166> 406,194> 442,240> 454,294> 438,348> 398,392> 344,418> 286,420 238,394< 212,352 204,290 212,230')
const THORAX = fur('160,150 196,114> 240,98> 288,104> 326,134> 346,178 342,222 316,256< 274,280< 222,284< 180,268 150,220')
const COLLAR = fur('120,140 150,104> 196,102> 234,130> 252,172 254,206 240,238< 204,270< 156,284< 114,268 100,200', 16)
const HEAD = fur('54,206 60,166> 86,130> 126,110> 170,116> 206,148> 218,196 206,240 178,266 138,276 96,268 66,244', 14)

const WING_F = outline('288,146 282,128 300,88 336,38 384,-6 428,-22 456,-4 456,42 424,92 372,128 318,146')
const WING_B = outline('262,132 250,112 240,68 240,14 262,-38 294,-58 322,-40 326,14 308,72 286,122')

const EYE_L = 'M70 186 C90 188 109 202 115 226 C101 235 85 232 77 219 C71 210 70 198 70 186Z'
const EYE_R = 'M196 183 C170 184 143 199 133 224 C148 237 175 234 188 217 C194 207 196 196 196 183Z'

const PUPILS = `<ellipse cx="85" cy="212" rx="4.5" ry="11" fill="${INK.eye}" transform="rotate(-10 85 212)"/><ellipse cx="154" cy="213" rx="5.5" ry="12.5" fill="${INK.eye}" transform="rotate(10 154 213)"/>`
const BROWS = [outline('62,178! 86,182 108,196 123,220! 100,208 80,199!'), outline('207,172! 174,178 144,194 127,220! 156,205 188,195!')]

const eyes = (shapes: string[], fill: string, glare: string) => shapes.map((d) => `
  <path d="${d}" fill="${glare}" stroke="${glare}" stroke-width="6" stroke-linejoin="round" opacity=".35" filter="url(#soft)"/>
  <path d="${d}" fill="url(#${fill})" stroke="${INK.eye}" stroke-width="5" stroke-linejoin="round"/>`).join('')

const leg = (beads: Bead[], lit: boolean) => shaded(tube(beads), lit ? 'url(#leg)' : '#522244', INK.plum, '', 6)

const start = (beads: Bead[]) => tube(beads).slice(1).split(' L')[0]

function antenna(name: string, beads: Bead[], box: [number, number, number, number]) {
  const [x, y] = beads[beads.length - 1]
  const r = beads[0][2]
  return {
    name, parent: 'head', box, pivot: [beads[0][0], beads[0][1]] as [number, number],
    svg: `${shaded(`${tube(beads)} A${r} ${r} 0 0 0 ${start(beads)}Z`, 'url(#leg)', INK.plum, '', 5.5)}
      ${shaded(`M${x - 14} ${y} a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0Z`, 'url(#tip)', INK.gold, '', 6)}${dot(x + 4, y - 5, 3.5)}`,
  }
}

export const bumblebeeArt: RigArt = {
  textureScale: 0.4,
  origin: [252, 570],
  defs,
  parts: [
    { name: 'angryAura', hidden: true, box: [0, 40, 500, 460], pivot: [250, 260], svg: `<g fill="#ff7a24" stroke="#ff7a24" stroke-width="26" opacity=".7" filter="url(#aura)"><path d="${BELLY}"/><path d="${THORAX}"/><path d="${HEAD}"/></g>` },
    {
      name: 'shimmer', box: [380, 60, 120, 130], pivot: [440, 125],
      svg: `${glow(446, 112, 30, 'gleam')}${sparkle(446, 112, 19, '#fff6cc')}${sparkle(408, 150, 10, '#e6fff6')}`,
    },
    {
      name: 'wingBack', box: [226, -72, 114, 214], pivot: [272, 122],
      svg: `<g opacity=".86">${shaded(WING_B, 'url(#wingB)', INK.wing, `
        ${patch('M230 140 L230 -30 C250 -10 246 70 290 130Z', '#7a74d0', 0.4)}
        ${nib([268, 118], [262, 50], [282, -24], 3, INK.wing, 0.5)}${nib([274, 104], [298, 50], [306, 6], 2.6, INK.wing, 0.45)}
        ${nib([300, -46], [320, -22], [314, 24], 5, '#fff', 0.9)}`, 7.5)}</g>`,
    },
    // The stinger sits between the tail and the belly, so its base stays hidden while it curls.
    { name: 'abdomen', box: [232, 330, 118, 104], pivot: [300, 210], svg: shaded(outline('300,344 340,388 318,416 280,414 264,390 272,356'), '#4a1c42', INK.plum, '', 7.5) },
    {
      name: 'stinger', parent: 'abdomen', box: [98, 376, 238, 84], pivot: [290, 406],
      svg: shaded(outline('314,390! 262,412 214,424 168,424 112,406! 158,438 212,446 264,440 324,418!'), 'url(#blade)', INK.blade, `
        ${patch('M110 408 C170 442 250 440 330 402 L320 470 L110 470Z', '#8d72c4', 0.5)}${nib([152, 422], [206, 432], [252, 419], 2, '#fff', 0.9)}`, 6),
    },
    {
      name: 'belly', parent: 'abdomen', box: [184, 134, 306, 312], pivot: [300, 210],
      svg: shaded(BELLY, 'url(#plum)', INK.plum, `
        ${patch('M190 378 C260 400 350 410 470 330 L480 440 L190 440Z', SHADE.plum, 0.3)}
        ${layer('480,330 398,374> 336,388> 268,378> 190,338', '190,100 480,100', 'url(#band)', INK.gold, patch('M190 290 L282 290 C286 340 320 372 400 384 L380 420 L190 400Z', SHADE.gold, 0.5))}
        ${layer('480,252> 408,304> 340,322> 268,316> 190,290', '190,100 480,100', 'url(#plum)', INK.plum, patch('M190 150 L340 150 C392 200 380 280 330 330 L190 330Z', SHADE.plum, 0.5, true))}
        ${nib([396, 202], [430, 236], [438, 268], 5, '#ffc7b0', 0.6)}${nib([376, 224], [394, 240], [400, 262], 3.5, SHADE.plum, 0.45)}${nib([362, 256], [376, 268], [380, 286], 3, SHADE.plum, 0.4)}${nib([438, 312], [436, 330], [424, 344], 5, '#fff6c0', 0.9)}`, 8),
    },
    {
      name: 'legs', box: [110, 236, 150, 136], pivot: [210, 262],
      svg: `${leg([[236, 256, 11], [238, 300, 10], [222, 324, 8], [224, 344, 5]], false)}
        ${leg([[204, 256, 12], [202, 304, 11], [182, 328, 9], [182, 350, 5]], true)}
        ${leg([[172, 252, 12], [156, 294, 11], [130, 306, 9], [122, 326, 5]], true)}`,
    },
    {
      name: 'body', box: [80, 72, 300, 240], pivot: [246, 262],
      svg: `${shaded(THORAX, 'url(#gold)', INK.gold, `
          ${patch('M140 240 C210 262 290 240 352 176 L370 310 L140 310Z', SHADE.gold, 0.5)}
          ${patch('M150 90 L236 90 C284 130 284 230 226 290 L150 290Z', SHADE.gold, 0.45, true)}
          ${nib([316, 152], [330, 168], [334, 196], 4.5, '#fffad0', 0.9)}${nib([284, 158], [300, 168], [308, 186], 3.5, SHADE.gold, 0.6)}${nib([270, 184], [284, 192], [290, 208], 3, SHADE.gold, 0.5)}`, 8)}
        ${shaded(COLLAR, 'url(#cream)', INK.cream, `
          ${patch('M100 214 C170 240 214 226 262 196 L262 300 L90 300Z', SHADE.cream, 0.5)}
          ${nib([214, 126], [234, 144], [238, 172], 4, '#fff', 0.9)}`, 7.5)}`,
    },
    {
      name: 'scarf', parent: 'body', box: [206, 208, 124, 86], pivot: [226, 234],
      svg: `${shaded(outline('222,232! 246,240 276,262 288,284! 258,282 232,262 218,240!'), 'url(#petal)', INK.petal, patch('M214 226 L300 250 L292 268 C264 256 236 250 214 246Z', '#b8305f', 0.55), 5)}
        ${shaded(outline('220,230! 250,216 286,220 316,240! 290,254 250,252 222,240!'), 'url(#petal)', INK.petal, nib([246, 232], [270, 226], [298, 236], 2.5, '#fff', 0.7), 5)}
        ${shaded('M212 236 a12 13 0 1 0 24 0 a12 13 0 1 0 -24 0Z', '#e2517f', INK.petal, dot(227, 231, 3.5), 5)}`,
    },
    {
      name: 'wingFront', parent: 'body', box: [266, -40, 208, 200], pivot: [294, 134],
      svg: `<g opacity=".9">${shaded(WING_F, 'url(#wingF)', INK.wing, `
        ${patch('M280 150 C300 90 340 40 390 -10 C356 60 350 100 380 140Z', '#8a86dc', 0.32)}
        ${nib([300, 126], [350, 60], [418, 14], 3, INK.wing, 0.5)}${nib([318, 122], [376, 96], [428, 58], 2.8, INK.wing, 0.45)}
        ${nib([410, -8], [452, -6], [446, 40], 6, '#fff', 0.95)}${dot(388, 44, 5, 0.8)}${dot(362, 90, 3.5, 0.7)}`, 7.5)}</g>`,
    },
    {
      name: 'head', parent: 'body', box: [34, 88, 204, 200], pivot: [176, 214],
      svg: shaded(HEAD, 'url(#face)', 'url(#headInk)', `
        ${patch('M50 200 C90 250 150 256 214 230 L210 290 L50 290Z', SHADE.plum, 0.4)}
        ${layer('244,190 208,160 166,168 128,204 96,174 68,166 30,196', '30,80 244,80', 'url(#crown)', INK.gold)}
        ${nib([158, 122], [188, 134], [202, 160], 5, '#fffad0', 0.9)}`, 8),
    },
    antenna('antennaL', [[108, 128, 7], [100, 96, 6], [82, 70, 5], [56, 62, 5]], [34, 40, 90, 104]),
    antenna('antennaR', [[156, 122, 7], [158, 88, 6], [172, 60, 5], [198, 48, 5]], [140, 26, 80, 112]),
    {
      name: 'eyes', parent: 'head', box: [50, 162, 168, 98], pivot: [132, 212],
      svg: `${eyes([EYE_L, EYE_R], 'eye', '#3fdcc6')}${PUPILS}`,
    },
    { name: 'mouth', parent: 'head', box: [84, 230, 86, 44], pivot: [124, 250], svg: `${nib([102, 246], [126, 260], [152, 241], 2.4, '#f0ab90')}${nib([147, 239], [153, 240], [156, 246], 2, '#f0ab90')}<path d="M110 250 L121 253 L113 262Z" fill="#fff" stroke="${INK.eye}" stroke-width="2"/>` },
    { name: 'mouthHurt', parent: 'head', hidden: true, box: [84, 230, 86, 44], pivot: [124, 250], svg: nib([104, 258], [124, 242], [146, 256], 2.6, '#f0ab90') },
    {
      // Covers the calm eyes, so showing this one part is enough.
      name: 'angry', parent: 'head', hidden: true, box: [36, 146, 200, 120], pivot: [128, 206],
      svg: `<clipPath id="inHead"><path d="${HEAD}"/></clipPath><g clip-path="url(#inHead)"><ellipse cx="92" cy="216" rx="46" ry="40" fill="url(#ember)"/><ellipse cx="164" cy="214" rx="54" ry="42" fill="url(#ember)"/></g>
        ${eyes([EYE_L, EYE_R], 'rage', '#ff4a1c')}${PUPILS}${BROWS.map((d) => shaded(d, INK.plum, INK.eye, '', 4)).join('')}`,
    },
    {
      // Paints the face over any other eyes and brows first, because a hit can land while it is angry.
      name: 'eyesHurt', parent: 'head', hidden: true, box: [46, 158, 176, 102], pivot: [132, 212],
      svg: `<g fill="url(#face)" stroke="url(#face)" stroke-width="9" stroke-linejoin="round">${[EYE_L, EYE_R, ...BROWS].map((d) => `<path d="${d}"/>`).join('')}</g>
        ${eyes(['M74 191 C90 197 104 205 115 214 C104 222 92 228 78 233 C84 224 90 218 97 213 C89 207 81 201 74 191Z', 'M194 189 C172 194 150 203 133 214 C148 224 166 230 188 234 C181 224 172 219 162 214 C173 207 184 200 194 189Z'], 'eye', '#3fdcc6')}`,
    },
  ],
}
