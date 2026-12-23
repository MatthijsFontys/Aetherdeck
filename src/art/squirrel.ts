import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left. The tail is its ammunition belt:
// four acorns stick in the pale fur, far enough apart to count them.
// It faces left with its chest to us, so its left arm, the one that throws, is on the right.
// That arm bends at `fistL`: it has to be stretched to reach over the head.

const INK = { fur: '#5c1526', sock: '#38121f', cream: '#8a4a3c', cap: '#133a5c', wood: '#4a2418', nut: '#54260c' }
const SHADE = '#8f1a30'
const GLINT = '#ffd0a0'
const DUSK = '#d08a78'

const SKULL = outline('104,240 112,224 128,212 137,198 136,176 142,152 170,130 220,118 276,128 304,160 312,204 308,250 296,278 268,290 236,298 196,298 160,290 128,274 110,256')
const MUZZLE = outline('90,250! 116,232 140,222 168,226 184,242! 206,232 236,232 262,240! 290,250 290,302! 200,312 90,300')
const CAP = outline('140,162! 154,150 186,148 226,152 256,170 266,200 264,240 270,274 288,298 312,296 328,268 336,220 332,170 312,130 274,106 224,98 178,108 144,134')
const TORSO = outline('200,270 180,310 172,352 180,396 194,436 214,474 252,496 304,494 340,466 338,420 323,370 322,320 306,284 250,262')
const BELLY = outline('150,250! 310,250! 296,330 278,350! 264,360 268,384! 248,384 258,414! 240,424 250,456! 236,470 240,510! 150,510!')
const TAIL = outline('300,474 344,440 376,404! 372,372 362,350! 384,346 388,318! 380,282 364,258! 386,256 390,222! 378,186 364,164! 388,162 394,128! 390,100 398,74! 414,74 432,46! 466,16 520,4 574,14 614,48 630,98 620,144 588,176! 594,144 576,122 552,124 540,150 546,186 578,226! 566,232 588,272 612,302! 596,306 610,350 632,384! 612,388 612,430 622,470! 600,468 580,508 566,548! 550,538 500,568 474,592! 460,574 400,578 340,560 304,528')
const PLUME = outline('350,500! 392,470 420,430 438,376! 426,370 430,340 424,300! 414,294 418,264 414,222! 406,212 418,180 424,138! 414,120 440,84 486,60 532,58! 512,76 540,84! 508,100 500,140 514,176! 502,184 524,230 552,268! 536,272 556,312 576,350! 562,354 568,396 578,440! 566,444 560,480 542,522! 524,514 486,540 456,564! 440,548 380,552')

const acorn = (name: string, x: number, y: number, turn: number, hidden = false): Part => ({
  name, parent: 'tail', hidden, box: [x - 62, y - 62, 124, 124], pivot: [x, y],
  svg: `<g transform="translate(${x} ${y}) rotate(${turn})">
    ${shaded('M-31 -12 C-34 18 -18 36 0 50 C18 36 34 18 31 -12Z', 'url(#nut)', INK.nut, `
      ${patch('M-40 -16 L-12 -16 C-18 10 -8 34 10 52 L-40 52Z', '#b4500e', 0.5)}
      ${patch('M-40 -16 H40 V-2 C16 8 -16 8 -40 0Z', '#8a380c', 0.45)}
      ${nib([18, 4], [21, 16], [10, 32], 4.5, '#fffbd8', 0.95)}`, 6)}
    <path d="M-4 -40 Q-4 -50 -11 -55 L3 -58 Q9 -50 7 -40Z" fill="#8a5a34" stroke="${INK.nut}" stroke-width="5" stroke-linejoin="round"/>
    ${shaded('M-38 -10 C-40 -34 -20 -44 0 -44 C20 -44 40 -34 38 -10 C22 -1 -22 -1 -38 -10Z', 'url(#cup)', INK.nut, `
      ${[-26, -9, 9, 26].map((d) => `<path d="M${d - 16} -46 L${d + 16} 0 M${d + 16} -46 L${d - 16} 0" stroke="${INK.nut}" stroke-width="2.6" opacity=".5"/>`).join('')}
      ${nib([6, -37], [26, -34], [32, -18], 4, '#f0c890', 0.8)}`, 6)}
  </g>`,
})

/** Bracer around a wrist, in the blue of the cap. */
const bracer = (d: string, shade: string, straps: string) => shaded(d, 'url(#cap)', INK.cap, `
  ${patch(shade, '#123c78', 0.45)}<path d="${straps}" fill="none" stroke="${INK.wood}" stroke-width="13"/><path d="${straps}" fill="none" stroke="#c98a50" stroke-width="6"/>`)

const claws = (...tips: [number, number, number][]) => tips.map(([x, y, turn]) =>
  `<path transform="translate(${x} ${y}) rotate(${turn})" d="M-7 -6 Q8 -7 19 2 Q6 8 -7 6Z" fill="#fff0d0" stroke="${INK.sock}" stroke-width="4" stroke-linejoin="round"/>`).join('')

const FACE: [number, number, number, number] = [120, 140, 170, 90]
const eyeball = (d: string, inside: string) => shaded(d, 'url(#eye)', INK.sock, inside, 5)
const teeth = `<path d="M122 256 L139 261 L136 287 Q127 288 122 283Z M139 261 L156 265 L152 290 Q144 292 136 287Z" fill="#fffdf2" stroke="${INK.sock}" stroke-width="4" stroke-linejoin="round"/>`

export const squirrelArt: RigArt = {
  textureScale: 0.5,
  origin: [250, 604],
  defs: [
    softFilter(9),
    light('fur', [130, 300, 330, 110], [[0, '#c02c26'], [0.5, '#e44a2a'], [1, '#ff8246']]),
    light('torso', [180, 490, 340, 280], [[0, '#b82a28'], [0.6, '#df4729'], [1, '#f86f3c']]),
    light('tail', [340, 580, 600, 40], [[0, '#ae2329'], [0.5, '#e0452a'], [1, '#ff8a48']]),
    light('cream', [170, 480, 300, 260], [[0, '#f3c9a4'], [1, '#fff1d6']]),
    light('plume', [380, 560, 560, 60], [[0, '#f0bf98'], [0.5, '#ffe4c0'], [1, '#fff6e2']]),
    light('sock', [0, 0, 0, 1], [[0, '#8a3230'], [1, '#54202c']]).replace('gradientUnits="userSpaceOnUse" ', ''),
    light('cap', [0, 1, 1, 0], [[0, '#1f5fa8'], [0.5, '#2590cc'], [1, '#5fd0ea']]).replace('gradientUnits="userSpaceOnUse" ', ''),
    light('leather', [190, 440, 310, 300], [[0, '#7c4430'], [1, '#c07c4a']]),
    light('wood', [0, 0, 1, 0], [[0, '#8a5230'], [1, '#d99c5c']]).replace('gradientUnits="userSpaceOnUse" ', ''),
    light('nut', [-30, 0, 30, 0], [[0, '#e07a14'], [0.6, '#ffb42a'], [1, '#ffd65a']]),
    light('cup', [-30, 0, 34, -40], [[0, '#6c3c22'], [1, '#a96c3c']]),
    // The thigh grows out of the hip, so its outline is left out there.
    radial('thighInk', [[0, INK.fur, 0], [0.45, INK.fur, 0], [1, INK.fur]], 'gradientUnits="userSpaceOnUse" cx="300" cy="424" r="52"'),
    radial('eye', [[0, '#fbfff0'], [0.5, '#d2ffa0'], [1, '#5fd64a']], 'cx="0.45" cy="0.6" r="0.6"'),
  ].join(''),
  parts: [
    {
      name: 'tail', box: [280, -10, 370, 620], pivot: [326, 502],
      svg: shaded(TAIL, 'url(#tail)', INK.fur, `
        ${patch('M280 420 L372 400 C356 300 350 180 392 60 L414 60 C398 160 410 260 430 330 C430 440 420 520 560 560 L560 610 L280 610Z', SHADE, 0.4)}
        ${shaded(PLUME, 'url(#plume)', 'none', patch('M340 500 C400 480 440 430 436 380 C420 330 400 200 400 130 L446 70 C430 200 440 300 470 360 C476 430 440 500 400 580 L340 580Z', DUSK, 0.4))}
        ${nib([560, 26], [606, 50], [616, 104], 6, GLINT, 0.9)}${nib([594, 320], [610, 360], [606, 400], 5, GLINT, 0.8)}${nib([456, 34], [430, 60], [412, 100], 4, SHADE, 0.6)}
        ${nib([600, 420], [596, 460], [574, 496], 5, GLINT, 0.6)}`, 6),
    },
    acorn('acorn1', 446, 502, 58), acorn('acorn2', 512, 410, 16), acorn('acorn3', 496, 298, -14, true), acorn('acorn4', 466, 188, -4, true),
    {
      name: 'armR', box: [-14, 260, 260, 190], pivot: [206, 330],
      svg: `
        ${shaded(outline('214,304 176,316 130,344 92,356! 98,392! 140,388 186,376 222,360 234,330'), 'url(#torso)', INK.fur, `${patch('M90 376 C140 372 180 352 240 330 L240 400 L90 400Z', SHADE, 0.5)}`, 6)}
        ${shaded(outline('10,282 24,278 32,290 38,316 52,328 68,318 74,290 82,280 96,284 94,304 84,334 68,350 68,380 76,424 62,434 48,426 44,380 40,350 22,334 12,306'), 'url(#wood)', INK.wood, `${patch('M0 270 L22 276 C24 320 44 330 54 352 L58 440 L0 440Z', '#5a2a1c', 0.4)}<path d="M4 298 L36 292 M74 292 L102 298" stroke="#fff0c8" stroke-width="8"/>`, 6)}
        <path d="M8 298 C-6 330 -2 366 4 396 M86 296 C60 344 20 350 18 396" fill="none" stroke="${INK.wood}" stroke-width="9"/><path d="M8 298 C-6 330 -2 366 4 396 M86 296 C60 344 20 350 18 396" fill="none" stroke="#f0b070" stroke-width="3.5"/>
        ${shaded(outline('-4,392! 10,398 26,390! 28,410 22,424! 10,428 -2,424! -8,410'), 'url(#cap)', INK.cap, '', 5)}
        ${shaded(outline('94,354 70,350 42,352 34,362 42,370! 34,376 40,386! 36,394 46,402 74,404 98,394'), 'url(#sock)', INK.sock, `${nib([46, 371], [58, 368], [72, 372], 3, INK.sock, 0.9)}${nib([44, 387], [58, 384], [72, 388], 3, INK.sock, 0.9)}${nib([50, 356], [66, 354], [80, 356], 2.5, GLINT, 0.6)}`)}
        ${bracer(outline('88,350! 112,340 138,332! 150,384! 122,396 96,402!'), 'M80 380 C110 376 130 366 160 356 L160 410 L80 410Z', 'M108 330 L118 408')}`,
    },
    {
      name: 'legL', box: [16, 410, 260, 204], pivot: [226, 458],
      svg: `
        ${claws([46, 598, 178])}
        ${shaded(outline('200,420! 160,446 130,480 128,506 141,532! 158,552! 174,552! 186,536 190,528 230,508 264,482 262,430!'), 'url(#torso)', INK.fur, patch('M120 410 H280 V480 C240 470 200 490 190 560 L120 560Z', SHADE, 0.5), 6)}
        ${shaded(outline('138,524! 152,542 162,528! 176,546 200,524! 188,552 188,570 200,592 188,604 140,605 110,602! 94,607 70,606! 54,607 40,601 44,589 64,583 100,577 140,572 154,558'), 'url(#sock)', INK.sock, `${nib([82, 585], [68, 593], [70, 606], 3.5, INK.sock)}${nib([122, 580], [106, 590], [110, 602], 3.5, INK.sock)}${nib([104, 579], [136, 575], [156, 562], 3, GLINT, 0.5)}`, 6)}`,
    },
    {
      name: 'body', box: [156, 252, 206, 256], pivot: [272, 480],
      svg: shaded(TORSO, 'url(#torso)', INK.fur, `
        ${patch(BELLY, '#fff', 1).replace('#fff', 'url(#cream)')}
        ${patch('M160 250 H340 V312 C290 336 230 330 160 318Z', SHADE, 0.35)}
        ${patch('M160 300 L190 300 C186 380 206 450 260 510 L160 510Z', DUSK, 0.5)}
        <path d="M316 292 Q276 380 184 420" fill="none" stroke="${INK.wood}" stroke-width="32"/><path d="M316 292 Q276 380 184 420" fill="none" stroke="url(#leather)" stroke-width="22"/><path d="M309 288 Q270 372 180 412" fill="none" stroke="#f0ba80" stroke-width="3.5"/>
        ${nib([314, 344], [326, 390], [326, 426], 5, GLINT, 0.7)}`, 6),
    },
    {
      name: 'legR', box: [166, 412, 220, 204], pivot: [308, 462],
      svg: `
        ${claws([196, 599, 178])}
        ${shaded(outline('252,450 290,430 330,438 358,468 368,506 350,544! 318,550! 280,540 242,516 232,482'), 'url(#torso)', 'url(#thighInk)', `${patch('M220 440 L254 440 C250 492 296 520 380 516 L380 560 L220 560Z', SHADE, 0.45)}${nib([330, 442], [360, 470], [358, 506], 6, GLINT, 0.8)}`, 6)}
        ${shaded(outline('300,532! 316,548 326,532! 340,548 360,524! 352,550 350,570 362,592 350,605 300,606 262,603! 246,608 222,607! 206,608 190,602 194,590 214,584 252,578 296,574 314,562'), 'url(#sock)', INK.sock, `${nib([232, 586], [218, 594], [222, 607], 3.5, INK.sock)}${nib([274, 582], [258, 592], [262, 603], 3.5, INK.sock)}${nib([256, 580], [294, 576], [316, 564], 3, GLINT, 0.6)}`, 6)}`,
    },
    {
      name: 'head', parent: 'body', box: [84, 100, 250, 214], pivot: [256, 280],
      svg: `
        ${shaded(SKULL, 'url(#fur)', INK.fur, `
          ${patch(MUZZLE, '#fff', 1).replace('#fff', 'url(#cream)')}
          ${patch('M90 268 C140 288 210 286 280 258 L330 258 L330 320 L90 320Z', DUSK, 0.45)}
          ${nib([122, 220], [146, 210], [164, 214], 4, GLINT, 0.7)}`, 6)}
        ${shaded(outline('96,230 104,220 120,219 129,227 123,240 111,245 100,240'), '#5c2038', INK.sock, nib([107, 226], [115, 222], [122, 228], 3, '#ffc0c8', 0.9), 5)}`,
    },
    {
      name: 'earL', parent: 'head', box: [160, -10, 110, 160], pivot: [204, 124],
      svg: ear('174,130 176,100 188,70 210,40! 224,72 230,102 226,130', '190,130 194,100 208,70 214,100 214,130', '190,76! 194,52 208,28 225,0! 223,30 240,27! 231,48 226,78! 216,64 211,80! 202,66'),
    },
    {
      name: 'cap', parent: 'head', box: [112, 84, 240, 260], pivot: [240, 200],
      svg: `
        <path d="M296 290 Q300 312 284 334" fill="none" stroke="${INK.wood}" stroke-width="15" stroke-linecap="round"/><path d="M296 290 Q300 312 284 334" fill="none" stroke="#c98a50" stroke-width="7" stroke-linecap="round"/>
        ${shaded(CAP, 'url(#cap)', INK.cap, `
          ${patch('M120 180 C170 140 240 140 262 190 L262 310 L350 310 L350 260 C316 256 300 180 256 146 C220 124 170 124 120 150Z', '#123c78', 0.4)}
          ${nib([200, 104], [226, 118], [256, 160], 3, INK.cap, 0.7)}${nib([262, 112], [306, 132], [322, 180], 6, '#e0fbff', 0.8)}`, 6)}
        <path d="M140 164 Q182 140 228 154 Q262 168 264 210 Q260 260 280 292" fill="none" stroke="${INK.cream}" stroke-width="24" stroke-linecap="round"/><path d="M140 164 Q182 140 228 154 Q262 168 264 210 Q260 260 280 292" fill="none" stroke="#ffeed0" stroke-width="14" stroke-linecap="round"/>`,
    },
    {
      name: 'earR', parent: 'head', box: [230, 0, 134, 170], pivot: [288, 136],
      svg: `${ear('254,138 260,104 278,74 310,46! 322,78 326,110 318,144', '274,140 280,106 304,76 310,106 304,140', '277,80! 286,54 304,32 329,5! 326,35 345,31! 333,54 323,84! 312,70 304,86! 294,72')}
        <path d="M258 134 Q284 152 318 144" fill="none" stroke="${INK.cream}" stroke-width="22" stroke-linecap="round"/><path d="M258 134 Q284 152 318 144" fill="none" stroke="#ffeed0" stroke-width="12" stroke-linecap="round"/>`,
    },
    {
      name: 'eyes', parent: 'head', box: FACE, pivot: [200, 198],
      svg: `
        ${eyeball('M198 200 C212 192 232 188 252 188 C253 204 244 218 226 219 C211 219 203 211 198 200Z', `<ellipse cx="221" cy="203" rx="7" ry="10" fill="${INK.sock}"/><circle cx="225" cy="198" r="3.5" fill="#fff"/>`)}
        ${eyeball('M148 189 C158 189 169 194 176 202 C174 212 165 218 156 215 C149 211 147 201 148 189Z', `<ellipse cx="160" cy="204" rx="5" ry="9" fill="${INK.sock}"/><circle cx="163" cy="200" r="2.8" fill="#fff"/>`)}`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: FACE, pivot: [200, 198],
      svg: `<g fill="none" stroke="${INK.sock}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M248 184 L206 202 L246 216"/><path d="M147 190 L174 203 L150 216"/></g>`,
    },
    { name: 'brows', parent: 'head', box: FACE, pivot: [200, 180], svg: `${nib([188, 194], [214, 172], [258, 176], 7, INK.sock)}${nib([144, 174], [164, 176], [182, 196], 6, INK.sock)}` },
    { name: 'mouth', parent: 'head', box: [100, 226, 150, 76], pivot: [160, 256], svg: `${teeth}${nib([112, 248], [170, 286], [222, 244], 5, INK.sock)}${nib([212, 238], [224, 240], [230, 252], 3, INK.sock)}` },
    { name: 'mouthHurt', parent: 'head', hidden: true, box: [100, 226, 150, 76], pivot: [160, 256], svg: `<path d="M114 250 Q156 242 198 254 Q216 262 220 276 Q188 270 154 281 Q124 276 114 250Z" fill="#7c2038" stroke="${INK.sock}" stroke-width="5" stroke-linejoin="round"/><path d="M121 249 L139 247 L138 275 Q129 277 123 270Z M139 247 L157 247 L154 276 Q146 279 138 275Z" fill="#fffdf2" stroke="${INK.sock}" stroke-width="4" stroke-linejoin="round"/>` },
    {
      name: 'armL', parent: 'body', box: [252, 280, 176, 100], pivot: [294, 334],
      svg: shaded(outline('270,316 296,302 326,316 352,323 362,306 380,299 398,304 409,322 404,346 382,362 344,366 304,364 276,352 266,334'), 'url(#torso)', INK.fur, `${patch('M250 338 C300 346 350 350 380 324 L420 330 L420 400 L250 400Z', SHADE, 0.45)}${nib([399, 326], [396, 342], [378, 353], 5, GLINT, 0.7)}`, 6),
    },
    {
      name: 'fistL', parent: 'armL', box: [328, 190, 104, 146], pivot: [381, 330],
      svg: `
        ${shaded(outline('360,284! 350,264 341,246 343,224 355,215! 365,206 377,211! 389,204 400,212! 412,210 420,226 418,248 410,264 404,284!'), 'url(#sock)', INK.sock, `
          ${nib([355, 214], [354, 226], [358, 240], 3, INK.sock)}${nib([377, 210], [376, 224], [378, 240], 3, INK.sock)}${nib([400, 211], [398, 226], [398, 240], 3, INK.sock)}${nib([384, 212], [392, 209], [396, 218], 3, GLINT, 0.7)}${nib([406, 216], [414, 218], [414, 230], 3, GLINT, 0.7)}`)}
        ${shaded(outline('343,240 356,234 378,240 396,238 404,248 394,258 370,260 350,256'), '#7a2c30', INK.sock, nib([358, 240], [376, 246], [394, 243], 2.5, GLINT, 0.6), 4)}
        ${bracer(outline('360,270! 384,266 408,274! 414,324! 384,322 354,322!'), 'M350 260 L374 260 C372 290 372 310 380 330 L350 330Z', 'M350 296 Q384 288 420 300')}`,
    },
  ],
}

function ear(shape: string, inner: string, tuft: string): string {
  return `${shaded(outline(shape), 'url(#fur)', INK.fur, patch(outline(inner), '#8a2a34', 0.75), 6)}
    ${shaded(outline(tuft), 'url(#sock)', INK.sock, '', 5)}`
}
