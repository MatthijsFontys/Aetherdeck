import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left.
// The mole and its mound stand on the same foot of earth, so the game can swap one for the other.
const INK = { fur: '#2b294d', skin: '#7a3354', claw: '#7a3f16', brass: '#6b3f1c', cloth: '#6e1f2c', earth: '#58321f', stone: '#54433f', leaf: '#335c36', petal: '#8a4a5c' }
const FUR = { shade: '#34315f', glint: '#d3d8f4' }
const n = (v: number) => v.toFixed(1)

const defs = [
  softFilter(9),
  '<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>',
  light('fur', [170, 430, 440, 60], [[0, '#4d4c78'], [0.5, '#74759f'], [1, '#a6abcf']]),
  light('torso', [190, 480, 470, 260], [[0, '#4a4974'], [0.55, '#6c6d98'], [1, '#9599c2']]),
  light('bib', [230, 480, 400, 330], [[0, '#8f8fb4'], [1, '#c9cce4']]),
  light('scarf', [200, 380, 440, 270], [[0, '#b52f3c'], [0.55, '#dc4b41'], [1, '#f58452']]),
  light('hand', [0, 400, 0, 240], [[0, '#c77489'], [1, '#f2b0ac']]),
  gradient('claw', [[0, '#b9661f'], [0.3, '#f09a2c'], [0.68, '#ffd062'], [1, '#fff3bd']], 'h'),
  radial('nose', [[0, '#ffb9bd'], [0.5, '#f4839b'], [1, '#d4547f']], 'gradientUnits="userSpaceOnUse" cx="120" cy="206" r="48"'),
  gradient('brass', [[0, '#ffe49a'], [0.5, '#e2a448'], [1, '#a9672a']]),
  radial('lens', [[0, '#5c3a52'], [0.6, '#38243f'], [1, '#211733']], 'cx="0.5" cy="0.62" r="0.62"'),
  radial('eye', [[0, '#ffffff'], [0.45, '#fff3a0'], [1, '#ffb72a']], 'cx="0.42" cy="0.55" r="0.62"'),
  light('earth', [80, 600, 470, 400], [[0, '#7d4932'], [0.5, '#a56a43'], [1, '#d3985f']]),
  light('sink', [0, 420, 0, 530], [[0, '#34315f'], [1, '#34315f']]).replace('stop-color="#34315f"/>', 'stop-color="#34315f" stop-opacity="0"/>'),
  gradient('leather', [[0, '#9a6a4e'], [1, '#603c30']]),
  light('hole', [0, 420, 0, 540], [[0, '#1f1428'], [1, '#4b2c32']]),
  gradient('stone', [[0, '#f0e6d6'], [1, '#b3a496']]),
  light('grass', [0, 0, 0, 1], [[0, '#c3df63'], [0.7, '#7fb045'], [1, '#93be4c']]).replace('gradientUnits="userSpaceOnUse" ', ''),
].join('')

/** Shapes that grow together: one outline around all of them. */
function merged(shapes: string[], fill: string, ink: string, inside = '', width = 5): string {
  const id = `m${merges++}`
  const all = shapes.map((d) => `<path d="${d}"/>`).join('')
  return `<g stroke="${ink}" stroke-width="${width * 2}" stroke-linejoin="round">${all}</g><g fill="${fill}">${all}</g><clipPath id="${id}">${all}</clipPath><g clip-path="url(#${id})">${inside}</g>`
}
let merges = 0

const oval = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`

// ---------------------------------------------------------------- claws and goggles

/** Claw that points along `turn`. Its light side is on the left of that direction, or on the right when flipped, and it hooks the other way. */
function claw(x: number, y: number, len: number, turn: number, { hook = 22, w = 14, flip = false } = {}): string {
  const d = `M-8 ${-w} C${n(len * 0.35)} ${n(-w * 1.35 - hook * 0.4)} ${n(len * 0.8)} ${n(-w * 0.7 - hook * 0.1)} ${len} ${hook} C${n(len * 0.7)} ${n(w * 0.35)} ${n(len * 0.35)} ${n(w * 0.95)} -8 ${w}Z`
  return `<g transform="translate(${x} ${y}) rotate(${turn})${flip ? ' scale(1 -1)' : ''}">${shaded(d, 'url(#claw)', INK.claw, `
    ${patch(`M-10 ${w * 0.3} C${n(len * 0.4)} ${n(w * 0.2)} ${n(len * 0.7)} ${n(-w * 0.1)} ${len} ${hook} L${len * 0.5} ${w * 2} L-10 ${w * 2}Z`, '#a04d14', 0.4)}
    ${nib([len * 0.12, -w * 0.7], [len * 0.5, -w - hook * 0.2], [len * 0.86, hook * 0.35], 3.4, '#fffbe6', 0.95)}`, 5)}</g>`
}

interface Lens { x: number; y: number; r: number; /** Width against height, for a lens that turns away. */ thin: number }
const NEAR: Lens = { x: 316, y: 158, r: 41, thin: 0.96 }
const FAR: Lens = { x: 212, y: 154, r: 34, thin: 0.78 }

/** Leather cup with a brass ring in front of it. The cup shows on the side that is turned to us. */
const goggle = ({ x, y, r, thin }: Lens, depth = 11) => `
  <g transform="translate(${x} ${y}) scale(${thin} 1)">
    <circle cx="${depth}" cy="1" r="${r + 9}" fill="url(#leather)" stroke="${INK.brass}" stroke-width="5"/>
    <circle r="${r + 8}" fill="url(#brass)" stroke="${INK.brass}" stroke-width="5"/>
    ${[40, 100, 160, 220, 280, 340].map((a) => `<circle cx="${n(Math.cos((a * Math.PI) / 180) * (r + 2.5))}" cy="${n(Math.sin((a * Math.PI) / 180) * (r + 2.5))}" r="${n(r * 0.07)}" fill="${INK.brass}"/>`).join('')}
    <path d="M${n(r * 0.1)} ${-r - 3.5} A${r + 3.5} ${r + 3.5} 0 0 1 ${r + 3.5} ${n(-r * 0.1)}" fill="none" stroke="#fff6cf" stroke-width="4" stroke-linecap="round"/>
    <circle r="${r - 4}" fill="url(#lens)" stroke="${INK.brass}" stroke-width="5"/>
  </g>`

/** Fur that hangs over both goggles in a frown. The top has no outline, so it grows out of the head. */
const brow = (fill: string) => `
  <path d="M168 104 Q208 112 237 150 Q250 138 264 151 Q298 116 366 101 L352 80 L300 66 L241 78 Q204 90 168 104Z" fill="${fill}"/>
  <path d="M241 78 Q204 90 168 104 Q208 112 237 150 Q250 138 264 151 Q290 121 336 108" fill="none" stroke="${INK.fur}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M334 105 Q360 98 384 98 Q360 103 336 111Z" fill="${INK.fur}"/>`

/** Light on the glass, on top of the eye. */
const glass = ({ x, y, r, thin }: Lens) => `
  <g transform="translate(${x} ${y}) scale(${thin} 1)" fill="#fff"><path d="M${n(r * 0.1)} ${n(-r * 0.76)} Q${n(r * 0.62)} ${n(-r * 0.66)} ${n(r * 0.74)} ${n(-r * 0.12)} Q${n(r * 0.46)} ${n(-r * 0.5)} ${n(r * 0.1)} ${n(-r * 0.76)}Z" opacity=".75"/>
  <path d="M${n(-r * 0.6)} ${n(r * 0.3)} L${n(-r * 0.38)} ${n(r * 0.62)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".3"/></g>`

/** Eyes drawn in a circle of radius 10 around the middle of each lens. */
const EYES = {
  calm: { far: 'M-8.4 -4.6 L8 2.2 Q6.4 8 0 8.2 Q-7.6 7.4 -8.4 -4.6Z', near: 'M-8 2.4 L8.4 -4.4 Q8.6 6.8 1.4 8.2 Q-6.4 8.4 -8 2.4Z' },
  hurt: { far: 'M-8 -5.6 L7.6 1.6 L-7 6.6 L-5.4 3.8 L1 1.4 L-6 -1.8Z', near: 'M8 -5.6 L-7.6 1.6 L7 6.6 L5.4 3.8 L-1 1.4 L6 -1.8Z' },
}
function eyes(face: 'calm' | 'hurt', far = FAR, near = NEAR): string {
  return ([[EYES[face].far, far], [EYES[face].near, near]] as const).map(([d, l]) => {
    const k = (l.r - 5) / 10
    return `<g transform="translate(${l.x} ${l.y}) scale(${n(k * l.thin)} ${n(k)})">
      <path d="${d}" fill="#ffb72a" stroke="#ffb72a" stroke-width="1.6" opacity=".55" filter="url(#haze)"/>
      <path d="${d}" fill="url(#eye)" stroke="${INK.claw}" stroke-width="1" stroke-linejoin="round"/>
      ${face === 'calm' ? '<ellipse cx="-1.4" cy="3.4" rx="1.5" ry="3.5" fill="#3a1a2c"/>' : ''}</g>`
  }).join('')
}
const haze = '<filter id="haze" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.4"/></filter>'

const sparkle = (x: number, y: number, r: number) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q1 -1.6 7 0 Q1 1.6 0 10 Q-1 1.6 -7 0 Q-1 -1.6 0 -10Z" fill="#fffdf0"/>`

// ---------------------------------------------------------------- earth

/** Clod of earth or a stone: corners as angle and distance, so every one is a bit different. */
function lump(x: number, y: number, r: number, turn = 0, stone = false): string {
  const spots = [1, 0.86, 1.04, 0.9, 1, 0.84].map((k, i) => {
    const a = ((i * 60 + turn) * Math.PI) / 180
    return `${n(x + Math.cos(a) * r * k * 1.12)},${n(y + Math.sin(a) * r * k * 0.86)}`
  })
  return shaded(outline(spots.join(' ')), stone ? 'url(#stone)' : '#b87a4d', stone ? INK.stone : INK.earth, `
    <ellipse cx="${n(x + r * 0.22)}" cy="${n(y - r * 0.26)}" rx="${n(r * 0.92)}" ry="${n(r * 0.66)}" fill="${stone ? '#fbf4e6' : '#dba46b'}"/>
    ${nib([x - r * 0.1, y - r * 0.56], [x + r * 0.5, y - r * 0.6], [x + r * 0.76, y - r * 0.06], r * 0.09, '#fff6dc', 0.8)}`, 5)
}

/** Blades of grass from one spot: how far each tip is from the root, and its width. */
const grass = (x: number, y: number, tips: [number, number, number][]) =>
  tips.map(([dx, dy, w]) => {
    const r = x + dx * 0.16
    const sides = `M${n(r - w)} ${y} Q${n(r - w + dx * 0.1)} ${n(y + dy * 0.6)} ${x + dx} ${y + dy} Q${n(r + w + dx * 0.35)} ${n(y + dy * 0.5)} ${n(r + w)} ${y}`
    return `<path d="${sides} Q${n(r)} ${y + 10} ${n(r - w)} ${y}Z" fill="url(#grass)" stroke="${INK.leaf}" stroke-width="4" stroke-linejoin="round"/>`
  }).join('')

const flower = (x: number, y: number, r: number, color: string, shade: string) =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})"><g fill="${color}" stroke="${INK.petal}" stroke-width="${36 / r}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="5.2" ry="6" transform="rotate(${a + 10})"/>`).join('')}</g>
  <g fill="${shade}" opacity=".7">${[144, 216].map((a) => `<ellipse cx="0" cy="-6" rx="3" ry="4" transform="rotate(${a + 10})"/>`).join('')}</g><circle r="3.6" fill="#ffd25e" stroke="#a8702c" stroke-width="${26 / r}"/></g>`

const HEAP = outline('16,594 22,566 52,548 66,520 98,506 108,474 142,452 166,424 210,420 238,402 286,408 320,396 362,406 396,404 424,426 464,434 490,462 520,478 534,510 560,524 576,556 594,570 598,594 560,606 440,603 300,610 160,603 50,607')
const HOLE = outline('122,486 150,446 214,428 304,420 392,428 456,446 488,482 440,530 300,546 160,530')
/** The side of the heap that is closest to us, from the edge of the hole down. */
const RIM = outline('16,594 22,566 52,548 66,520 98,506 108,474 125,461! 128,484 146,506 182,502 204,522 246,514 270,530 312,521 340,532 372,516 410,520 432,502 462,504 480,486 482,452! 490,462 520,478 534,510 560,524 576,556 594,570 598,594 560,606 440,603 300,610 160,603 50,607')
/** What the mole leaves behind: a closed heap with a burrow in its side. */
const DOME = outline('16,594 22,566 56,548 72,514 106,496 122,460 160,444 184,418 230,412 258,396 302,402 338,392 376,408 414,412 440,440 478,454 500,488 534,506 552,540 584,560 598,594 560,606 440,603 300,610 160,603 50,607')
const BURROW = outline('142,524 152,480 194,444 262,429 330,432 392,452 420,490 430,530 380,556 280,562 190,556')
const SPILL = outline('96,596 100,562 122,548 134,524 162,520 182,534 214,528 244,542 286,534 326,544 362,532 392,538 414,520 442,524 456,550 480,562 488,596 440,603 300,610 160,603')

const EARTH_SHADE = '#5c3023'
const earth = (d: string, inside = '') => shaded(d, 'url(#earth)', INK.earth, inside, 6)
/** Small pits in the earth, lit along their lower edge. */
const pits = (...spots: [number, number, number][]) => spots.map(([x, y, r]) =>
  `<g transform="translate(${x} ${y}) scale(${r / 11})"><path d="M-11 2 L-3 -6 L9 -4 L12 3 L2 7Z" fill="${EARTH_SHADE}" opacity=".5"/><path d="M-11 2 L2 7 L12 3 L3 11Z" fill="#f2c58c" opacity=".7"/><path d="M19 13 l6 -2 l3 4 l-7 2Z" fill="${EARTH_SHADE}" opacity=".45"/></g>`).join('')
const footShade = patch('M0 566 C60 562 120 590 200 580 C300 570 380 590 460 580 C520 574 560 584 620 574 L620 620 L0 620Z', EARTH_SHADE, 0.38) + patch('M0 440 L130 440 C80 520 100 580 150 620 L0 620Z', EARTH_SHADE, 0.35, true)

const crumbParts: Part[] = [
  { name: 'crumbsL', box: [-6, 560, 90, 56], pivot: [40, 606], svg: lump(30, 594, 17, 12) + lump(58, 601, 10, 40) },
  { name: 'crumbsR', box: [530, 556, 100, 60], pivot: [580, 606], svg: lump(588, 590, 20, 30) + lump(560, 601, 10, 5) + lump(612, 602, 8, 0) },
]
const grassL: Part = {
  name: 'grassL', box: [30, 466, 140, 124], pivot: [96, 576],
  svg: grass(96, 570, [[-46, -36, 9], [44, -38, 9], [-20, -68, 11], [22, -74, 11], [0, -40, 10]]) + flower(98, 564, 14, '#ffffff', '#c9d2ea'),
}

// ---------------------------------------------------------------- mole

const BACK = outline('200,580! 196,440 226,300 300,214 392,190 446,214 468,280 480,360 482,440 484,520 480,580!')
const TORSO = outline('196,580! 184,500 178,430 186,360 214,300 280,262 360,256 424,272 462,320 478,390 482,450 484,520 480,580!')
const BIB = outline('240,330! 222,392 238,396! 220,436 240,436! 230,500 240,580! 404,580! 410,500 394,498! 416,450 396,452! 420,400 402,330!')
const SLEEVE_L = outline('270,292! 220,288 172,296 124,298! 130,312 98,314! 108,330 82,342! 98,354 80,370! 100,380 92,400! 118,402 128,416! 180,420 224,428 270,424!')
const SLEEVE_R = outline('404,310! 452,316 484,342 508,324 518,296 510,262! 528,272 538,246! 554,264 572,242! 586,262 608,248! 606,272 622,284! 614,340 602,388 574,424 526,440 460,430 404,424!')
const SKULL = outline('206,108 236,82 274,66! 280,50 298,36! 304,48 326,30! 330,47 358,40! 352,57 398,78 436,114 456,160 482,192! 460,200 486,230! 458,232 470,266! 438,262 430,292! 406,284 382,308! 356,298 320,312 262,318 206,310 156,290 124,258 112,232 112,208 130,194 164,184 184,166 190,138')
const SCARF = outline('194,320 206,292 260,300 330,312 400,296 446,268 470,286 474,318 440,348 380,368 310,374 240,366 204,346')

/** Fleshy star around the nostrils: how far each point reaches. */
const RAYS = [34, 40, 36, 41, 35, 40, 33, 38].map((len, i) => {
  const a = ((i * 45 - 66) * Math.PI) / 180
  const at = (r: number, side: number) => `${n(110 + (Math.cos(a) * r - Math.sin(a) * side) * 0.84)} ${n(220 + Math.sin(a) * r + Math.cos(a) * side)}`
  return { d: `M${at(0, -9)} C${at(16, -13)} ${at(len * 0.8, -9)} ${at(len, -2)} Q${at(len + 3, 2)} ${at(len - 3, 4)} C${at(len * 0.7, 9)} ${at(16, 12)} ${at(0, 9)}Z`, crease: [at(18, 0), at(len - 6, 0)].map((p) => p.split(' ').map(Number) as [number, number]) }
})

const starNose = `${merged([...RAYS.map((r) => r.d), oval(110, 220, 16, 19)], 'url(#nose)', INK.skin, `${patch('M60 236 C90 232 120 240 160 214 L160 280 L60 280Z', '#b8456f', 0.35)}${RAYS.map((r) => nib(r.crease[0], r.crease[0], r.crease[1], 2.4, '#ffe0dc', 0.6)).join('')}`, 4.5)}
  <ellipse cx="110" cy="220" rx="17" ry="18" fill="#c24a74" opacity=".55"/>${nib([102, 212], [96, 222], [104, 230], 4.5, '#4f1836')}${nib([118, 212], [124, 222], [116, 230], 4.5, '#4f1836')}`

const FACE: [number, number, number, number] = [160, 96, 214, 124]

export const moleArt: RigArt = {
  textureScale: 0.5,
  origin: [300, 602],
  defs: defs + haze,
  parts: [
    { name: 'earthBack', box: [6, 380, 604, 240], pivot: [300, 602], svg: `${earth(HEAP, nib([330, 408], [400, 412], [470, 448], 5, '#ffe0a8', 0.75))}${shaded(HOLE, 'url(#hole)', INK.earth)}` },
    {
      name: 'body', box: [186, 170, 346, 420], pivot: [330, 584],
      svg: shaded(BACK, 'url(#torso)', INK.fur, `${patch('M186 170 H500 V590 H186Z', FUR.shade, 0.42)}`, 6),
    },
    {
      name: 'armL', parent: 'body', box: [-66, 260, 350, 200], pivot: [232, 360],
      svg: `
        ${claw(96, 396, 62, 140, { hook: 14, w: 12, flip: true })}${claw(68, 382, 96, 163, { flip: true })}${claw(56, 360, 104, 174, { flip: true })}${claw(60, 336, 104, 186, { flip: true })}${claw(76, 314, 94, 200, { flip: true })}
        ${merged([oval(108, 352, 40, 48), oval(76, 316, 19, 17), oval(62, 337, 19, 16), oval(58, 361, 19, 16), oval(70, 384, 19, 16), oval(98, 396, 17, 15)], 'url(#hand)', INK.skin, `
          ${patch('M30 372 C60 362 90 376 160 352 L160 420 L30 420Z', '#a04a72', 0.4)}
          ${nib([66, 326], [82, 330], [100, 330], 3.4, INK.skin, 0.6)}${nib([54, 349], [74, 351], [96, 350], 3.4, INK.skin, 0.6)}${nib([58, 374], [78, 372], [98, 368], 3.4, INK.skin, 0.6)}
          ${nib([68, 306], [82, 302], [96, 310], 3, '#fff0ea', 0.85)}${nib([50, 330], [58, 325], [70, 327], 2.6, '#fff0ea', 0.7)}`)}${sparkle(-12, 330, 15)}
        ${shaded(SLEEVE_L, 'url(#fur)', INK.fur, `${patch('M90 366 C150 380 220 376 280 370 L280 440 L90 440Z', FUR.shade, 0.5)}
          ${nib([152, 304], [184, 298], [214, 294], 4, FUR.glint, 0.6)}${nib([124, 332], [140, 328], [158, 334], 3, FUR.shade, 0.6)}${nib([116, 356], [134, 352], [152, 358], 3, FUR.shade, 0.6)}`, 6)}`,
    },
    {
      name: 'armR', parent: 'body', box: [390, 90, 290, 360], pivot: [440, 366],
      svg: `
        <g transform="translate(6 0) rotate(-7 566 276)">${claw(616, 262, 60, 318, { hook: 12, w: 12, flip: true })}${claw(608, 234, 96, 297, { flip: true })}${claw(586, 216, 106, 284, { hook: 26, flip: true })}${claw(558, 214, 104, 272, { hook: 26, flip: true })}${claw(536, 228, 86, 260, { flip: true })}
        ${merged([oval(570, 268, 42, 46), oval(536, 236, 17, 19), oval(560, 222, 17, 19), oval(585, 223, 17, 19), oval(607, 240, 17, 19), oval(611, 262, 15, 17)], 'url(#hand)', INK.skin, `
          ${patch('M510 210 L546 200 C530 250 536 290 560 330 L510 330Z', '#a04a72', 0.4)}
          ${nib([548, 226], [552, 246], [548, 252], 3.4, INK.skin, 0.6)}${nib([573, 218], [574, 240], [573, 246], 3.4, INK.skin, 0.6)}${nib([597, 230], [594, 248], [594, 252], 3.4, INK.skin, 0.6)}
          ${nib([590, 210], [600, 214], [600, 226], 3, '#fff0ea', 0.85)}${nib([612, 228], [620, 238], [618, 250], 3, '#fff0ea', 0.7)}`)}${sparkle(600, 140, 17)}</g>
        ${shaded(SLEEVE_R, 'url(#torso)', INK.fur, `${patch('M500 250 L540 240 C548 290 552 330 526 360 C500 384 440 376 400 366 L400 290 L500 330Z', FUR.shade, 0.32)}${patch('M400 400 C480 420 560 420 622 360 L622 450 L400 450Z', FUR.shade, 0.45)}
          ${nib([606, 292], [606, 344], [588, 390], 5, FUR.glint, 0.6)}${nib([556, 286], [562, 298], [560, 314], 3, FUR.shade, 0.6)}${nib([580, 284], [586, 298], [582, 316], 3, FUR.shade, 0.6)}${nib([528, 392], [556, 380], [568, 356], 3, FUR.shade, 0.6)}`, 6)}`,
    },
    {
      name: 'chest', parent: 'body', box: [168, 246, 328, 344], pivot: [330, 560],
      svg: shaded(TORSO, 'url(#torso)', INK.fur, `
        ${patch(BIB, 'url(#bib)', 0.8)}
        ${patch('M170 300 H490 V372 C420 414 280 420 170 392Z', FUR.shade, 0.42)}
        ${patch('M170 340 L214 340 C200 420 210 500 240 590 L170 590Z', FUR.shade, 0.5)}
        <rect x="160" y="400" width="340" height="200" fill="url(#sink)" opacity=".75"/>
        ${nib([464, 336], [476, 390], [468, 440], 5, FUR.glint, 0.6)}${nib([296, 430], [300, 446], [294, 462], 3.5, '#6a6896', 0.6)}${nib([344, 420], [350, 438], [344, 456], 3.5, '#6a6896', 0.6)}`, 6),
    },
    {
      name: 'scarf', parent: 'body', box: [180, 256, 306, 220], pivot: [270, 344],
      svg: `
        ${shaded(outline('238,344! 226,384 208,420 214,446! 226,436 232,454! 244,440 256,448! 270,410 274,372 278,350!'), 'url(#scarf)', INK.cloth, `${patch('M200 340 H280 V384 C250 392 230 388 200 380Z', '#7c1a3a', 0.45)}${nib([252, 384], [246, 410], [238, 428], 3.5, '#7c1a3a', 0.6)}`, 6)}
        ${shaded(SCARF, 'url(#scarf)', INK.cloth, `${patch('M180 240 H500 V290 C440 340 330 352 180 330Z', '#7c1a3a', 0.45)}${nib([300, 352], [350, 356], [410, 330], 4, '#7c1a3a', 0.5)}${nib([400, 350], [446, 336], [466, 304], 4, '#ffc79a', 0.8)}`, 6)}
        ${shaded(outline('232,338 250,326 276,330 288,350 276,370 250,372 234,358'), 'url(#scarf)', INK.cloth, `${patch('M226 352 C250 364 270 362 294 350 L290 380 L226 380Z', '#7c1a3a', 0.4)}${nib([256, 334], [274, 334], [282, 350], 3, '#ffc79a', 0.8)}`, 6)}`,
    },
    {
      name: 'head', parent: 'body', box: [96, 8, 404, 318], pivot: [344, 290],
      svg: `
        ${shaded(SKULL, 'url(#fur)', INK.fur, `
          ${patch('M100 240 C160 256 230 266 290 252 C370 238 420 220 490 226 L490 330 L100 330Z', FUR.shade, 0.42)}
          ${patch('M106 196 L150 186 C140 220 150 250 170 290 L100 270Z', '#c77489', 0.45, true)}
          ${nib([262, 212], [210, 198], [148, 204], 6, FUR.glint, 0.5)}
          ${nib([384, 62], [432, 92], [450, 150], 7, FUR.glint, 0.7)}
          ${nib([326, 44], [334, 58], [332, 72], 4, FUR.shade, 0.5)}${nib([350, 50], [360, 60], [362, 76], 4, FUR.shade, 0.5)}
          ${nib([432, 206], [444, 212], [456, 226], 3.5, FUR.shade, 0.6)}${nib([414, 236], [428, 244], [438, 258], 3.5, FUR.shade, 0.6)}${nib([392, 260], [404, 268], [410, 280], 3.5, FUR.shade, 0.6)}
          ${shaded('M350 140 Q420 134 474 108 L484 146 Q420 172 350 178Z', '#8a5a44', INK.brass, `${patch('M350 162 Q420 156 484 128 L484 180 L350 180Z', '#4a2a28', 0.45)}${nib([366, 144], [410, 140], [448, 126], 2.6, '#dba782', 0.85)}`)}
          <path d="M404 131 L426 126 L432 160 L410 166Z" fill="url(#brass)" stroke="${INK.brass}" stroke-width="5" stroke-linejoin="round"/>`, 6)}
        ${shaded('M226 144 L288 144 L288 166 L226 166Z', 'url(#leather)', INK.brass)}
        ${goggle(FAR, 5)}${goggle(NEAR)}
        <clipPath id="rims"><circle cx="${NEAR.x + 3}" cy="${NEAR.y}" r="${NEAR.r + 9}"/><ellipse cx="${FAR.x}" cy="${FAR.y}" rx="${FAR.r * FAR.thin + 7}" ry="${FAR.r + 9}"/></clipPath>
        <path d="M168 114 Q206 124 236 164 Q250 146 264 164 Q300 130 372 114 L360 80 L212 90Z" fill="${INK.claw}" opacity=".5" clip-path="url(#rims)"/>
        ${brow('url(#fur)')}
        ${nib([240, 138], [226, 116], [206, 108], 3, FUR.shade, 0.6)}${nib([264, 138], [284, 116], [310, 106], 3, FUR.shade, 0.6)}${nib([284, 110], [318, 94], [350, 92], 3, FUR.glint, 0.6)}`,
    },
    { name: 'eyes', parent: 'head', box: FACE, pivot: [268, 160], svg: eyes('calm') },
    { name: 'eyesHurt', parent: 'head', hidden: true, box: FACE, pivot: [268, 160], svg: eyes('hurt') },
    { name: 'glass', parent: 'head', box: FACE, pivot: [268, 160], svg: glass(FAR) + glass(NEAR) },
    {
      name: 'mouth', parent: 'head', box: [130, 236, 170, 64], pivot: [220, 264],
      svg: `<path d="M168 260 L192 266 L179 291Z M206 268 L228 268 L215 294Z" fill="#fff" stroke="${INK.fur}" stroke-width="3.5" stroke-linejoin="round"/>${nib([138, 248], [214, 284], [282, 262], 5, INK.fur)}${nib([274, 252], [286, 257], [286, 272], 3, INK.fur)}`,
    },
    {
      name: 'mouthHurt', parent: 'head', hidden: true, box: [130, 236, 170, 64], pivot: [220, 264],
      svg: `<path d="M168 264 L190 260 L180 286Z M204 259 L226 261 L215 283Z" fill="#fff" stroke="${INK.fur}" stroke-width="3.5" stroke-linejoin="round"/>${nib([144, 268], [214, 246], [280, 280], 5, INK.fur)}`,
    },
    { name: 'nose', parent: 'head', box: [62, 166, 96, 108], pivot: [132, 220], svg: starNose },
    {
      name: 'earth', box: [6, 440, 604, 180], pivot: [300, 602],
      svg: `${earth(RIM, `${footShade}
        ${nib([152, 514], [186, 508], [204, 528], 4, '#ffdca4', 0.5)}${nib([276, 537], [312, 529], [338, 539], 4, '#ffdca4', 0.6)}${nib([376, 523], [410, 526], [432, 510], 4, '#ffdca4', 0.7)}${nib([482, 494], [506, 480], [524, 510], 4, '#ffdca4', 0.75)}
        ${pits([226, 548, 13], [320, 568, 12], [452, 530, 14], [400, 592, 10], [164, 532, 10], [540, 556, 11])}`)}
      ${lump(186, 566, 20, 20)}${lump(372, 560, 23, 5)}${lump(254, 586, 15, 40, true)}${lump(450, 580, 19, 10, true)}`,
    },
    grassL,
    { name: 'grassR', box: [450, 470, 140, 124], pivot: [520, 578], svg: grass(520, 574, [[-40, -36, 9], [42, -40, 9], [-18, -72, 11], [20, -66, 11], [0, -38, 10]]) + flower(516, 570, 14, '#ffe27a', '#eaa94a') },
    ...crumbParts,
  ],
}

// ---------------------------------------------------------------- mound

const M_FAR: Lens = { x: 252, y: 487, r: 24, thin: 0.84 }
const M_NEAR: Lens = { x: 324, y: 489, r: 28, thin: 0.96 }
const M_FACE: [number, number, number, number] = [214, 447, 156, 84]

/** Fingers that hold on to the edge, with the claws hanging over it. */
const grip = (spots: [number, number][]) =>
  spots.map(([x, y], i) => claw(x, y + 6, 46, 104 - i * 5, { hook: 9, w: 10 }) + shaded(oval(x, y, 12, 14), 'url(#pad)', INK.skin, nib([x, y - 9], [x + 9, y - 8], [x + 8, y + 3], 2.2, '#fff0ea', 0.8), 4.5)).join('')

export const moleMoundArt: RigArt = {
  textureScale: 0.5,
  origin: [300, 602],
  defs: `${defs}${haze}${gradient('pad', [[0, '#e79aa6'], [1, '#b9637f']])}`,
  parts: [
    { name: 'grassTop', box: [336, 350, 130, 100], pivot: [398, 430], svg: grass(398, 430, [[-40, -36, 9], [40, -34, 9], [-16, -62, 11], [20, -58, 11], [0, -36, 10]]) },
    {
      name: 'earth', box: [6, 380, 604, 240], pivot: [300, 602],
      svg: `${earth(DOME, `${footShade}
          ${patch('M100 500 C130 450 200 420 300 420 C400 420 450 470 470 540 L440 540 L130 540Z', EARTH_SHADE, 0.3, true)}
          ${nib([340, 400], [380, 412], [416, 420], 5, '#ffe0a8', 0.75)}${nib([442, 448], [482, 460], [500, 496], 5, '#ffe0a8', 0.75)}
          ${pits([210, 430, 11], [456, 486, 13], [106, 526, 12], [300, 418, 9])}`)}
        ${shaded(BURROW, 'url(#hole)', INK.earth)}`,
    },
    {
      name: 'head', box: [180, 410, 230, 170], pivot: [300, 560],
      svg: `<clipPath id="inside"><path d="${BURROW}"/></clipPath>
        <g clip-path="url(#inside)"><path d="${outline('196,566! 200,500 222,462 266,436 300,426 352,432 388,466 398,512 400,566!')}" fill="#454169"/>${nib([330, 446], [376, 462], [390, 506], 4, '#7d7aa8', 0.6)}
        <path d="M262 480 h30 v16 h-30Z" fill="#603c30" stroke="${INK.brass}" stroke-width="4"/>${goggle(M_FAR, 4)}${goggle(M_NEAR, 7)}
        <g transform="translate(324 489) scale(.68) translate(-316 -158)">${brow('#454169')}</g></g>`,
    },
    { name: 'eyes', parent: 'head', box: M_FACE, pivot: [290, 491], svg: eyes('calm', M_FAR, M_NEAR) },
    { name: 'eyesHurt', parent: 'head', hidden: true, box: M_FACE, pivot: [290, 491], svg: eyes('hurt', M_FAR, M_NEAR) },
    { name: 'glass', parent: 'head', box: M_FACE, pivot: [290, 491], svg: glass(M_FAR) + glass(M_NEAR) },
    { name: 'nose', parent: 'head', box: [240, 502, 60, 66], pivot: [270, 536], svg: `<g transform="translate(270 536) scale(.6) translate(-110 -220)">${starNose}</g>` },
    {
      name: 'spill', box: [86, 506, 414, 116], pivot: [290, 606],
      svg: `${earth(SPILL, `${patch('M80 580 C180 596 240 578 320 586 C400 594 440 580 500 580 L500 620 L80 620Z', EARTH_SHADE, 0.38)}
          ${nib([140, 532], [160, 524], [180, 540], 4, '#ffdca4', 0.5)}${nib([250, 548], [286, 540], [322, 550], 4, '#ffdca4', 0.6)}${nib([400, 534], [430, 522], [452, 552], 4, '#ffdca4', 0.75)}
          ${pits([232, 570, 10], [452, 576, 10], [124, 578, 9])}`)}
        ${lump(264, 588, 15, 40, true)}${lump(318, 584, 17, 5)}`,
    },
    { name: 'clawsL', box: [138, 498, 100, 104], pivot: [184, 530], svg: grip([[164, 524], [188, 532], [212, 532]]) },
    { name: 'clawsR', box: [350, 498, 110, 104], pivot: [402, 530], svg: grip([[374, 536], [398, 534], [421, 526]]) },
    grassL,
    { name: 'flowerR', box: [488, 520, 60, 60], pivot: [518, 566], svg: flower(518, 552, 16, '#ffe27a', '#eaa94a') },
    ...crumbParts,
  ],
}
