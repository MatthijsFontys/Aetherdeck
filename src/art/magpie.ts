import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left. The feathers are never plain
// black: they are deep blue, and shimmer teal towards the light and violet towards the shadow.

const COAT = '#15174a'
const DEEP = '#1a1650'
const TEAL = '#38d6d0'
const VIOLET = '#9a5cf0'
const SKY = '#9fd4ff'
const SNOW = '#aab6e6'
const GOLD = '#7a4412'
const LEATHER = '#5a2f22'
const MASK = '#6e1238'

type Point = [number, number]

/** A feather that starts at `x, y`, points along `angle` (degrees) and bends a little on the way. */
function quill(x: number, y: number, angle: number, length: number, width: number, bend = 0) {
  const a = (angle * Math.PI) / 180
  const at = (t: number, side: number): Point => {
    const off = bend * t * t + side
    return [x + Math.cos(a) * length * t - Math.sin(a) * off, y + Math.sin(a) * length * t + Math.cos(a) * off]
  }
  const say = ([px, py]: Point) => `${px.toFixed(1)},${py.toFixed(1)}`
  const steps: [number, number][] = [[0, 0.3], [0.3, 0.75], [0.6, 1], [0.82, 0.86], [0.94, 0.5]]
  const d = outline([
    ...steps.map(([t, w], i) => say(at(t, -w * width)) + (i ? '' : '!')),
    `${say(at(1, 0))}!`,
    ...steps.reverse().map(([t, w], i) => say(at(t, w * width)) + (i === 4 ? '!' : '')),
  ].join(' '))
  return { d, at }
}

const coin = (x: number, y: number, r: number, squash = 1, turn = 0) => `
  <g transform="translate(${x} ${y}) rotate(${turn}) scale(${squash} 1)">
    <circle r="${r}" fill="url(#coin)" stroke="${GOLD}" stroke-width="5"/>
    <circle r="${r * 0.66}" fill="#ffc93c" stroke="#d98a1c" stroke-width="3"/>
    <path d="M0 ${-r * 0.42} L${r * 0.32} 0 L0 ${r * 0.42} L${-r * 0.32} 0Z" fill="#fff0a8"/>
    <path d="M${r * 0.1} ${-r * 0.83} A${r * 0.83} ${r * 0.83} 0 0 1 ${r * 0.8} ${-r * 0.2}" fill="none" stroke="#fffbe0" stroke-width="4" stroke-linecap="round"/>
  </g>`

/** Drawn as a half open wing, so it looks folded when it hangs and spread when it is lifted. */
function wing(sx: number, sy: number, side: 1 | -1): string {
  const X = (x: number) => sx + side * x
  const turn = (a: number) => (side > 0 ? a : 180 - a)
  const mirror = (points: string) => outline(points.split(' ').map((p) => {
    const [x, y] = p.replace('!', '').split(',').map(Number)
    return `${X(x)},${sy + y}${p.endsWith('!') ? '!' : ''}`
  }).join(' '))
  // From the trailing edge to the leading edge: short ones at the body, long ones at the tip.
  const feathers = [
    [4, 60, 104, 104, 23], [16, 72, 97, 122, 23], [28, 84, 90, 138, 23],
    [38, 92, 82, 156, 20, 1], [46, 96, 75, 172, 20, 1], [54, 98, 68, 184, 19, 1], [62, 96, 61, 188, 18, 1], [68, 92, 54, 182, 17],
  ]
  return `
    ${feathers.map(([x, y, a, length, width, white]) => {
      const q = quill(X(x), sy + y, turn(a), length, width, side * -10)
      const inner = quill(X(x), sy + y, turn(a), length * 0.82, width * 0.62, side * -7)
      return shaded(q.d, 'url(#quill)', COAT, `
        ${white ? `<path d="${inner.d}" fill="url(#snow)"/>` : patch(inner.d, TEAL, 0.22)}
        ${nib(q.at(0.2, side * -width * 0.2), q.at(0.6, side * -width * 0.2), q.at(0.96, 0), 2, white ? SNOW : SKY, 0.7)}`, 5)
    }).join('')}
    ${shaded(mirror('-26,-14! -8,-30 22,-28 50,-2 76,44 98,96 112,140! 92,132 84,152! 68,136 56,150! 42,130 28,140! 18,114 2,118! -4,92 -22,84! -28,40'), 'url(#wing)', COAT, `
      ${patch(mirror('-40,-20 -10,10 0,60 50,110 90,160 -40,160'), DEEP, 0.4)}
      ${patch(mirror('40,-20 80,30 116,140 86,120 60,60 36,20'), TEAL, 0.6, true)}
      ${nib([X(20), sy + 92], [X(30), sy + 112], [X(46), sy + 116], 4, SKY, 0.45)}${nib([X(52), sy + 96], [X(66), sy + 116], [X(82), sy + 120], 4, SKY, 0.45)}`)}
    ${shaded(mirror('-26,-12! -8,-30 22,-28 50,-2 67,26! 60,44 64,66! 48,56 40,72! 26,54 14,64! 4,42 -14,42! -18,18 -30,10!'), 'url(#snow)', '#2b3175', `
      ${patch(mirror('-40,-30 -14,-10 0,24 40,44 66,76 -40,76'), SNOW, 0.6)}`, 5)}`
}

const BODY = outline('232,190! 210,232 196,284 192,340 202,400 230,452 272,490 326,508 380,506 428,498 466,500! 454,486 492,482! 474,464 488,444! 466,400 440,340 404,282 366,240 328,190!')
const HEAD = outline('178,176 162,146 160,112 174,72 206,42 252,32 298,42 334,64 362,72 400,68! 384,90 366,98 394,110! 372,120 350,124 338,150 336,180 346,208 374,242! 352,244 338,262! 316,242 298,270! 280,246 256,264! 246,240 222,248! 216,226 198,220! 200,200')
const MASK_SHAPE = outline('152,82! 172,76 192,80 210,92 232,78 266,68 302,72 350,98! 336,124 304,142 266,144 234,134 212,114 190,118 170,114 160,102')

const leg = (dx: number, dy: number) => `
  <g transform="translate(${dx} ${dy})">
    ${shaded(outline('256,500! 257,556 252,588 234,597 212,605 192,622! 216,619 236,612 228,624 222,638! 242,630 257,614 270,613 288,622! 280,606 268,594 269,556 273,500!'), 'url(#leg)', '#26234e', `
      ${patch('M245 495 L262 495 C262 540 263 580 256 602 C268 604 280 610 300 622 L300 650 L180 650 L180 614 C210 612 236 604 245 580Z', DEEP, 0.4)}
      ${nib([268, 530], [266, 560], [263, 590], 2.5, '#d4d8ff', 0.8)}`, 5)}
    ${shaded(outline('226,440! 310,440! 306,486 294,522 280,552! 272,532 260,548! 252,526 238,530! 226,490'), 'url(#coat)', COAT, `
      ${patch('M220 440 L320 440 L320 482 C290 494 268 490 254 498 C250 520 258 536 260 556 L220 556Z', DEEP, 0.55)}${nib([296, 480], [292, 506], [282, 528], 4, SKY, 0.5)}`)}
  </g>`

const lowerBeak = shaded(outline('234,142! 190,158 140,167 96,174! 120,185 156,188 194,181 220,164'), 'url(#beakLow)', '#22244f', nib([118, 180], [152, 183], [188, 175], 3, SKY, 0.4), 5)

/** Angle, length and width, from the outer feathers to the longest one in the middle. */
const TAIL = [[-1, 220, 20], [-28, 236, 20], [-6, 300, 22], [-22, 318, 22], [-14, 388, 24]]

const eyeball = (d: string, pupil: string) => shaded(d, 'url(#eye)', '#3d0c2c', pupil, 5)

export const magpieArt: RigArt = {
  textureScale: 0.5,
  origin: [312, 668],
  defs: [
    softFilter(10),
    light('coat', [180, 480, 420, 140], [[0, '#2a2470'], [0.5, '#30459e'], [1, '#3a78c4']]),
    light('headCoat', [170, 240, 370, 50], [[0, '#2b2674'], [0.55, '#32469f'], [1, '#3b82c8']]),
    light('wing', [320, 420, 440, 230], [[0, '#3a2f96'], [0.5, '#2f55b4'], [1, '#2f9ac8']]),
    light('quill', [120, 520, 480, 320], [[0, '#33307f'], [0.6, '#334ba6'], [1, '#3a7cc6']]),
    light('tail', [430, 0, 780, 0], [[0, '#2c3f98'], [0.35, '#1f8fb4'], [0.65, '#3560c8'], [1, '#7a48d0']]),
    light('snow', [200, 480, 420, 260], [[0, '#d3dbf8'], [0.5, '#f6f8ff'], [1, '#ffffff']]),
    light('ink', [330, 392, 300, 432], [[0, COAT], [1, '#4c5594']]),
    light('leg', [240, 500, 290, 500], [[0, '#4a4780'], [1, '#7c80b8']]),
    light('beak', [100, 180, 180, 100], [[0, '#3b3f78'], [0.6, '#5b67a4'], [1, '#8fa4d8']]),
    light('beakLow', [120, 200, 160, 160], [[0, '#2f3164'], [1, '#4a5190']]),
    light('mask', [170, 140, 330, 70], [[0, '#b81f48'], [0.5, '#e63a50'], [1, '#ff7a62']]),
    light('sack', [150, 540, 260, 430], [[0, '#a4603a'], [0.6, '#cf8c50'], [1, '#eeb873']]),
    light('eye', [0, 90, 0, 130], [[0, '#ffb01e'], [1, '#fff6b8']]),
    radial('coin', [[0, '#ffe680'], [1, '#ffb62e']]),
  ].join(''),
  parts: [
    {
      name: 'tail', box: [410, 280, 440, 250], pivot: [444, 474],
      svg: TAIL.map(([a, length, width]) => {
        const q = quill(440, 474, a, length, width, -44)
        return shaded(q.d, 'url(#tail)', COAT, `
          ${patch(quill(440, 486, a, length, width * 0.8, -42).d, DEEP, 0.3)}
          ${nib(q.at(0.1, -4), q.at(0.55, -5), q.at(0.95, 0), 2.6, '#a8f0f4', 0.7)}`)
      }).join(''),
    },
    { name: 'wingL', box: [40, 210, 270, 360], pivot: [228, 268], svg: `<g transform="rotate(-20 228 268)">${wing(228, 268, -1)}</g>` },
    { name: 'legL', box: [166, 446, 152, 230], pivot: [264, 480], svg: leg(-4, 20) },
    { name: 'legR', box: [264, 460, 160, 232], pivot: [360, 494], svg: leg(94, 34) },
    {
      name: 'body', box: [166, 176, 350, 350], pivot: [320, 500],
      svg: shaded(BODY, 'url(#coat)', 'url(#ink)', `
        ${patch('M180 190 L252 190 C232 240 220 290 224 340 C226 372 232 400 244 430 L180 430Z', DEEP, 0.45)}
        ${patch('M262 236 C300 262 316 310 306 372 C292 380 276 376 270 366 C280 320 274 270 250 244Z', VIOLET, 0.6, true)}
        ${patch('M320 220 C362 236 404 300 420 380 C408 392 392 384 384 372 C376 310 350 260 312 232Z', TEAL, 0.6, true)}
        ${shaded(outline('160,336! 206,366 222,346! 240,382 262,362! 280,392 304,370! 322,394 346,370! 368,386 396,362! 394,386 418,402! 410,424 432,444! 418,462 426,488! 404,540! 260,540 170,460'), 'url(#snow)', '#4c5594', `
          ${patch('M176 330 C214 420 264 478 430 456 L430 540 L200 520Z', SNOW, 0.75)}
          ${nib([270, 420], [276, 440], [294, 450], 3.5, SNOW, 0.8)}${nib([322, 418], [328, 438], [344, 446], 3.5, SNOW, 0.8)}`, 4)}
        ${[['30', LEATHER], ['20', '#a8683f']].map(([w, c]) => `<path d="M330 200 Q330 346 204 420" fill="none" stroke="${c}" stroke-width="${w}"/>`).join('')}<path d="M323 200 Q323 338 200 413" fill="none" stroke="#e6ae72" stroke-width="4"/>`),
    },
    { name: 'wingR', parent: 'body', box: [300, 210, 260, 360], pivot: [366, 268], svg: wing(366, 268, 1) },
    {
      name: 'pouch', parent: 'body', box: [128, 402, 160, 172], pivot: [210, 416],
      svg: `<g transform="translate(6 18)">
        <path d="M204 398 L160 456 M204 398 L246 456" fill="none" stroke="${LEATHER}" stroke-width="10" stroke-linecap="round"/><path d="M204 398 L160 456 M204 398 L246 456" fill="none" stroke="#d99a5c" stroke-width="4" stroke-linecap="round"/>
        <path d="M152 456 Q160 440 204 440 Q248 440 254 456 L240 480 L166 480Z" fill="#6b3324" stroke="${LEATHER}" stroke-width="5"/>
        ${coin(178, 446, 21, 0.9, -20)}${coin(228, 446, 21, 0.85, 20)}${coin(203, 436, 23)}
        ${shaded(outline('150,452! 172,462 204,466 234,462 256,450! 258,466 252,476 268,506 262,532 236,546 200,549 166,544 142,528 138,500 154,476 148,466'), 'url(#sack)', LEATHER, `
          ${patch('M130 440 L170 460 C160 490 170 526 214 552 L130 552Z', '#8a4630', 0.5)}
          <path d="M146 474 Q204 494 260 472" fill="none" stroke="${LEATHER}" stroke-width="13"/><path d="M146 474 Q204 494 260 472" fill="none" stroke="#e8435a" stroke-width="7"/>
          ${nib([180, 490], [174, 506], [178, 524], 3.5, '#8a4630', 0.7)}${nib([228, 488], [236, 502], [234, 518], 3.5, '#8a4630', 0.7)}${nib([250, 492], [260, 508], [250, 528], 4, '#ffe2b0', 0.8)}`)}
        <circle cx="204" cy="398" r="10" fill="#ffc94a" stroke="${GOLD}" stroke-width="5"/></g>`,
    },
    {
      name: 'head', parent: 'body', box: [140, 20, 272, 264], pivot: [282, 226],
      svg: `
        ${shaded(HEAD, 'url(#headCoat)', COAT, `
          ${patch('M170 170 C206 206 238 200 254 182 C262 214 290 234 344 270 L180 270Z', DEEP, 0.5)}
          ${patch('M250 40 C310 40 350 70 370 100 L330 90 C310 70 280 60 250 60Z', TEAL, 0.7, true)}
          ${patch('M290 160 C330 160 350 190 350 220 L310 220Z', VIOLET, 0.6, true)}
          ${nib([284, 48], [318, 58], [342, 78], 5, '#d0f6ff', 0.8)}${nib([296, 200], [300, 216], [312, 226], 4, SKY, 0.5)}${nib([256, 204], [258, 220], [268, 230], 4, SKY, 0.4)}`)}
        ${shaded(MASK_SHAPE, 'url(#mask)', MASK, `
          ${patch('M150 98 C190 112 210 100 228 120 C260 136 310 134 350 96 L350 160 L150 160Z', '#8a1244', 0.35)}
          ${nib([246, 78], [284, 68], [324, 88], 4, '#ffd2bc', 0.9)}`, 5)}`,
    },
    {
      name: 'ribbon', parent: 'head', box: [320, 60, 170, 120], pivot: [342, 102],
      svg: `
        ${shaded(outline('340,100! 376,106 410,128 444,128 470,142! 446,146 448,164! 410,152 372,130 338,112!'), '#b81f48', MASK, '', 5)}
        ${shaded(outline('340,96! 372,88 406,92 440,80 478,82! 456,94 466,110! 430,108 396,116 364,112 340,110!'), 'url(#mask)', MASK, nib([370, 96], [410, 98], [450, 90], 3, '#ffd2bc', 0.8), 5)}
        ${shaded(outline('330,92 344,86 356,94 356,110 342,118 330,110'), '#f0505a', MASK, '', 5)}`,
    },
    { name: 'mouth', parent: 'head', box: [80, 126, 180, 76], pivot: [222, 156], svg: lowerBeak },
    { name: 'mouthHurt', parent: 'head', hidden: true, box: [80, 130, 160, 130], pivot: [222, 156], svg: `<path d="M226 144 L156 156 Q160 170 174 180Z" fill="#8a2850" stroke="#22244f" stroke-width="5" stroke-linejoin="round"/><g transform="rotate(-18 222 156)">${lowerBeak}</g>` },
    { name: 'coin', parent: 'head', box: [44, 140, 70, 70], pivot: [96, 164], svg: coin(80, 176, 26, 0.94, -12) },
    {
      name: 'beak', parent: 'head', box: [44, 88, 200, 96], pivot: [214, 140],
      svg: shaded(outline('214,108! 180,105 142,113 104,133 60,172! 98,162 140,160 184,157 212,150 238,136! 230,118'), 'url(#beak)', '#22244f', `
        ${patch('M50 180 C100 140 160 146 240 136 L240 180 L50 184Z', '#2a2c60', 0.45)}
        ${nib([106, 139], [146, 116], [198, 113], 4, '#e6f0ff', 0.85)}${nib([166, 130], [178, 124], [190, 130], 3.5, '#22244f', 0.8)}`, 5),
    },
    {
      name: 'eyes', parent: 'head', box: [150, 70, 170, 80], pivot: [226, 104],
      svg: `
        ${eyeball('M232 99 C254 96 280 93 304 91 C303 111 288 130 264 129 C246 128 236 116 232 99Z', '<ellipse cx="256" cy="108" rx="8" ry="17" fill="#3d0c2c"/><circle cx="261" cy="104" r="4" fill="#fff"/>')}
        ${eyeball('M168 85 C180 85 192 88 204 94 C199 104 185 106 177 102 C170 98 168 92 168 85Z', '<ellipse cx="182" cy="94" rx="4.5" ry="10" fill="#3d0c2c"/>')}`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: [150, 70, 170, 80], pivot: [226, 104],
      svg: `<g fill="none" stroke="#3d0c2c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M294 92 L250 112 L292 126"/><path d="M168 79 L191 89 L173 96"/></g>`,
    },
  ],
}
