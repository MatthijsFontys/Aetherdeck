import { fireballArt } from './fireball'
import { uri } from './icon'
import { gradient, radial, star, svg } from './rig'
import type { SpellId } from '../combat/cards'

const art = (defs: string, body: string) => uri(svg('0 0 160 110', 320, 220, defs, `<rect width="160" height="110" fill="url(#bg)"/>${body}`))
const at = 'cx="0.5" cy="0.5" r="0.7"'
const rays = (c: string) =>
  Array.from({ length: 12 }, (_, i) => `<path d="M80 55 L76 -60 L84 -60Z" transform="rotate(${i * 30} 80 55)" fill="${c}" opacity=".22"/>`).join('')
const sparkle = (x: number, y: number, r: number, c = '#fff') =>
  `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z" fill="${c}"/>`

export const cardArt: Record<SpellId, string> = {
  fireball: uri(fireballArt.card),
  shield: art(
    radial('bg', [[0, '#7fd0ff'], [0.6, '#2c6fc4'], [1, '#173a78']], at) + gradient('s', [[0, '#bfe9ff'], [1, '#4b9bea']]),
    `${rays('#dff5ff')}
     <path d="M80 10 Q98 22 118 22 Q120 74 80 101 Q40 74 42 22 Q62 22 80 10Z" fill="#eaf8ff" stroke="#1c3c74" stroke-width="4" stroke-linejoin="round"/>
     <path d="M80 21 Q95 31 109 32 Q109 69 80 89 Q51 69 51 32 Q65 31 80 21Z" fill="url(#s)"/>
     <path d="M80 21 Q95 31 109 32 Q109 69 80 89Z" fill="#2f78cf" opacity=".45"/>
     <path d="M59 40 Q59 58 70 71" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
     ${sparkle(24, 30, 9)}${sparkle(138, 26, 7)}${sparkle(136, 84, 10)}${sparkle(22, 86, 6)}`,
  ),
  lightning: art(
    radial('bg', [[0, '#ffe98a'], [0.55, '#4f6fb8'], [1, '#1f2c5e']], at) + gradient('l', [[0, '#fff6b0'], [1, '#ffbe2e']]),
    `${rays('#fff3a8')}
     <path d="M14 0 L30 26 L20 34 L40 62 M146 110 L132 82 L142 74 L122 48 M150 6 L132 24 L138 34 M8 104 L28 88 L22 78" fill="none" stroke="#fff6c4" stroke-width="3" stroke-linejoin="round" opacity=".9"/>
     <path d="M92 -4 L52 58 H76 L58 114 L112 44 H86 L112 -4Z" fill="url(#l)" stroke="#8a4d12" stroke-width="4" stroke-linejoin="round"/>
     <path d="M92 4 L64 50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`,
  ),
  arcane: art(
    radial('bg', [[0, '#e59bff'], [0.5, '#7a34c4'], [1, '#2c1259']], at) + radial('core', [[0, '#ffffff'], [0.4, '#f6c8ff'], [1, '#c45cff', 0]]),
    `${rays('#f0b8ff')}
     <ellipse cx="80" cy="55" rx="64" ry="22" fill="none" stroke="#ff9df2" stroke-width="5" transform="rotate(-18 80 55)" opacity=".9"/>
     <ellipse cx="80" cy="55" rx="58" ry="20" fill="none" stroke="#b58bff" stroke-width="4" transform="rotate(28 80 55)" opacity=".9"/>
     <circle cx="80" cy="55" r="38" fill="url(#core)"/>
     ${sparkle(80, 55, 44)}
     ${star(24, 24, 7, 'fill="#ffd7fb"')}${star(138, 88, 8, 'fill="#ffd7fb"')}${sparkle(134, 20, 8)}${sparkle(26, 88, 8)}`,
  ),
}
