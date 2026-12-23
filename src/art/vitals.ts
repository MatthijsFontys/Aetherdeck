import { icon, uri } from './icon'
import { gradient, nib, patch, shaded, softFilter, svg } from './rig'

// Light comes from the upper right, as on the characters.
const HEART = 'M24 43 C20 38.5 4 29 4 17.5 C4 10.5 9 6 14.5 6 C19 6 22.5 8.5 24 12 C25.5 8.5 29 6 33.5 6 C39 6 44 10.5 44 17.5 C44 29 28 38.5 24 43Z'
const SHIELD = 'M24 3 C28.5 7 35 9 43 9.5 C44 27 38 39 24 46 C10 39 4 27 5 9.5 C13 9 19.5 7 24 3Z'
const FACE = 'M24 9.2 C27.8 12.2 32.5 13.7 37.8 14.2 C38 26 34 34.8 24 40.2 C14 34.8 10 26 10.2 14.2 C15.5 13.7 20.2 12.2 24 9.2Z'

const heart = icon(
  shaded(HEART, 'url(#red)', '#651428', `
    ${patch('M0 12 C6 26 16 32 30 32 C34 32 38 30 42 26 L30 48 H0Z', '#b3123f', 0.55)}
    ${patch('M2 8 C4 22 10 32 24 44 L0 44Z', '#8f0f3a', 0.5, true)}
    ${nib([25, 39.5], [35, 33], [40, 26], 1.1, '#ff9d9a', 0.7)}
    ${patch('M29 13 C31 9 37 8.5 40 12.5 C42 15.5 41.5 19 39.5 20 C38 15.5 34 13 29 13Z', '#fff', 0.88)}
    <circle cx="38.6" cy="22.6" r="1.4" fill="#fff" opacity=".85"/>
    ${nib([8, 16], [9.5, 9.5], [16.5, 9.5], 1.5, '#ffd0cb', 0.8)}`, 2.6),
  softFilter(3) + '<linearGradient id="red" x1=".85" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#ff8482"/><stop offset=".45" stop-color="#f7475c"/><stop offset="1" stop-color="#d92450"/></linearGradient>',
)

const shield = icon(
  `${shaded(SHIELD, 'url(#rim)', '#263850', `
    ${patch('M24 0 L24 9.2 C20.2 12.2 15.5 13.7 10.2 14.2 L0 8Z', '#dfeaf7', 0.55)}
    ${patch('M24 40.2 L24 50 L4 40 L2 9 L10.2 14.2 C10 26 14 34.8 24 40.2Z', '#5f7799', 0.55)}
    ${nib([26, 5.8], [33, 10], [41, 10.9], 0.9, '#fff', 0.95)}
    ${nib([41.4, 13], [41.4, 27], [34, 36.5], 0.9, '#fff', 0.8)}`, 2.4)}
   ${shaded(FACE, 'url(#face)', '#4a607f', `
    ${patch('M24 5 V44 H6 V10Z', '#4a658c', 0.72)}
    ${patch('M8 12 L26 7 L40 13 V18 C30 14 18 15 8 20Z', '#2c4468', 0.3, true)}
    ${patch('M36 14 L30 12.8 L24 24 V36Z', '#ffffff', 0.5)}`, 1.3)}`,
  softFilter(1.4) + gradient('face', [[0, '#c3d5e8'], [1, '#86a1c2']]) +
    '<linearGradient id="rim" x1=".9" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#f3f8ff"/><stop offset=".5" stop-color="#b7c9de"/><stop offset="1" stop-color="#8197b5"/></linearGradient>',
)

// ---------------------------------------------------------------- health bar, drawn at the size it has on the stage

const W = 142
const H = 20
const pill = (inset: number, attrs: string) =>
  `<rect x="${inset}" y="${inset}" width="${W - inset * 2}" height="${H - inset * 2}" rx="${H / 2 - inset}" ${attrs}/>`
const sheen = (x: number, w: number, opacity: number) => `<path d="M${x} 0 h${w} l-9 ${H} h${-w}Z" fill="#fff" opacity="${opacity}"/>`

/** Goes on top of the fill: outline, light metal edge and the shadow it casts inside. */
const frame = (ink: string) =>
  uri(svg(`0 0 ${W} ${H}`, W * 3, H * 3, gradient('edge', [[0, '#fff2c8'], [0.45, '#f0c37a'], [1, '#c48a4c']]), `
    ${pill(3, `fill="none" stroke="${ink}" stroke-width="1" opacity=".65"`)}
    ${pill(2.1, 'fill="none" stroke="url(#edge)" stroke-width="1.3"')}
    ${pill(0.75, `fill="none" stroke="${ink}" stroke-width="1.5"`)}`))

/** As wide as the whole bar; the health decides how much of it shows. */
const fill = (light: string, base: string, shade: string, deep: string) =>
  uri(svg(`0 0 ${W} ${H}`, W * 3, H * 3, gradient('top', [[0.15, light], [0.6, base]]) + gradient('low', [[0, shade], [1, deep]]), `
    <rect width="${W}" height="${H}" fill="url(#top)"/>
    <rect y="11.5" width="${W}" height="9" fill="url(#low)"/>
    ${sheen(118, 9, 0.2)}${sheen(131, 3, 0.2)}
    <rect y="4.8" width="${W}" height="2.2" fill="#fff" opacity=".38"/>`))

/** Heart and block shield next to the health bars, and the two layers of the bar itself. */
export const vitalIcons = {
  heart,
  shield,
  heroFrame: frame('#1d4038'),
  heroFill: fill('#b4f088', '#68d158', '#43b04e', '#2b8a48'),
  enemyFrame: frame('#571a2c'),
  enemyFill: fill('#ffa392', '#f5565a', '#d93247', '#ab1f40'),
}
