import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left. We look at the cap from slightly
// below, so its gills hang behind the face like a hood.

interface Palette {
  /** Cap from the shadow side to the light. */
  cap: [string, string, string]
  capInk: string
  capShade: string
  glint: string
  spot: [string, string]
  /** Gills from the stem to the rim. */
  gills: [string, string]
  /** Stem from the shadow side to the light. */
  stem: [string, string, string]
  stemInk: string
  stemShade: string
  /** The dark under the cap, where the eyes glow. */
  gloom: string
  twig: [string, string]
  twigInk: string
  eye: [string, string]
  eyeInk: string
}

/** What makes one mushroom more than another colour. */
interface Look {
  /** The outline of the cap, and what is painted on it. */
  dome: string
  inside: string
  /** Things that grow on the cap and stick out of its outline. */
  growths: string
  /** Painted over the eyes. */
  lids: string
  /** The dark behind the rim, for when the cap sways up. The clip path "brow" cuts the face off below it. */
  hood: string
  defs: string
  /** Drawn on top of all the others. */
  extra: Part[]
}

const STEM = outline('152,222 162,211 196,205 242,203 290,204 322,208 333,218 323,238 319,268 320,310 322,350 334,396 346,436 338,470 300,487 242,491 184,487 146,470 138,436 150,396 160,350 163,310 163,268 160,242')
const MANTLE = outline('150,350! 198,363 240,367 286,363 330,348! 344,368 364,382! 342,386 332,396! 324,420! 304,400 292,399! 272,436! 254,405 242,403! 218,424! 204,401 190,398! 168,418! 160,396 148,391! 120,396! 140,374')
/** Leans over to the right, like an old hat. The lower edge is the rim that is closest to us. */
const DOME = outline('26,246 20,226 34,190 78,148 134,112 184,66 240,24 300,8 346,26 364,72 400,128 444,172 462,204 452,224 424,214 382,200 330,200 282,190 230,194 178,196 128,214 84,222 54,240')
const UNDER = 'M30 240 C60 268 140 284 240 280 C340 276 430 252 456 214 L400 180 L90 190Z'

/** Lines from the stem to the rim, spread around the underside of the cap. */
const GILLS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2 + 0.1
  const at = (r: number): [number, number] => [240 + Math.cos(a) * 214 * r, 234 - Math.cos(a) * 14 * r + Math.sin(a) * 46 * r]
  return { from: at(0.25), bend: at(0.65), to: at(1.02) }
})

const SPOTS: [x: number, y: number, rx: number, ry: number, turn: number][] = [
  [262, 84, 40, 31, -24], [160, 146, 30, 22, -34], [362, 138, 26, 31, -28], [84, 196, 20, 12, -36], [262, 160, 19, 13, -4], [430, 190, 12, 14, -30],
]

const EYES = ['M173 249 C193 251 213 265 220 288 C207 299 188 296 180 284 C175 275 173 263 173 249Z', 'M306 250 C282 252 252 265 241 289 C257 300 282 296 294 281 C301 272 305 261 306 250Z']

/** Shading and white spots, for the plain cap. */
const spotted = (p: Palette) => `
  ${patch('M0 170 C30 210 70 196 128 184 C190 168 240 168 290 168 C340 180 390 176 470 206 L470 260 L0 260Z', p.capShade, 0.45)}
  ${patch('M0 260 C40 170 150 120 230 16 L100 10 L0 160Z', p.capShade, 0.35, true)}
  ${SPOTS.map(([x, y, rx, ry, a]) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${p.spot[1]}" stroke="${p.capShade}" stroke-width="4"/><ellipse cx="${x + rx * 0.14}" cy="${y - ry * 0.1}" rx="${rx * 0.78}" ry="${ry * 0.76}" fill="${p.spot[0]}"/></g>`).join('')}
  ${nib([366, 78], [346, 92], [318, 88], 6, p.capShade, 0.5)}${nib([314, 24], [340, 38], [352, 66], 6, p.glint, 0.85)}${nib([386, 120], [406, 146], [428, 164], 4, p.glint, 0.7)}`

function mushroom(p: Palette, look?: Look): RigArt {
  const defs = [
    softFilter(9),
    '<filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="8"/></filter>',
    light('cap', [90, 250, 350, 30], [[0, p.cap[0]], [0.5, p.cap[1]], [1, p.cap[2]]]),
    light('stem', [150, 0, 335, 0], [[0, p.stem[0]], [0.5, p.stem[1]], [1, p.stem[2]]]),
    light('stemInk', [0, 270, 0, 335], [[0, p.gloom], [1, p.stemInk]]),
    light('mantle', [130, 420, 350, 350], [[0, p.cap[0]], [0.7, p.cap[1]], [1, p.cap[2]]]),
    gradient('twig', [[0, p.twig[1]], [1, p.twig[0]]]),
    radial('gills', [[0, p.gills[0]], [0.35, p.gills[0]], [1, p.gills[1]]]),
    radial('eye', [[0, '#ffffff'], [0.45, p.eye[0]], [1, p.eye[1]]], 'cx="0.45" cy="0.6" r="0.6"'),
    '<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="304" x2="0" y2="336"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="top" maskUnits="userSpaceOnUse" x="100" y="190" width="280" height="150"><rect x="100" y="190" width="280" height="150" fill="url(#fade)"/></mask>',
    look?.defs ?? '',
  ].join('')

  const stem = shaded(STEM, 'url(#stem)', 'url(#stemInk)', `
    ${patch('M130 380 L176 380 C168 420 176 456 214 494 L130 500Z', p.stemShade, 0.55)}
    ${patch('M140 396 H350 V420 C300 436 200 436 140 420Z', p.stemShade, 0.55)}
    ${patch('M130 200 H350 V316 C290 346 210 360 130 356Z', p.gloom, 0.2)}
    ${patch('M130 200 H350 V290 C300 312 210 334 130 336Z', p.gloom, 0.84)}
    ${patch('M130 200 H350 V244 C290 262 200 262 130 246Z', p.gloom, 0.8, true)}
    ${nib([228, 440], [222, 458], [230, 478], 3.5, p.stemShade, 0.8)}${nib([284, 436], [292, 456], [286, 474], 3.5, p.stemShade, 0.8)}
    ${nib([326, 412], [338, 440], [326, 468], 5, '#fff', 0.7)}`, 6)

  const eyes = (shapes: string[], extra = '') => `<clipPath id="inStem"><path d="${STEM}"/></clipPath><g clip-path="url(#inStem)">${shapes.map((d) => `<path d="${d}" fill="${p.eye[1]}" stroke="${p.eye[1]}" stroke-width="12" stroke-linejoin="round" opacity=".65" filter="url(#glow)"/>`).join('')}</g>` + shapes.map((d) => `
    <path d="${d}" fill="url(#eye)" stroke="${p.eyeInk}" stroke-width="4" stroke-linejoin="round"/>`).join('') + extra

  return {
    textureScale: 0.5,
    origin: [242, 502],
    defs,
    parts: [
      {
        name: 'footL', box: [92, 428, 152, 98], pivot: [204, 466],
        svg: shaded(outline('172,440! 164,466 136,478 102,500! 138,501 152,494 148,516! 176,505 188,497 200,517! 218,500 230,470 234,440!'), 'url(#twig)', p.twigInk,
          `${patch('M90 480 C150 500 200 500 240 480 L240 530 L90 530Z', p.twigInk, 0.3)}`, 6),
      },
      {
        name: 'footR', box: [240, 428, 164, 98], pivot: [284, 466],
        svg: shaded(outline('250,440! 254,472 264,498 280,517! 294,500 306,496 326,515! 334,498 346,494 378,502! 352,478 324,464 314,440!'), 'url(#twig)', p.twigInk,
          `${patch('M240 484 C290 500 340 496 400 496 L400 530 L240 530Z', p.twigInk, 0.3)}`, 6),
      },
      {
        name: 'armL', box: [-8, 306, 208, 142], pivot: [176, 382],
        svg: shaded(outline('190,368! 150,383 124,388 106,374 94,350 76,330 50,318 16,328! 44,337 58,346 60,356! 36,351 4,368! 36,369 54,374 60,382! 46,390 34,412! 56,403 74,398 88,404 100,414 96,436! 118,418 146,412 190,398!'), 'url(#twig)', p.twigInk,
          `${patch('M0 356 C50 356 84 386 104 400 C130 402 170 394 200 386 L200 445 L20 445Z', p.twigInk, 0.32)}${nib([58, 326], [84, 338], [98, 372], 4, '#fff', 0.3)}`, 6),
      },
      {
        name: 'armR', box: [284, 352, 172, 148], pivot: [308, 382],
        svg: shaded(outline('294,368! 334,370 366,376 396,362! 390,386 402,410 420,428 434,462! 414,444 406,443! 410,466 400,490! 392,466 384,454! 374,464 356,468! 370,450 376,434 366,414 348,403 326,401 294,398!'), 'url(#twig)', p.twigInk,
          `${patch('M290 388 C340 386 366 394 382 420 C392 440 396 460 396 500 L340 500 L290 420Z', p.twigInk, 0.32)}${nib([384, 384], [394, 414], [416, 432], 4, '#fff', 0.3)}`, 6),
      },
      {
        name: 'body', box: [106, 194, 272, 308], pivot: [242, 488],
        svg: `${stem}${shaded(MANTLE, 'url(#mantle)', p.capInk, `
          ${patch('M110 340 L182 354 C172 380 178 400 190 430 L110 430Z', p.capShade, 0.45)}
          ${nib([238, 368], [228, 384], [226, 408], 4, p.capShade, 0.6)}${nib([282, 366], [286, 386], [276, 416], 4, p.capShade, 0.6)}${nib([316, 358], [328, 372], [346, 380], 3, p.glint, 0.7)}`, 6)}`,
      },
      {
        name: 'cap', parent: 'body', box: [8, -4, 466, 298], pivot: [240, 234],
        svg: `
          ${shaded(UNDER, 'url(#gills)', p.capInk, `
            ${GILLS.map((g) => nib(g.from, g.bend, g.to, 4, p.capInk, 0.5)).join('')}
            <ellipse cx="242" cy="226" rx="112" ry="32" fill="${p.gloom}" opacity=".85" filter="url(#glow)"/>
            ${patch('M20 236 C60 200 130 214 180 196 C240 186 330 200 382 200 L460 216 L470 160 L10 160Z', p.gloom, 0.6, true)}${look?.hood ?? ''}`, 6)}
          ${shaded(look?.dome ?? DOME, 'url(#cap)', p.capInk, look?.inside ?? spotted(p), 6)}${look?.growths ?? ''}`,
      },
      { name: 'face', parent: 'body', box: [120, 194, 246, 148], pivot: [242, 300], svg: look ? `<g clip-path="url(#brow)"><g mask="url(#top)">${stem}</g></g>` : `<g mask="url(#top)">${stem}</g>` },
      {
        name: 'eyes', parent: 'body', box: [140, 230, 192, 104], pivot: [234, 274],
        svg: eyes(
          EYES,
          `<ellipse cx="190" cy="275" rx="4.2" ry="13" fill="${p.eyeInk}" transform="rotate(-12 190 275)"/><ellipse cx="261" cy="281" rx="5" ry="12.5" fill="${p.eyeInk}" transform="rotate(10 261 281)"/>${look?.lids ?? ''}`,
        ),
      },
      {
        name: 'eyesHurt', parent: 'body', hidden: true, box: [140, 230, 192, 104], pivot: [234, 274],
        svg: eyes(['M174 252 C192 258 206 266 217 275 C206 284 193 291 177 296 C183 286 189 280 196 275 C189 268 182 262 174 252Z', 'M306 250 C284 256 258 265 241 276 C256 286 276 293 299 297 C291 287 281 281 271 276 C283 269 295 262 306 250Z']),
      },
      { name: 'mouth', parent: 'body', box: [186, 308, 116, 52], pivot: [230, 332], svg: `${nib([204, 341], [252, 351], [285, 321], 4, p.stemInk)}${nib([275, 319], [285, 320], [289, 328], 2.4, p.stemInk)}<path d="M252 341 L262 337 L259 350Z" fill="#fff" stroke="${p.stemInk}" stroke-width="2.5" stroke-linejoin="round"/>` },
      { name: 'mouthHurt', parent: 'body', hidden: true, box: [186, 308, 116, 52], pivot: [230, 332], svg: nib([206, 343], [236, 326], [268, 344], 3.4, p.stemInk) },
      ...(look?.extra ?? []),
    ],
  }
}

export const mushroomRedArt = mushroom({
  cap: ['#c4214c', '#ee3c40', '#ff7f4a'], capInk: '#6e1433', capShade: '#8c1548', glint: '#ffd0a8', spot: ['#fff8e6', '#ffdcc0'],
  gills: ['#a34a5c', '#ffd9b0'], stem: ['#e2bfa4', '#f8e4c8', '#fff5e0'], stemInk: '#6b3a3a', stemShade: '#b87f7c', gloom: '#521a48',
  twig: ['#7d4a44', '#b57a5c'], twigInk: '#4c2433', eye: ['#fff59a', '#ffbe28'], eyeInk: '#4a1238',
})
export const mushroomBlueArt = mushroom({
  cap: ['#2c49c4', '#2f86f2', '#5fd0ff'], capInk: '#1b2a72', capShade: '#26309a', glint: '#d4f6ff', spot: ['#f6fdff', '#c4e2ff'],
  gills: ['#5560b4', '#cfe4ff'], stem: ['#b9bfe6', '#dfe6fb', '#f8fbff'], stemInk: '#3c4482', stemShade: '#8189c8', gloom: '#28246c',
  twig: ['#565088', '#8d88be'], twigInk: '#2b2858', eye: ['#d6fff2', '#3df0d0'], eyeInk: '#1c1a58',
})
export const mushroomGoldArt = mushroom({
  cap: ['#e07a18', '#ffb422', '#ffe45c'], capInk: '#7a3a10', capShade: '#c0540f', glint: '#fffbd0', spot: ['#fffdf0', '#ffeeba'],
  gills: ['#b06a38', '#ffeab0'], stem: ['#e6c48c', '#fbeac0', '#fffae4'], stemInk: '#74451f', stemShade: '#c08a4c', gloom: '#5a2440',
  twig: ['#855026', '#c08a48'], twigInk: '#54300f', eye: ['#ffb0ba', '#ff2f5e'], eyeInk: '#4a1030',
})

// ---------------------------------------------------------------- the spore mushroom

const SPORE: Palette = {
  cap: ['#6a26bc', '#ab35dc', '#f673e2'], capInk: '#3f1268', capShade: '#58189c', glint: '#ffdcff', spot: ['#fff', '#fff'],
  gills: ['#74409c', '#f0cdf8'], stem: ['#d9b3dc', '#f5def2', '#fff5fc'], stemInk: '#5d3270', stemShade: '#a873b8', gloom: '#34125c',
  twig: ['#5f3a74', '#9a6aa6'], twigInk: '#351a4c', eye: ['#f0ff94', '#9cf02a'], eyeInk: '#2a0e4a',
}

/** A hat with a curled tip and a frilled rim. */
const FRILLED = outline('24,250 20,224 38,188 78,156 122,126 160,90 198,48 238,18 284,4 330,10 366,34 394,58 422,66 454,54! 442,82 416,98 386,98 366,92 376,118 412,150 448,184 468,216 462,238 442,240 424,216! 412,232 388,238 366,228 354,208! 338,224 314,228 290,220 278,204! 262,220 238,224 214,218 202,204! 186,220 160,230 138,226 126,212! 114,234 90,248 70,240 62,230! 54,254 34,264')

/** An open pore that glows from the inside. */
const pore = (x: number, y: number, rx: number, ry: number, turn: number) => `<g transform="rotate(${turn} ${x} ${y})">
  <ellipse cx="${x}" cy="${y}" rx="${rx * 1.15}" ry="${ry * 1.2}" fill="#fbd0ff" opacity=".6" filter="url(#glow)"/>
  <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#lip)" stroke="${SPORE.capInk}" stroke-width="${rx > 22 ? 4 : 3}"/>
  ${shaded(`M${x - rx * 0.7} ${y} a${rx * 0.7} ${ry * 0.62} 0 1 1 ${rx * 1.4} 0 a${rx * 0.7} ${ry * 0.62} 0 1 1 ${-rx * 1.4} 0Z`, '#4a9a34', SPORE.capInk, `<ellipse cx="${x - rx * 0.08}" cy="${y + ry * 0.24}" rx="${rx * 0.72}" ry="${ry * 0.62}" fill="url(#pore)"/>`, rx > 22 ? 3 : 2)}</g>`

/** A small puffball with its mouth open. It is about 30 units from the middle to the edge at size 1. */
const puffball = (x: number, y: number, size: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">
  ${shaded(outline('-10,-26 -16,-17 -30,-6 -36,10 -28,24 0,28 28,24 36,10 30,-6 16,-17 10,-26 0,-28'), 'url(#puff)', SPORE.capInk, `
    ${patch('M-40 -30 L-12 -30 C-26 0 -6 16 40 12 L40 40 L-40 40Z', SPORE.capShade, 0.3)}
    ${nib([-7, -18], [-18, 0], [-17, 18], 3, SPORE.capShade, 0.6)}${nib([5, -17], [10, 2], [6, 20], 3, SPORE.capShade, 0.6)}${nib([17, -12], [28, -4], [30, 8], 3.5, '#fff', 0.9)}`, 5 / size)}
  <ellipse cy="-27" rx="14" ry="7" fill="url(#pore)" stroke="${SPORE.capInk}" stroke-width="${4 / size}"/></g>`

const spore = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#spore)"/>`

export const mushroomPurpleArt = mushroom(SPORE, {
  dome: FRILLED,
  defs: [
    radial('lip', [[0, '#f9b4f4'], [0.7, '#ee9cf2'], [1, '#c062dc']]),
    radial('pore', [[0, '#ffffe0'], [0.45, '#e2ff66'], [1, '#8ae632']]),
    radial('puff', [[0, '#ffe2fb'], [0.5, '#f0b4f4'], [1, '#bb78e0']], 'cx="0.65" cy="0.3" r="0.8"'),
    // The violet edge keeps the spores visible on the green of the forest.
    radial('spore', [[0, '#ffffff'], [0.24, '#f6ffb0'], [0.38, '#d2ff5a'], [0.54, '#b04cf8', 0.5], [1, '#b04cf8', 0]]),
    '<clipPath id="brow"><path d="M100 236 L172 231 H312 L380 236 V350 H100Z"/></clipPath>',
    `<clipPath id="lid"><path d="${EYES.join(' ')}"/></clipPath>`,
  ].join(''),
  hood: `<path d="${STEM}" fill="#39175f" stroke="${SPORE.gloom}" stroke-width="6"/>`,
  lids: `<path d="M160 240 L172 263 Q198 263 219 288 L236 240Z M320 240 L306 264 Q274 262 242 289 L232 240Z" fill="#7a3cba" stroke="${SPORE.eyeInk}" stroke-width="4" clip-path="url(#lid)"/><path d="${EYES.join(' ')}" fill="none" stroke="${SPORE.eyeInk}" stroke-width="4" stroke-linejoin="round"/>`,
  inside: `
    ${patch('M0 190 C40 216 80 206 130 188 C190 168 240 172 290 172 C340 178 400 184 480 214 L480 280 L0 280Z', SPORE.capShade, 0.4)}
    ${patch('M0 270 C40 170 150 130 230 16 L100 0 L0 160Z', SPORE.capShade, 0.25, true)}
    ${patch('M470 70 C434 90 392 80 346 44 C364 66 350 88 382 112 L420 110Z', SPORE.capShade, 0.4)}
    ${[[62, 230, 88, 190], [126, 212, 148, 176], [202, 204, 210, 166], [278, 204, 272, 166], [354, 208, 336, 172], [424, 216, 396, 180]].map(([x, y, u, v]) => nib([x, y], [(x + u) / 2 + (x < 240 ? -5 : 5), (y + v) / 2], [u, v], 4, SPORE.capInk, 0.6)).join('')}
    ${pore(262, 84, 40, 31, -24)}${pore(190, 136, 21, 16, -30)}${pore(330, 138, 26, 21, 14)}${pore(80, 186, 18, 13, -36)}
    ${nib([298, 18], [340, 22], [372, 50], 6, SPORE.glint, 0.85)}${nib([398, 70], [424, 76], [442, 64], 3.5, SPORE.glint, 0.8)}`,
  growths: puffball(100, 126, 0.66, -40) + puffball(138, 100, 1, -30) + puffball(430, 162, 0.62, 38),
  extra: [{
    name: 'spores', parent: 'cap', box: [16, 0, 468, 150], pivot: [240, 90],
    svg: spore(104, 44, 23) + spore(62, 82, 17) + spore(150, 24, 16) + spore(462, 110, 18) + spore(52, 36, 12) + spore(456, 22, 13),
  }],
})
