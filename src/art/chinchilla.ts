import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left.
// The skull is a part of its own, so the ears can move behind it.
const INK = { eye: '#1d1f45', fur: '#353a68', skin: '#573564', ochre: '#7a4312', teal: '#12505c', steel: '#35506a', dust: '#c08f45' }
const SHADE = { fur: '#6470a6', deep: '#454c80', ochre: '#b0601c', teal: '#14707a', cream: '#b9b3d2' }

type Point = [number, number]
const n = (v: number) => v.toFixed(1)
const oval = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
const nibs = (width: number, color: string, opacity: number, ...lines: [Point, Point, Point][]) => lines.map(([a, b, c]) => nib(a, b, c, width, color, opacity)).join('')
const line = (d: string, color: string, width: number, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`

const defs = [
  softFilter(9),
  '<filter id="mist" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="20"/></filter>',
  light('fur', [180, 600, 440, 340], [[0, '#8592c3'], [0.55, '#aab7dc'], [1, '#d3ddf4']]),
  light('skull', [140, 340, 390, 120], [[0, '#8f9ccb'], [0.5, '#afbce0'], [1, '#d8e2f6']]),
  light('farFur', [140, 620, 280, 480], [[0, '#7682b4'], [1, '#98a4ce']]),
  light('tail', [420, 560, 710, 280], [[0, '#8592c3'], [0.45, '#6470a8'], [0.8, '#8390c2'], [1, '#c3cdea']]),
  light('cream', [180, 600, 380, 260], [[0, '#e3deec'], [0.5, '#fbf8f4'], [1, '#ffffff']]),
  light('earIn', [0, 170, 0, 20], [[0, '#6d5583'], [0.55, '#ab8cb2'], [1, '#dcc2d2']]),
  light('paw', [0, 480, 0, 400], [[0, '#96709a'], [1, '#dbb3c4']]),
  light('ochre', [210, 520, 460, 340], [[0, '#cf7a22'], [0.5, '#eda535'], [1, '#ffd066']]),
  light('teal', [230, 400, 580, 310], [[0, '#1c8f98'], [0.5, '#2fbcb8'], [1, '#6fe3d2']]),
  light('steel', [20, 380, 110, 340], [[0, '#8fb0cc'], [0.5, '#d3e4f2'], [1, '#ffffff']]),
  gradient('gold', [[0, '#ffe79a'], [1, '#d8952f']]),
  light('iris', [0, 200, 0, 248], [[0, '#0c6f86'], [0.5, '#25c2c0'], [1, '#c4fff0']]),
  light('foot', [0, 645, 0, 580], [[0, '#8c98c6'], [1, '#dbe4f7']]),
  radial('veil', [[0, '#fffaf0', 0.8], [0.65, '#fff6e2', 0.5], [1, '#fff2d0', 0]]),
  radial('mistFill', [[0, '#fff8dc', 0.95], [0.6, '#ffe9ae', 0.6], [1, '#ffe2a0', 0]]),
].join('')

// ---------------------------------------------------------------- shapes

const TAIL = outline('408,516! 460,516 500,494 528,456 546,410 552,366 542,326! 558,340 574,340! 588,302 618,268 660,244 702,212! 700,234 708,246! 726,238 750,238! 734,262 726,290 722,324! 734,318 750,304! 750,346 738,386 716,418! 730,412 746,396! 736,440 710,478 678,508! 694,504 710,492! 688,530 646,564 592,582 530,590 470,592 408,582!')
const BODY = outline('272,330! 236,380 204,430 188,472! 176,490 158,498! 172,506 182,506! 174,526 158,542! 174,548 184,546! 186,566 176,580! 194,582 206,580! 226,596 262,604 312,606 380,600 430,580 456,530 450,460 420,390 384,330!')
const BELLY = outline('250,400! 214,446 194,500 200,550 236,590 300,608! 330,596 346,574! 334,562 352,542! 340,528 350,506! 330,480 330,400!')
const HAUNCH = outline('326,532 330,484 366,452 418,446 466,470 490,518 490,564! 474,568 478,594! 456,590 446,610! 424,598 406,614! 390,596 366,600! 338,576')
const PONCHO = outline('264,326! 236,364 214,402 196,440! 232,458 268,484 296,518! 330,488 376,466 426,456 478,456! 472,422 450,384 414,350 396,322!')
const HEM = 'M190 414 C232 430 268 456 295 490 C332 458 396 436 486 434'
const SKULL = outline('272,138! 284,118 304,106! 308,120 328,110! 332,126 370,142 398,174 412,208! 426,212 442,212! 430,236 450,262! 432,266 442,302! 418,298 424,336! 398,326 388,360! 362,344 338,364! 320,350 300,358! 270,350 236,350 208,349 176,341 155,328 145,312 137,299 133,284 131,264 136,246 145,230 148,208 162,180 196,156 236,142')
const EAR_L = outline('284,176! 230,174 178,148 146,106 138,58 160,20 200,4 242,14 270,48 286,96 292,144!')
const EAR_IN_L = outline('280,170! 230,162 188,136 160,100 153,60 171,30 202,17 234,27 257,56 272,104 280,140!')
const EAR_R = outline('340,180! 328,130 334,76 360,28 404,3 452,5 484,32! 474,46 496,58! 506,102 486,148 446,182 398,206!')
const EAR_IN_R = outline('354,184! 344,130 349,84 372,42 408,18 446,20 468,42 482,68 488,104 470,140 436,168 400,192!')

/** Little claws: where each starts, and how far away its tip is. */
const claws = (tips: [number, number, number, number][]) => tips.map(([x, y, dx, dy]) => {
  const len = Math.hypot(dx, dy)
  const [ux, uy] = [(-dy / len) * 6, (dx / len) * 6]
  return `<path d="M${n(x - ux)} ${n(y - uy)} Q${n(x + dx * 0.7 - ux)} ${n(y + dy * 0.7 - uy)} ${x + dx} ${y + dy} Q${n(x + dx * 0.4 + ux)} ${n(y + dy * 0.4 + uy)} ${n(x + ux)} ${n(y + uy)}Z" fill="#fff6dd" stroke="${INK.fur}" stroke-width="4" stroke-linejoin="round"/>`
}).join('')

/** Long hind foot, drawn as the near one. */
const foot = (dx: number, dy: number, fill: string) => `<g transform="translate(${dx} ${dy})">
  ${claws([[292, 606, -24, 14], [292, 630, -24, 8]])}
  ${shaded(outline('440,560! 466,592 462,626 438,640 370,641 314,641 294,638 286,628 296,619! 284,612 288,600 304,598! 322,590 350,588 384,576 404,556!'), fill, INK.fur, `
    ${patch('M280 628 C340 632 410 626 470 600 L470 650 L280 650Z', SHADE.fur, 0.5)}
    ${nibs(3.4, INK.fur, 0.7, [[296, 619], [314, 614], [334, 617]])}${nib([326, 602], [358, 600], [388, 584], 3.5, '#ffffff', 0.8)}`)}</g>`

// ---------------------------------------------------------------- dust

/** Ribbon along a flat ring, pointed at both ends. Angles in degrees, 90 is the side that is closest to us. */
function ring(cx: number, cy: number, rx: number, ry: number, from: number, to: number, width: number): string {
  const side = (k: number) => Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    const a = ((from + (to - from) * t) * Math.PI) / 180
    const off = k * width * Math.sin(Math.PI * t) ** 0.7
    return `${n(cx + Math.cos(a) * (rx + off))},${n(cy + Math.sin(a) * (ry + off * 0.8))}`
  })
  return outline([...side(0.5).map((p, i) => (i % 16 ? p : `${p}!`)), ...side(-0.5).reverse().slice(1, -1)].join(' '))
}

const swirl = (d: string, opacity = 1) => `<path d="${d}" fill="#fff6d2" stroke="#e8c073" stroke-width="4" stroke-linejoin="round" opacity="${opacity}"/>`
/** Billowing cloud: round lobes with one outline around all of them, each with its own light. */
function cloud(lobes: [number, number, number][], curls = '', opacity = 1): string {
  const all = lobes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')
  const id = `d${clouds++}`
  return `<g opacity="${opacity}"><g fill="${INK.dust}" stroke="${INK.dust}" stroke-width="9">${all}</g><g fill="#f3d79c">${all}</g><clipPath id="${id}">${all}</clipPath>
    <g clip-path="url(#${id})">${lobes.map(([x, y, r]) => `<circle cx="${n(x + r * 0.16)}" cy="${n(y - r * 0.2)}" r="${n(r * 0.86)}" fill="#fff4d0"/>`).join('')}${curls}</g></g>`
}
let clouds = 0
const curl = (x: number, y: number, r: number) => line(`M${x - r} ${y} a${r} ${r} 0 0 1 ${n(r * 1.8)} ${n(-r * 0.5)} a${n(r * 0.55)} ${n(r * 0.55)} 0 0 1 ${n(-r * 0.9)} ${n(r * 0.6)}`, '#e0ae62', 4.5)
const sparkle = (x: number, y: number, r: number) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q1 -1.6 7 0 Q1 1.6 0 10 Q-1 1.6 -7 0 Q-1 -1.6 0 -10Z" fill="#fffdf0" stroke="#eab04a" stroke-width="${n(24 / r)}" stroke-linejoin="round"/>`
const grain = (...spots: [number, number, number][]) => spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c4" stroke="#e0b058" stroke-width="2.5"/>`).join('')

// ---------------------------------------------------------------- face

const FACE: [number, number, number, number] = [140, 176, 190, 90]
const NEAR = outline('232,224! 254,211 284,205 312,206! 308,229 291,243 266,244 245,237')
const FAR = outline('152,208! 168,209 182,215 193,225! 188,239 176,243 162,236')

export const chinchillaArt: RigArt = {
  textureScale: 0.5,
  origin: [320, 634],
  defs,
  parts: [
    {
      name: 'dustBack', hidden: true, box: [-40, 160, 850, 510], pivot: [330, 634],
      svg: `<ellipse cx="360" cy="460" rx="370" ry="170" fill="url(#mistFill)" filter="url(#mist)"/>
        ${swirl(ring(340, 250, 250, 60, 176, 366, 22), 0.95)}${swirl(ring(350, 440, 330, 84, 170, 372, 34), 0.95)}
        ${cloud([[90, 580, 44], [150, 556, 40], [44, 606, 34], [210, 600, 40]])}${cloud([[520, 580, 46], [590, 552, 50], [660, 588, 44], [712, 612, 30]])}`,
    },

    {
      name: 'tail', box: [394, 206, 370, 404], pivot: [432, 544],
      svg: shaded(TAIL, 'url(#tail)', INK.fur, `
        ${patch('M390 576 C500 586 600 540 652 470 C696 410 690 330 750 240 L790 300 L760 640 L390 640Z', SHADE.deep, 0.35)}
        ${patch('M470 530 C540 500 566 430 570 380 C578 326 630 280 700 222 L716 246 C660 290 634 340 616 390 C590 462 540 512 470 530Z', '#e4ebfb', 0.75)}
        ${nibs(4.5, INK.fur, 0.45, [[596, 500], [664, 424], [690, 324]], [[520, 556], [590, 536], [644, 470]], [[624, 420], [644, 366], [664, 320]])}
        ${nibs(4, '#ffffff', 0.7, [[716, 300], [710, 350], [694, 388]], [[584, 372], [600, 324], [642, 286]])}`),
    },
    {
      name: 'legL', box: [104, 486, 216, 146], pivot: [250, 540],
      svg: `${foot(-158, -18, 'url(#farFur)')}
        ${shaded(outline('300,500! 236,500 212,524 210,566! 240,580 300,574!'), 'url(#farFur)', INK.fur)}`,
    },
    {
      name: 'body', box: [146, 318, 324, 300], pivot: [330, 630],
      svg: shaded(BODY, 'url(#fur)', INK.fur, `
        ${patch(BELLY, 'url(#cream)', 1)}
        ${patch('M150 440 C196 500 240 570 340 610 L150 620Z', SHADE.cream, 0.55)}
        ${patch('M150 440 C220 476 290 540 330 540 C400 510 440 500 470 500 L470 318 L150 318Z', SHADE.fur, 0.55)}
        ${nibs(3.5, SHADE.cream, 0.9, [[262, 542], [266, 558], [280, 566]], [[300, 556], [306, 570], [320, 576]])}`),
    },
    {
      name: 'legR', parent: 'body', box: [260, 432, 244, 220], pivot: [420, 530],
      svg: `${foot(0, 0, 'url(#foot)')}
        ${shaded(HAUNCH, 'url(#fur)', INK.fur, `
          ${patch('M320 520 C350 560 410 580 480 560 L480 620 L320 620Z', SHADE.fur, 0.5)}
          ${nibs(4, '#ffffff', 0.8, [[424, 462], [450, 484], [458, 520]])}
          ${nibs(3.5, INK.fur, 0.45, [[362, 520], [366, 536], [380, 546]], [[398, 540], [404, 554], [418, 560]], [[430, 516], [436, 530], [446, 536]])}`)}`,
    },
    {
      name: 'armL', parent: 'body', box: [-10, 312, 320, 200], pivot: [262, 412],
      svg: `
        ${shaded(outline('108,414! 108,378 82,350 2,326! 50,356 74,384 80,414!'), 'url(#steel)', INK.steel, `
          ${patch('M0 326 C56 356 84 380 92 420 L70 420 L0 340Z', '#5b84ac', 0.55)}${nib([42, 340], [92, 356], [102, 400], 3, '#ffffff', 0.95)}`)}
        <path d="M88 416 L104 416 L110 486 L94 488Z" fill="${INK.teal}" stroke="${INK.ochre}" stroke-width="5"/>
        ${shaded('M66 420 Q94 408 124 414 L126 426 Q96 424 70 432Z', 'url(#gold)', INK.ochre)}
        ${shaded(oval(103, 490, 10), 'url(#gold)', INK.ochre)}
        ${shaded(outline('290,372! 240,386 200,412 160,420 130,420! 124,446 132,472! 176,478 220,474 256,458 300,444!'), 'url(#fur)', INK.fur, `
          ${patch('M120 452 C180 462 230 450 300 412 L300 490 L120 490Z', SHADE.fur, 0.55)}`)}
        ${shaded(outline('128,416! 146,412 172,414! 178,446 174,480! 150,484 130,478!'), 'url(#cream)', INK.ochre, `
          ${patch('M120 452 L184 450 L184 490 L120 490Z', '#c9a878', 0.55)}${line('M126 436 L180 426 M126 458 L182 446', INK.ochre, 3, 'opacity=".6"')}`)}
        ${shaded(outline('134,424 118,424 96,424 80,428! 70,436 80,442! 68,450 80,456! 70,464 82,470! 78,478 96,482 122,478 138,466 142,444'), 'url(#paw)', INK.skin, `
          ${patch('M60 462 C90 468 120 462 146 440 L146 490 L60 490Z', '#8c4470', 0.35)}
          ${nibs(3.4, INK.skin, 0.75, [[78, 442], [92, 441], [106, 444]], [[78, 456], [92, 455], [106, 458]], [[80, 470], [94, 469], [106, 470]])}`)}`,
    },
    {
      name: 'armR', parent: 'body', box: [386, 386, 224, 210], pivot: [446, 432],
      svg: `
        ${claws([[574, 517, 26, 8], [572, 536, 24, 16], [560, 552, 16, 24], [542, 556, 6, 26]])}
        ${shaded(outline('540,494 562,498 576,508! 582,516 576,526! 582,536 574,544! 572,554 560,558! 550,566 538,560 522,548 518,524 524,506'), 'url(#paw)', INK.skin, `${patch('M500 520 C530 530 540 550 580 556 L580 580 L500 580Z', '#54407a', 0.35)}${nibs(3.2, INK.skin, 0.7, [[576, 526], [564, 522], [552, 522]], [[572, 544], [560, 536], [548, 534]], [[556, 558], [548, 546], [540, 542]])}`)}
        ${shaded(outline('400,400! 470,414 508,446 540,484! 534,500 520,512! 488,498 456,474 436,440 400,430!'), 'url(#fur)', INK.fur, patch('M420 446 C460 450 490 470 530 508 L420 508Z', SHADE.fur, 0.55))}
        ${shaded(outline('520,458! 540,474 558,494! 546,514 526,530! 510,516 492,502! 508,484 520,458!'), 'url(#cream)', INK.ochre, `${patch('M486 496 C510 500 530 510 540 540 L480 540Z', '#c9a878', 0.55)}${line('M532 470 L502 508 M546 482 L516 520', INK.ochre, 3, 'opacity=".6"')}`)}`,
    },


    {
      name: 'poncho', parent: 'body', box: [176, 312, 322, 250], pivot: [330, 350],
      svg: `
        ${shaded(PONCHO, 'url(#ochre)', INK.ochre, `
          ${line(HEM, INK.ochre, 30)}${line(HEM, '#2ab3b2', 21)}
          ${line('M196 412 L212 430 L228 426 L240 448 L256 446 L268 470 L282 472 L295 494 L312 474 L328 476 L342 456 L360 460 L376 444 L394 450 L410 436 L430 444 L446 432 L466 442 L482 430', '#fff0c4', 5.5)}
          ${line('M204 384 C244 400 274 426 295 460 C330 428 392 408 480 406', '#fff0c4', 5)}
          ${patch('M180 460 L250 320 L430 320 L430 366 C380 392 310 398 266 384 C240 402 226 430 224 470Z', '#6a2450', 0.26)}
          ${nib([420, 368], [452, 400], [464, 440], 5, '#fff3c0', 0.8)}${nib([376, 376], [388, 392], [392, 412], 4, SHADE.ochre, 0.6)}${nib([310, 392], [308, 416], [300, 436], 4, SHADE.ochre, 0.6)}`, 6)}`,
    },
    {
      name: 'scarf', parent: 'body', box: [390, 290, 220, 180], pivot: [414, 352],
      svg: `
        ${shaded(outline('404,346! 440,360 476,384 514,382 552,398! 532,406 534,424! 500,414 458,410 428,394 400,372!'), '#1c8f98', INK.teal, nib([432, 372], [476, 400], [516, 398], 3.5, SHADE.teal, 0.8))}
        ${shaded(outline('404,338! 450,320 500,334 548,308 594,314! 574,330 590,348! 542,350 500,368 452,362 408,366!'), 'url(#teal)', INK.teal, `${patch('M400 350 C450 344 500 356 600 336 L600 380 L400 380Z', SHADE.teal, 0.5)}${nib([450, 330], [500, 342], [560, 318], 3.5, '#d8fff4', 0.8)}`)}`,
    },
    {
      name: 'collar', parent: 'body', box: [222, 296, 220, 104], pivot: [330, 350],
      svg: `
        ${shaded(outline('232,344 244,316 330,310 408,304 426,326 422,352 384,374 322,386 262,380 238,364'), 'url(#teal)', INK.teal, `
          ${patch('M220 300 H440 V330 C400 362 300 372 220 350Z', SHADE.teal, 0.55)}${nib([276, 370], [330, 380], [380, 362], 3.5, SHADE.teal, 0.7)}${nib([370, 370], [404, 358], [418, 334], 4, '#d8fff4', 0.8)}`)}
        ${shaded(outline('400,336 418,328 434,340 436,360 420,374 402,366'), 'url(#teal)', INK.teal, nib([414, 336], [428, 340], [430, 356], 3, '#d8fff4', 0.8))}`,
    },
    {
      name: 'head', parent: 'body', box: [230, 130, 180, 210], pivot: [322, 326],
      svg: `<path d="${oval(320, 236, 80, 92)}" fill="${SHADE.fur}"/>`,
    },
    {
      name: 'earL', parent: 'head', box: [126, -8, 180, 200], pivot: [250, 150],
      svg: shaded(EAR_L, 'url(#skull)', INK.fur, `
        ${shaded(EAR_IN_L, 'url(#earIn)', INK.skin, `${patch('M150 20 C160 90 210 140 290 160 L280 190 L140 180Z', '#54407a', 0.4)}${nib([220, 34], [246, 62], [256, 104], 4.5, '#fff0f4', 0.6)}`, 4)}`),
    },
    {
      name: 'earR', parent: 'head', box: [314, -8, 206, 226], pivot: [364, 172],
      svg: `${shaded(EAR_R, 'url(#skull)', INK.fur, `
        ${shaded(EAR_IN_R, 'url(#earIn)', INK.skin, `${patch('M330 190 C340 100 370 60 420 14 L330 10Z', '#54407a', 0.4)}${patch('M340 190 C380 160 410 110 420 60 C436 110 430 150 400 200Z', '#54407a', 0.4, true)}${nib([438, 32], [470, 66], [462, 118], 5, '#fff0f4', 0.7)}`, 4)}`)}
        ${shaded(outline('346,206! 346,150 372,98! 374,126 384,140! 392,126 412,116! 404,144 408,158! 420,150 438,148! 420,172 408,214!'), 'url(#skull)', '#6a6fa0', '', 4)}
        <circle cx="482" cy="152" r="14" fill="none" stroke="${INK.ochre}" stroke-width="12.5"/><circle cx="482" cy="152" r="14" fill="none" stroke="#ffc94a" stroke-width="5.5"/>`,
    },

    {
      name: 'skull', parent: 'head', box: [108, 92, 356, 288], pivot: [322, 326],
      svg: `
        ${shaded(SKULL, 'url(#skull)', INK.fur, `
          ${patch('M190 140 C250 120 330 110 440 190 L450 270 C410 262 392 220 372 186 C330 150 262 150 226 172 C206 178 190 170 180 176Z', SHADE.fur, 0.5, true)}
          ${patch(outline('106,252! 150,240 176,262 206,266 270,272 330,268 372,288! 368,298 386,308! 378,318 396,334! 390,380 96,380!'), 'url(#cream)', 0.95)}
          ${patch('M110 312 C170 330 240 330 300 312 C350 300 400 286 440 284 L440 370 L96 370Z', SHADE.fur, 0.42)}
          ${patch('M146 212 C160 194 186 200 208 226 C230 196 280 184 322 192 C342 196 354 196 370 190 C362 210 344 218 324 220 C312 246 288 256 262 254 C236 252 224 242 206 240 C190 254 158 250 146 212Z', SHADE.deep, 0.6)}
          ${nib([342, 138], [382, 160], [400, 204], 5, '#ffffff', 0.85)}
          ${nibs(3.5, INK.fur, 0.45, [[302, 122], [308, 136], [306, 150]], [[324, 128], [330, 140], [330, 152]], [[384, 252], [396, 260], [406, 274]], [[364, 282], [378, 290], [388, 304]])}`)}
        ${nib([224, 204], [262, 178], [320, 172], 8, INK.fur)}${nib([202, 206], [186, 190], [160, 186], 6, INK.fur)}
        ${shaded(outline('121,249! 133,239 152,242! 151,252 141,261 129,260'), '#b5688c', INK.skin, nib([131, 246], [138, 243], [145, 246], 2.2, '#ffe6ea', 0.9), 4.5)}`,
    },

    {
      name: 'mouth', parent: 'head', box: [120, 258, 140, 60], pivot: [180, 294],
      svg: `<path d="M208 299 L224 293 L219 313Z" fill="#fff6dd" stroke="${INK.fur}" stroke-width="3.5" stroke-linejoin="round"/>
        ${nib([138, 263], [138, 280], [149, 291], 3.5, INK.fur)}${nib([143, 291], [206, 314], [246, 276], 5, INK.fur)}${nib([238, 268], [250, 273], [250, 288], 3, INK.fur)}`,
    },

    {
      name: 'mouthHurt', parent: 'head', hidden: true, box: [120, 258, 140, 66], pivot: [180, 294],
      svg: `${nib([138, 263], [138, 282], [158, 292], 3.5, INK.fur)}${shaded(outline('160,291! 184,285 212,288 230,298! 208,313 178,314 164,306'), '#7a2852', INK.fur, '<path d="M168 284 h20 v13 h-18Z" fill="#fff6dd"/>', 4.5)}`,
    },

    {
      name: 'whiskers', parent: 'head', box: [20, 210, 350, 130], pivot: [180, 276],
      svg: `${nibs(2.6, INK.fur, 0.9, [[172, 271], [106, 264], [42, 230]], [[168, 278], [104, 284], [34, 274]], [[172, 285], [118, 300], [60, 322]])}
        ${nibs(2.6, INK.fur, 0.85, [[196, 266], [290, 248], [378, 286]], [[200, 275], [280, 274], [352, 324]])}`,
    },

    {
      name: 'eyes', parent: 'head', box: FACE, pivot: [234, 226],
      svg: `
        ${shaded(NEAR, 'url(#iris)', INK.eye, `<ellipse cx="268" cy="222" rx="10" ry="16" fill="${INK.eye}"/><path d="M226 228 Q262 212 316 214 L316 194 L226 200Z" fill="${INK.eye}" opacity=".55"/><circle cx="277" cy="219" r="4.5" fill="#fff"/>`, 4.5)}
        ${nib([224, 230], [262, 199], [332, 200], 7, INK.eye)}
        ${shaded(FAR, 'url(#iris)', INK.eye, `<ellipse cx="171" cy="224" rx="6" ry="13" fill="${INK.eye}"/><path d="M150 214 Q176 216 196 230 L196 200 L150 200Z" fill="${INK.eye}" opacity=".55"/><circle cx="176" cy="221" r="3.2" fill="#fff"/>`, 4.5)}
        ${nib([197, 229], [180, 206], [147, 203], 6, INK.eye)}`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: FACE, pivot: [234, 226],
      svg: line('M304 204 L250 226 L300 242 M156 208 L190 224 L162 238', INK.eye, 8),
    },
    {
      name: 'dustFront', hidden: true, box: [-60, -30, 870, 710], pivot: [330, 634],
      svg: `<ellipse cx="330" cy="500" rx="260" ry="130" fill="url(#veil)" opacity=".75" filter="url(#mist)"/>
        ${swirl(ring(350, 440, 330, 84, 12, 150, 38))}${swirl(ring(340, 520, 290, 64, 40, 186, 26))}
        ${cloud([[30, 624, 28], [76, 606, 38], [136, 612, 34], [186, 630, 22]], curl(76, 604, 18) + curl(140, 616, 14))}
        ${cloud([[470, 634, 20], [512, 618, 32], [570, 600, 42], [634, 616, 34], [680, 632, 22]], curl(570, 600, 20) + curl(638, 618, 14))}
        ${cloud([[262, 646, 16], [292, 638, 22], [328, 646, 18]])}
        ${['M262 136 C290 112 350 118 392 160 C360 158 344 146 322 160 C306 146 286 152 262 136Z', 'M612 280 C650 250 690 230 704 226 C690 262 660 300 628 330 C626 306 604 304 612 280Z', 'M270 392 C320 404 380 392 426 380 C400 408 384 404 366 420 C340 408 300 424 270 392Z', 'M368 60 C380 26 412 10 452 14 C420 24 412 40 398 44 C392 56 380 54 368 60Z'].map((d) => patch(d, '#fff6dc', 0.85, true)).join('')}
        ${sparkle(52, 404, 24)}${sparkle(570, 268, 26)}${sparkle(664, 540, 20)}${sparkle(214, 556, 18)}${sparkle(470, 392, 14)}
        ${grain([120, 520, 6], [516, 420, 6], [14, 500, 7], [700, 470, 6], [388, 580, 5])}`,
    },

  ],
}
