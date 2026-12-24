import { uri } from './icon'
import { svg } from './rig'

/** Drawn over a card in your hand, with the same edges as its frame. */
const overlay = (body: string) => uri(svg('-12 -12 176 236', 352, 472, '', body))

const root = (d: string, width: number) =>
  [['#4a2716', width + 6], ['#a8683a', width], ['#d79a5e', width * 0.32]]
    .map(([color, w], i) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${i === 2 ? 'transform="translate(-1.5 -1.5)"' : ''}/>`)
    .join('')
const leaf = (x: number, y: number, turn: number) =>
  `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0 C4 -13 16 -16 26 -12 C22 -1 12 5 0 0Z" fill="#8ed04a" stroke="#3f6a24" stroke-width="2.5" stroke-linejoin="round"/>`

export const cardMarks = {
  /** Roots of the Old Oak, that grow around the card from below. */
  roots: overlay(`<g transform="translate(76 218) scale(.9) translate(-76 -218)">
    ${root('M20 218 C2 180 34 160 8 128 C-4 112 -8 100 -3 82', 11)}
    ${root('M132 218 C160 186 122 160 146 128 C158 110 152 92 158 72', 11)}
    ${root('M8 128 C40 104 70 126 98 98 C116 82 134 88 154 60', 8)}
    ${root('M146 128 C112 150 84 116 52 90 C36 78 16 82 -3 58', 8)}
    ${root('M58 219 C52 204 66 196 60 184 M96 219 C102 204 90 198 97 186', 7)}
    ${leaf(18, 84, -18)}${leaf(142, 78, 215)}${leaf(4, 152, 150)}${leaf(147, 158, 10)}</g>`),
  /** Lightning of the Storm Falcon, around the card it aims at. */
  lightning: overlay(['#3a2466', '#ffd43a', '#fffbe0'].map((color, i) =>
    `<path d="M38 -1 L58 4 L70 -5 L84 5 L150 -1 L145 52 L156 66 L144 80 L152 212 L96 206 L82 216 L70 206 L1 212 L7 150 L-5 136 L8 120 L2 38" fill="none" stroke="${color}" stroke-width="${[11, 6, 2][i]}" stroke-linejoin="miter"/>`).join('')),
}
