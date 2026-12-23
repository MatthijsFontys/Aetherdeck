import { gradient, nib, patch, radial, shaded, softFilter, svg } from './rig'

type Point = [number, number]
const shape = (points: Point[]) => `${points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')}Z`

/** A second, smaller blur next to the `soft` one. */
const nearFilter = (blur: number) => softFilter(blur).replace('"soft"', '"near"')

// ---------------------------------------------------------------- cards
// On screen a card is only 40 to 60 pixels tall, so the emblem is large and its lines are heavy.

interface CardLook {
  glow: string
  edge: string
  /** The edge at the lower left, away from the light. */
  low: string
  ink: string
  frame: [string, string]
  body: [string, string]
  /** Drawn as lines. */
  emblem: string
  /** Drawn solid. */
  core: string
}

/** Diamond on the middle line of the card. A `pinch` above 0 curves the sides inward. */
function diamond(w: number, h: number, pinch = 0, y = 70): string {
  const x = 50
  const k = 0.5 - pinch
  return `M${x} ${y - h}Q${x + w * k} ${y - h * k} ${x + w} ${y}Q${x + w * k} ${y + h * k} ${x} ${y + h}Q${x - w * k} ${y + h * k} ${x - w} ${y}Q${x - w * k} ${y - h * k} ${x} ${y - h}Z`
}

/** The same drawing in all four corners. */
const corners = (body: string) => ['', 'translate(100 0) scale(-1 1)', 'translate(0 140) scale(1 -1)', 'translate(100 140) scale(-1 -1)'].map((t) => `<g transform="${t}">${body}</g>`).join('')

const WINDOW = 'M35 21.5 H65 Q68 32 78.5 35 V105 Q68 108 65 118.5 H35 Q32 108 21.5 105 V35 Q32 32 35 21.5Z'

function card(id: string, look: CardLook): string {
  const { glow, edge, ink } = look
  const defs = softFilter(3.4) + nearFilter(1.3) + gradient(`${id}Frame`, [[0, look.frame[0]], [1, look.frame[1]]]) + gradient(`${id}Body`, [[0, look.body[0]], [1, look.body[1]]]) + `<linearGradient id="${id}Edge" x1="1" y1="0" x2="0" y2="1"><stop offset="0.1" stop-color="#fff"/><stop offset="0.5" stop-color="${edge}"/><stop offset="1" stop-color="${look.low}"/></linearGradient>` + radial(`${id}Shine`, [[0, '#fff', 0.45], [1, '#fff', 0]])
  const outline = 'x="14" y="14" width="72" height="112" rx="7" fill="none"'
  return svg('0 0 100 140', 200, 280, defs, `
    <rect ${outline} stroke="${glow}" stroke-width="8" filter="url(#soft)"/>
    <rect x="14" y="14" width="72" height="112" rx="7" fill="url(#${id}Frame)" opacity="0.85"/>
    <path d="${WINDOW}" fill="url(#${id}Body)" opacity="0.45"/>
    <ellipse cx="50" cy="70" rx="28" ry="42" fill="url(#${id}Shine)"/>
    <path d="M65 21.5 Q68 32 78.5 35 V56 L21.5 98 V74Z" fill="#fff" opacity="0.1"/>
    <path d="${WINDOW}" fill="none" stroke="${edge}" stroke-width="1.7" stroke-linejoin="round"/>
    ${corners(`<path d="M20.2 31.5 V20.2 H31.5 Q28.5 28.5 20.2 31.5Z" fill="${edge}"/><path d="M20.2 27.2 Q25.6 25.6 27.2 20.2" fill="none" stroke="${ink}" stroke-width="0.9" opacity="0.55"/>`)}
    <g stroke-miterlimit="8" fill="none">
      <g stroke="${ink}" stroke-width="5.6" opacity="0.5" filter="url(#near)">${look.emblem}${look.core}</g>
      <g stroke="${edge}" stroke-width="3">${look.emblem}</g>
      <g fill="${edge}">${look.core}</g>
    </g>
    <rect x="16.2" y="16.2" width="67.6" height="107.6" rx="5" fill="none" stroke="${ink}" stroke-width="1.1" opacity="0.55"/>
    <rect ${outline} stroke="${glow}" stroke-width="4" opacity="0.7" filter="url(#near)"/>
    <rect ${outline} stroke="url(#${id}Edge)" stroke-width="2.8"/>`)
}

// One for every kind of magic: Fire, Ward, Storm and Arcane.
const cards = {
  cardRed: card('red', {
    glow: '#ff7a52', edge: '#ffe9d6', low: '#ffb08c', ink: '#7a1a1e', frame: ['#dc5a45', '#b03a3c'], body: ['#ea7350', '#c24646'],
    emblem: `<path d="${diamond(19, 30, 0.07)}"/>`,
    core: `<path d="${diamond(8.5, 15, 0.06)}"/>`,
  }),
  cardBlue: card('blue', {
    glow: '#5fd0ff', edge: '#d8f9ff', low: '#93dcfb', ink: '#26378f', frame: ['#4a8be0', '#5668cc'], body: ['#5a93e6', '#7a6ed2'],
    emblem: `<path d="${diamond(20, 31, 0.14)}"/><path d="${diamond(8.5, 13)}"/>`,
    core: '',
  }),
  cardGold: card('gold', {
    glow: '#ffd45e', edge: '#fff6d2', low: '#ffdc83', ink: '#6b3d12', frame: ['#d6a04a', '#b0742f'], body: ['#e0b468', '#bd8640'],
    emblem: `<path d="${diamond(18.5, 25)}"/>`,
    core: `<path d="${diamond(7.5, 10.5)}"/><path d="${diamond(3, 4.4, 0, 32.5)}"/><path d="${diamond(3, 4.4, 0, 107.5)}"/>`,
  }),
  cardViolet: card('violet', {
    glow: '#d48fff', edge: '#fde8ff', low: '#e2b0fb', ink: '#4a2386', frame: ['#a066dc', '#8152c6'], body: ['#b67be2', '#8a5ccc'],
    emblem: `<path d="${diamond(20, 31, 0.14)}"/>`,
    core: `<path d="${diamond(9, 14, 0.2)}"/>`,
  }),
}

// ---------------------------------------------------------------- buttons
// Light comes from the upper right. Both ends are the same drawing, mirrored by its points so that
// the light does not flip. The middle (x 45 to 255) stays calm for the text.

const [TOP, MID, BOTTOM] = [4.5, 30, 55.5]

/** Point on a line parallel to the slanted end, `inset` from the tip. */
const slant = (inset: number, y: number): Point => [4 + inset + Math.abs(y - MID) * 0.647, y]
const mirror = (points: Point[]) => points.map(([x, y]): Point => [300 - x, y])
const both = (points: Point[], draw: (d: string) => string) => draw(shape(points)) + draw(shape(mirror(points)))
const plate = (end: Point[]) => shape([...end, ...mirror(end).reverse()])

const OUTER = plate([slant(0, BOTTOM), slant(0, MID), slant(0, TOP)])
/** The panel makes room for the gem with a notch. */
const PANEL = plate([slant(15, 50), [23.2, 36.6], [28.9, MID], [23.2, 23.4], slant(15, 10)])
const CHANNEL: Point[] = [slant(4.9, 9.4), slant(10, 9.4), slant(10, MID), slant(10, 50.6), slant(4.9, 50.6), slant(4.9, MID)]
/** Lower half of an end. It stops at the mitre, where the slanted bar meets the straight one. */
const LOW_END: Point[] = [slant(0, MID), slant(0, BOTTOM), slant(6, 50.4), slant(15, 50.4), slant(15, MID)]
const HIGH_END = LOW_END.map(([x, y]): Point => [300 - x, 60 - y])
const rhomb = (w: number, h: number): Point[] => [[19 - w, MID], [19, MID - h], [19 + w, MID], [19, MID + h]]

interface ButtonLook {
  ink: string
  halo: string
  metal: [number, string][]
  shine: string
  channel: string
  panel: [number, string][]
  rim: [number, string][]
  /** Thin groove between the rim and the panel. */
  groove: string
  gem: [number, string][]
  inside: string
}

const edgeLine = (color: string, width: number, extra = '') => `<path d="${PANEL}" fill="none" stroke="${color}" stroke-width="${width * 2}" ${extra}/>`

function button(id: string, look: ButtonLook): string {
  const { ink, shine } = look
  const defs = softFilter(3) + nearFilter(1.3) + gradient(`${id}Metal`, look.metal) + gradient(`${id}Panel`, look.panel) + gradient(`${id}Rim`, look.rim) + gradient(`${id}Gem`, look.gem, 'd')
  return svg('0 0 300 60', 900, 180, defs, `
    <path d="${OUTER}" fill="${look.halo}" stroke="${look.halo}" stroke-width="2.6" filter="url(#near)"/>
    ${shaded(OUTER, `url(#${id}Metal)`, ink, `
      ${patch(shape(LOW_END), ink, 0.24)}
      ${patch(shape(HIGH_END), shine, 0.32)}
      <path d="M0 30 L20.5 4.5 H279.5 L296 30" fill="none" stroke="${shine}" stroke-width="3.6" opacity="0.75"/>`, 1.3)}
    ${both(CHANNEL, (d) => shaded(d, look.channel, ink, '', 1))}
    ${shaded(PANEL, `url(#${id}Panel)`, ink, `${look.inside}${edgeLine(look.groove, 3.8)}${edgeLine(`url(#${id}Rim)`, 3)}`, 1.5)}
    ${both(rhomb(7.6, 9), (d) => shaded(d, `url(#${id}Metal)`, ink, `<path d="${d}" fill="none" stroke="${shine}" stroke-width="1.8" opacity="0.8"/>`, 1.2))}
    ${both(rhomb(4.2, 5.2), (d) => shaded(d, `url(#${id}Gem)`, ink, '', 0.9))}
    ${[19, 281].map((x) => `<path d="M${x} 25.8 L${x + 3.2} 30 L${x + 0.4} 29.6Z" fill="#fff" opacity="0.75"/>`).join('')}`)
}

/** Four-pointed glint. */
const glint = ([x, y]: Point, r: number) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fffbe0"/>`

/** Threads of light that cross in front of the gem. */
const threads = (flip: boolean) => {
  const p = (x: number, y: number): Point => (flip ? [300 - x, 60 - y] : [x, y])
  const lines = (w: number, color: string) => [
    nib(p(28, 31), p(56, 33), p(76, 11), w, color),
    nib(p(28, 26), p(54, 26), p(64, 50), w, color),
    nib(p(36, 49), p(47, 40), p(43, 28), w * 0.7, color),
    nib(p(56, 28), p(74, 33), p(98, 28), w * 0.6, color, 0.6),
  ].join('')
  return `<g filter="url(#near)" opacity="0.8">${lines(2.2, '#ffd75e')}</g>${lines(0.8, '#fff3b4')}${glint(p(51.4, 28.6), 3.6)}${glint(p(43.6, 31.6), 2)}`
}

/** Crack that starts wide at the first point, with light on its lower edge. */
const crack = (points: Point[], width: number) => {
  const side = (sign: number) => points.map(([x, y], i): Point => [x + sign * width * (1 - i / (points.length - 1)), y])
  const d = shape([...side(-0.5), ...side(0.5).reverse()])
  return `<path d="${d}" transform="translate(-0.7 0.5)" fill="#c9beb2" stroke="#c9beb2" stroke-width="0.4" opacity="0.6"/><path d="${d}" fill="#3f352f" stroke="#3f352f" stroke-width="0.3"/>`
}

/** Pores and stains, spread evenly without looking like a grid. */
const pores = Array.from({ length: 44 }, (_, i) => {
  const [x, y, r] = [32 + ((i * 0.618) % 1) * 236, 15 + ((i * 0.755) % 1) * 30, 0.35 + ((i * 0.37) % 1) * 0.5]
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * 1.5).toFixed(2)}" ry="${r.toFixed(2)}" fill="${i % 3 ? '#574c45' : '#b5aa9e'}" opacity="${x > 60 && x < 240 ? 0.28 : 0.5}"/>`
}).join('')
const stains = [[52, 44, 22, 7, 0], [96, 17, 26, 6, 1], [150, 42, 34, 7, 0], [204, 19, 24, 7, 0], [236, 40, 24, 7, 1], [40, 20, 12, 6, 1]]
  .map(([x, y, rx, ry, lit]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${lit ? '#b8aca0' : '#4f4540'}" opacity="0.28" filter="url(#soft)"/>`).join('')

const buttons = {
  buttonGold: button('gold', {
    ink: '#5a3213', halo: '#ffe07a', shine: '#fff0bd', channel: '#7a4519', groove: '#a8641f',
    metal: [[0, '#f6d592'], [0.45, '#d79f50'], [1, '#93582a']],
    panel: [[0, '#d2933a'], [0.5, '#b97728'], [1, '#d09038']],
    rim: [[0, '#fff0ac'], [0.5, '#ffdc78'], [1, '#f3b944']],
    gem: [[0, '#8fe0d0'], [1, '#2f7f86']],
    inside: `
      ${edgeLine('#ffd25e', 7, 'filter="url(#soft)" opacity="0.8"')}
      <path d="M98 4 H122 L102 56 H78Z M206 4 H222 L202 56 H186Z" fill="#ffe9a8" opacity="0.13" filter="url(#soft)"/>
      ${threads(false)}${threads(true)}`,
  }),
  buttonStone: button('stone', {
    ink: '#3b2a20', halo: '#3b3a3c', shine: '#f7dcae', channel: '#4a3a32', groove: '#574d47',
    metal: [[0, '#dcb584'], [0.45, '#ad8054'], [1, '#6f4a30']],
    panel: [[0, '#8f867e'], [0.5, '#7b726b'], [1, '#6d645e']],
    rim: [[0, '#c4b9ad'], [0.5, '#9d938a'], [1, '#82786f']],
    gem: [[0, '#b5d4ec'], [1, '#4a6d96']],
    inside: `${stains}${pores}
      ${crack([[40, 12], [43, 18], [39.5, 23], [43.5, 28], [42, 33]], 1.8)}${crack([[42.5, 18.5], [47, 21.5], [51, 21]], 0.9)}
      ${crack([[261, 48], [258, 42], [262.5, 37], [258.5, 32], [259.5, 27]], 1.8)}${crack([[258.5, 41.5], [253, 39], [249, 40]], 0.9)}`,
  }),
}

export const titleArt = { ...cards, ...buttons }
