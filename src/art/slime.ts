import { blur, flat, glow, sparkle, type Point } from './jellyfish'
import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// Two drops that have not let go of each other yet: a tall one in front with the face, and a smaller one
// behind it. Light comes from the upper right, shines through the jelly and gathers at the lower left.
const INK = { jelly: '#0d5a5c', eye: '#073f49', sprout: '#2c5a22', petal: '#4f8f86' }

const BODY = outline('58,472 32,440 34,388 54,322 84,262 114,212 128,172 118,144 94,138 60,156! 68,112 104,76 164,56 232,66 288,106 328,166 356,226 390,266 422,262 440,240 434,220 408,212! 436,184 488,176 546,196 600,250 634,322 650,392 654,440 634,468 586,478 540,470 492,483 444,478 400,458 356,480 300,488 246,476 188,488 118,484')
const PUDDLE = outline('8,484 40,464 110,452 340,448 580,450 652,456 690,470 672,484 618,485 590,500 540,508 492,500 440,495 392,505 330,515 262,509 214,497 160,499 120,513 62,511 34,498')

const defs = [
  softFilter(10),
  blur('blend', 2.5, 20),
  blur('dusk', 20, 60),
  blur('pool', 13, 250),
  light('jelly', [90, 470, 470, 110], [[0, '#1fae94'], [0.4, '#3fca6e'], [0.75, '#78da50'], [1, '#c8f060']]),
  gradient('puddle', [[0, '#7fe07a'], [1, '#2fb58c']]),
  gradient('leaf', [[0, '#f0f98a'], [0.5, '#a5dc3e'], [1, '#4fae3a']]),
  gradient('sunk', [[0, '#d8f77a'], [1, '#56c46a']], 'd'),
  flat('stem', 40, 128, [[0, '#8fcb3a'], [0.4, '#6fbf4a'], [1, '#6fbf4a', 0]]),
  flat('stemInk', 40, 100, [[0, INK.sprout], [0.35, INK.sprout], [1, INK.sprout, 0]]),
  light('rim', [120, 450, 480, 150], [[0, '#8df0b4'], [0.45, '#d6ffa8'], [1, '#fdffe2']]),
  radial('core', [[0, '#ffffff'], [0.34, '#fffcd2'], [0.6, '#ffec7a'], [0.82, '#ffcf48'], [0.94, '#ffb63a', 0.9], [1, '#ffc24a', 0]]),
  radial('halo', [[0, '#fff29a', 0.95], [0.45, '#ffe25a', 0.55], [0.75, '#f4f060', 0.16], [1, '#f4f060', 0]]),
  radial('bubble', [[0, '#eaffd0', 0.1], [0.65, '#eaffd0', 0.25], [1, '#ffffff', 0.85]]),
  radial('eye', [[0, '#ffffff'], [0.45, '#f8ffc0'], [1, '#b4f277']], 'cx="0.45" cy="0.6" r="0.6"'),
].join('')

const bubble = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bubble)" stroke="#f4ffdc" stroke-width="2.5" opacity=".85"/><ellipse cx="${x + r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.18}" fill="#fff" transform="rotate(35 ${x + r * 0.35} ${y - r * 0.4})"/>`

/** Glowing seed with a spark in it. */
const core = (x: number, y: number, r: number) => `
  ${glow(x, y, r * 2.1, 'halo')}
  <circle cx="${x}" cy="${y}" r="${r}" fill="url(#core)"/>
  ${sparkle(x + r * 0.08, y - r * 0.06, r * 0.7, '#fff')}`

/** Seen at an angle, so it is flatter than it is wide. */
const daisy = (x: number, y: number, r: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(1 .78)">
  ${Array.from({ length: 9 }, (_, i) => `<path transform="rotate(${i * 40})" d="M0 0 C${-r * 0.32} ${-r * 0.4} ${-r * 0.28} ${-r} 0 ${-r} C${r * 0.28} ${-r} ${r * 0.32} ${-r * 0.4} 0 0Z" fill="${i > 3 && i < 7 ? '#d6f2dc' : '#fbfff0'}" stroke="${INK.petal}" stroke-width="3"/>`).join('')}
  <circle r="${r * 0.32}" fill="#ffd84a" stroke="#b88a2a" stroke-width="3"/></g>`

/** The glow stays inside the jelly. The upper lid drops a shadow, which makes the look sly. */
const eyes = (shapes: string[], lid: number, extra = '') => `<clipPath id="jellyOnly"><path d="${BODY}"/></clipPath><g clip-path="url(#jellyOnly)">
  ${shapes.map((d) => `<path d="${d}" fill="#c8ff9a" stroke="#c8ff9a" stroke-width="12" stroke-linejoin="round" opacity=".5" filter="url(#soft)"/>`).join('')}</g>
  ${shapes.map((d) => shaded(d, '#58b48c', INK.eye, `<path d="${d}" fill="url(#eye)" transform="translate(0 ${lid})"/>`, 5.5)).join('')}${extra}`

const slit = (x: number, y: number, rx: number, ry: number, turn: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK.eye}" transform="rotate(${turn} ${x} ${y})"/>`

const GROUND: Point = [340, 480]
const FACE: Point = [206, 292]

export const slimeArt: RigArt = {
  textureScale: 0.55,
  origin: [340, 490],
  defs,
  parts: [
    // The pale light around the jelly lifts it off the green meadow.
    { name: 'aura', box: [-40, -10, 766, 590], pivot: GROUND, svg: `<path d="${BODY}" fill="#fbffd8" stroke="#fbffd8" stroke-width="20" opacity=".8" filter="url(#dusk)"/>` },
    {
      name: 'puddle', box: [-30, 436, 734, 86], pivot: GROUND,
      svg: `<g opacity=".92">${shaded(PUDDLE, 'url(#puddle)', INK.jelly, `
        ${patch('M0 486 C120 498 420 496 700 484 V520 H0Z', '#17907f', 0.5)}
        ${nib([26, 478], [44, 468], [78, 464], 4, '#fff', 0.8)}${nib([600, 466], [650, 466], [678, 476], 4, '#fff', 0.85)}`, 5)}<ellipse cx="-8" cy="500" rx="13" ry="5.5" fill="#3cc08c" stroke="${INK.jelly}" stroke-width="4"/></g>`,
    },
    {
      name: 'body', box: [22, 48, 642, 446], pivot: GROUND,
      svg: shaded(BODY, 'url(#jelly)', INK.jelly, `
        <path d="M96 400 C96 330 150 250 190 200 C240 150 300 200 316 260 C340 320 330 420 280 440 C220 456 110 450 96 400Z" fill="#0f7f80" opacity=".75" filter="url(#dusk)"/>
        <path d="M440 400 C430 330 470 280 520 280 C580 284 610 350 600 400 C590 440 460 440 440 400Z" fill="#168f80" opacity=".6" filter="url(#dusk)"/>
        ${patch('M40 160 L128 160 C130 210 76 290 78 350 C84 420 200 440 398 420 V500 H0 V160Z', '#0f8f86', 0.6, true)}
        ${patch('M250 480 C330 470 384 446 398 410 C450 446 570 448 660 380 V500 H250Z', '#0f8f86', 0.5)}
        ${patch('M396 262 C376 320 376 400 400 462 C420 400 422 320 396 262Z', '#0c7a78', 0.55, true)}
        <ellipse cx="172" cy="464" rx="100" ry="13" fill="#d4ff7a" opacity=".85" filter="url(#pool)"/>
        <ellipse cx="528" cy="460" rx="80" ry="10" fill="#d4ff7a" opacity=".75" filter="url(#pool)"/>
        <path d="${BODY}" fill="none" stroke="url(#rim)" stroke-width="44" opacity=".5" filter="url(#soft)"/>
        <path d="${BODY}" fill="none" stroke="url(#rim)" stroke-width="19" opacity=".9" filter="url(#blend)"/>
        ${nib([392, 268], [378, 330], [390, 390], 6, INK.jelly, 0.55)}`, 5.5),
    },
    {
      name: 'inside', parent: 'body', box: [236, 160, 400, 300], pivot: [470, 370],
      svg: `<path d="M250 176 C322 250 400 304 512 332 C396 314 312 266 250 176Z" fill="#ffef9a" stroke="#ffef9a" stroke-width="5" stroke-linejoin="round" opacity=".6" filter="url(#blend)"/><g opacity=".92">${daisy(572, 384, 40, 18)}
        <g transform="translate(-12 -2)">${shaded(outline('290,434! 298,398 334,376 382,364! 376,398 346,428 290,434!'), 'url(#sunk)', '#2f8a5a', `${patch('M290 434 C320 416 350 396 382 364 L390 450 L286 450Z', '#2ba070', 0.5)}`, 4)}${nib([292, 433], [338, 414], [378, 368], 2.5, '#2f8a5a', 0.8)}</g>
        ${bubble(446, 372, 14)}${bubble(464, 412, 9)}${bubble(342, 322, 14)}${bubble(326, 350, 7)}</g>`,
    },
    { name: 'coreSmall', parent: 'body', box: [430, 260, 150, 150], pivot: [504, 334], svg: core(504, 334, 29) },
    { name: 'core', parent: 'body', box: [140, 78, 200, 200], pivot: [240, 178], svg: core(240, 178, 40) },
    {
      name: 'shine', parent: 'body', box: [120, 70, 520, 300], pivot: [340, 200],
      svg: `${patch('M256 104 C288 124 312 162 328 212 C330 222 324 224 319 215 C300 176 280 150 250 126 C238 114 244 98 256 104Z', '#fff', 0.92)}<ellipse cx="226" cy="92" rx="15" ry="8" fill="#fff" opacity=".92" transform="rotate(14 226 92)"/>
        ${patch('M552 224 C584 248 604 288 613 336 C614 345 608 346 604 338 C590 300 572 272 546 247 C536 236 542 218 552 224Z', '#fff', 0.92)}<ellipse cx="520" cy="207" rx="12" ry="6.5" fill="#fff" opacity=".92" transform="rotate(14 520 207)"/>`,
    },
    {
      name: 'eyes', parent: 'body', box: [60, 214, 264, 146], pivot: FACE,
      svg: eyes(
        ['M112 264 C136 268 158 284 174 306 C162 320 136 320 123 305 C115 294 111 280 112 264Z', 'M304 248 C270 254 234 276 208 306 C224 324 264 324 284 304 C297 290 304 270 304 248Z'],
        9,
        slit(137, 297, 5, 13, -10) + slit(242, 298, 6, 15, 10),
      ),
    },
    {
      name: 'eyesHurt', parent: 'body', hidden: true, box: [60, 214, 264, 146], pivot: FACE,
      svg: eyes(['M112 266 C136 272 156 282 174 296 C158 308 138 316 116 322 C124 310 132 303 144 295 C134 286 122 278 112 266Z', 'M302 252 C268 262 236 278 208 296 C234 312 264 320 298 325 C286 312 270 303 252 295 C268 284 284 270 302 252Z'], 0),
    },
    {
      name: 'mouth', parent: 'body', box: [96, 320, 210, 100], pivot: [196, 366],
      svg: `${shaded('M130 358 C170 374 236 368 286 334 C268 380 184 402 130 358Z', '#07424c', INK.eye, patch('M140 386 C180 374 230 374 270 376 V420 H140Z', '#1f9a86', 0.7), 5)}
        <path d="M157 368 L174 370 L168 388Z M225 367 L248 358 L245 390Z" fill="#fbffe8" stroke="${INK.eye}" stroke-width="3.5" stroke-linejoin="round"/>${nib([277, 329], [290, 328], [296, 341], 3, INK.eye)}`,
    },
    { name: 'mouthHurt', parent: 'body', hidden: true, box: [96, 320, 210, 100], pivot: [196, 366], svg: `${shaded('M158 372 C176 350 236 346 262 364 C262 388 238 398 212 396 C184 396 162 388 158 372Z', '#07424c', INK.eye, patch('M160 400 C180 378 240 376 264 390 V410 H160Z', '#1f9a86', 0.7), 5)}
        <path d="M178 362 L194 358 L189 375Z M222 356 L242 359 L236 379Z" fill="#fbffe8" stroke="${INK.eye}" stroke-width="3" stroke-linejoin="round"/>` },
    {
      name: 'top', parent: 'body', box: [106, -58, 220, 200], pivot: [190, 72],
      svg: `<path d="M184 128 C182 90 188 56 195 26 L205 28 C200 60 196 96 194 128Z" fill="url(#stem)" stroke="url(#stemInk)" stroke-width="5" stroke-linejoin="round"/>
        <g transform="translate(0 -12)">${shaded(outline('200,44! 178,18 150,8 118,16! 128,40 158,56 200,44!'), 'url(#leaf)', INK.sprout, `${patch('M118 16 C150 24 176 34 200 44 L160 66 L110 40Z', '#3f9a3a', 0.45)}`, 5)}
        ${shaded(outline('200,44! 206,8 236,-22 290,-34! 300,6 262,40 200,44!'), 'url(#leaf)', INK.sprout, `${patch('M200 44 C230 20 262 -8 290 -34 L320 20 L240 60Z', '#3f9a3a', 0.45)}${nib([222, 6], [240, -14], [266, -22], 3.5, '#fff', 0.75)}`, 5)}
        ${nib([200, 44], [240, 16], [282, -26], 2.5, INK.sprout, 0.6)}${nib([200, 44], [164, 28], [126, 20], 2.5, INK.sprout, 0.6)}</g>`,
    },
  ],
}
