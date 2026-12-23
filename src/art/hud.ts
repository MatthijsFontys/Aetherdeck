import { gradient, radial, star, svg } from './rig'
import type { SpellId } from '../combat/cards'

const uri = (s: string) => `data:image/svg+xml,${encodeURIComponent(s)}`
const icon = (body: string, defs = '') => uri(svg('0 0 48 48', 96, 96, defs, body))
const O = 'stroke="#3d2747" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

export const icons = {
  heart: icon(`<path d="M24 42 C4 28 4 8 16 8 Q22 8 24 14 Q26 8 32 8 C44 8 44 28 24 42Z" fill="#f2475c" ${O}/><path d="M12 18 Q13 13 17 13" fill="none" stroke="#ffc0c8" stroke-width="3" stroke-linecap="round"/>`),
  shield: icon(`<path d="M24 4 Q32 10 42 10 Q44 34 24 45 Q4 34 6 10 Q16 10 24 4Z" fill="#a9bed8" ${O}/><path d="M24 10 Q30 15 37 15 Q37 32 24 39 Q11 32 11 15 Q18 15 24 10Z" fill="#55719a"/>`),
  sword: icon(`<path d="M42 5 L43 14 L22 34 L14 26 L33 6Z" fill="#dfe9f5" ${O}/><path d="M38 10 L18 30" stroke="#94a9c4" stroke-width="3"/><path d="M9 23 L25 39" stroke="#3d2747" stroke-width="9" stroke-linecap="round"/><path d="M9 23 L25 39" stroke="#f2b73f" stroke-width="4" stroke-linecap="round"/><path d="M14 34 L7 41" stroke="#3d2747" stroke-width="10" stroke-linecap="round"/><path d="M14 34 L7 41" stroke="#a05a32" stroke-width="5" stroke-linecap="round"/>`),
  burn: icon(`<path d="M25 3 C28 14 41 18 40 31 C39 41 32 45 24 45 C15 45 8 40 8 30 C8 22 14 20 15 12 C20 15 21 19 21 22 C25 17 26 11 25 3Z" fill="#ff6b2c" ${O}/><path d="M25 22 C27 28 33 30 32 36 C31 41 28 42 24 42 C19 42 16 39 17 34 C18 30 21 31 25 22Z" fill="#ffd24a"/>`),
  strength: icon(`<path d="M24 4 L43 23 H33 V44 H15 V23 H5Z" fill="#ff7d6b" ${O}/><path d="M24 11 L33 20" stroke="#ffd3c9" stroke-width="3" stroke-linecap="round"/>`),
  soundOn: icon(`<path d="M6 18 H14 L26 8 V40 L14 30 H6Z" fill="#fff" ${O}/><path d="M32 17 Q37 24 32 31 M37 11 Q46 24 37 37" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  soundOff: icon(`<path d="M6 18 H14 L26 8 V40 L14 30 H6Z" fill="#fff" ${O}/><path d="M33 18 L44 30 M44 18 L33 30" stroke="#ff9a8f" stroke-width="4" stroke-linecap="round"/>`),
  deck: icon(`<rect x="8" y="9" width="26" height="34" rx="4" fill="#8a5330" ${O} transform="rotate(-10 21 26)"/><rect x="14" y="6" width="26" height="35" rx="4" fill="#c98947" ${O}/><path d="M27 14 L34 23.5 L27 33 L20 23.5Z" fill="#ffe08a" stroke="#8a5330" stroke-width="2"/>`),
  discard: icon(`<path d="M10 42 V20 Q10 5 24 5 Q38 5 38 20 V42Z" fill="#a7b0bd" ${O}/><path d="M24 13 V31 M17 20 H31" stroke="#5a6472" stroke-width="4" stroke-linecap="round"/><path d="M5 43 H43" stroke="#3d2747" stroke-width="5" stroke-linecap="round"/>`),
}

const art = (defs: string, body: string) => uri(svg('0 0 160 110', 320, 220, defs, `<rect width="160" height="110" fill="url(#bg)"/>${body}`))
const at = 'cx="0.5" cy="0.5" r="0.7"'
const rays = (c: string) =>
  Array.from({ length: 12 }, (_, i) => `<path d="M80 55 L76 -60 L84 -60Z" transform="rotate(${i * 30} 80 55)" fill="${c}" opacity=".22"/>`).join('')
const sparkle = (x: number, y: number, r: number, c = '#fff') =>
  `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z" fill="${c}"/>`

export const cardArt: Record<SpellId, string> = {
  fireball: art(
    radial('bg', [[0, '#ff9b3d'], [0.6, '#b93322'], [1, '#5c1620']], at) + gradient('f', [[0, '#ff5a2a'], [1, '#ffa32e']], 'd'),
    `${rays('#ffd35a')}
     <path d="M148 4 Q124 16 116 14 Q122 4 118 -4 Q84 10 74 24 Q40 24 32 58 Q30 96 68 98 Q104 98 108 66 Q124 52 122 38 Q134 30 148 4Z" fill="url(#f)" stroke="#7d1b18" stroke-width="4" stroke-linejoin="round"/>
     <path d="M112 30 Q92 32 84 38 Q50 36 46 64 Q48 88 70 87 Q94 86 95 62 Q108 50 112 30Z" fill="#ffc93f"/>
     <circle cx="70" cy="66" r="13" fill="#fffbe0"/>
     ${sparkle(24, 24, 7, '#ffe08a')}${sparkle(134, 78, 9, '#ffe08a')}${sparkle(122, 98, 5, '#ffe08a')}`,
  ),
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
