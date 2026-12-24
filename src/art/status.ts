import type { School } from '../combat/cards'
import { uri } from './icon'
import { gradient, nib, patch, shaded, softFilter, svg } from './rig'

// Light comes from the upper right, as on the heart and shield. These are shown very small
// (38 and 21 pixels), so every plane is a big shape and there is no fine detail.
const draw = (defs: string, body: string) => uri(svg('0 0 48 48', 192, 192, defs, body))
const across = (id: string, stops: [number, string][]) => gradient(id, stops).replace('x1="0" y1="0" x2="0" y2="1"', 'x1=".9" y1="0" x2=".2" y2="1"')

// ---------------------------------------------------------------- sword, drawn pointing up around its guard and then tilted

const STEEL_INK = '#263850'
const WOOD_INK = '#4a2015'

const sword = draw(
  softFilter(1.2) +
    gradient('light', [[0, '#f1f6fc'], [1, '#c9d7e8']]) + gradient('dark', [[0, '#9db3cd'], [1, '#6f89ab']]) +
    gradient('guard', [[0, '#a84f2c'], [0.55, '#d97c42'], [1, '#f2a95f']], 'h') + across('knob', [[0, '#f2a95f'], [1, '#b25a30']]),
  `<g transform="translate(18.9 29.8) rotate(45)">
    ${shaded('M-3.7 0 H3.7 V13 H-3.7Z', '#a4562e', WOOD_INK, patch('M-4 0 H0 V14 H-4Z', '#7a3820', 1), 2)}
    ${shaded('M0 -37 L8.2 -25.6 L4.9 0 H-4.9 L-8.2 -25.6Z', 'url(#light)', STEEL_INK, `
      ${patch('M0 -40 H12 V2 H0Z', 'url(#dark)', 1)}
      ${patch('M-10 -16.4 L0 -22.4 V-17.2 L-10 -11.2Z', '#fff', 1)}
      ${patch('M-9 -6.5 H9 V2 H-9Z', '#2c4468', 0.55, true)}`, 2.4)}
    ${shaded('M-8.6 -3.2 H8.6 A3.2 3.2 0 0 1 8.6 3.2 H-8.6 A3.2 3.2 0 0 1 -8.6 -3.2Z', 'url(#guard)', WOOD_INK, `
      ${patch('M-14 .8 H14 V4 H-14Z', '#8a3a22', 0.6)}
      ${nib([-5, -1.4], [2, -1.6], [10, -1], 0.9, '#ffe0b0', 0.95)}`, 2.1)}
    ${shaded('M4.7 14.2 A4.7 4.7 0 1 1 -4.7 14.2 A4.7 4.7 0 1 1 4.7 14.2Z', 'url(#knob)', WOOD_INK, '<circle cx=".4" cy="11.9" r="1.2" fill="#ffe6bd"/>', 2.1)}
  </g>`,
)

// ---------------------------------------------------------------- burn

const FLAME = 'M30 2.6 C28.6 9 33 13 36 18.4 C37.8 16.8 38.6 15 38.6 12.6 C42.6 17.4 44.6 23.4 44.2 30 C43.5 39.6 35.6 45.6 24.5 45.6 C13 45.6 4.8 39.4 4.3 29.6 C4 22.6 7.6 18.6 8.6 12 C12.4 13.8 14.8 16.4 15.8 19.6 C16.6 12.4 21 5.6 30 2.6Z'

const burn = draw(
  softFilter(2) + gradient('body', [[0, '#ff7a2a'], [0.5, '#ff8f2e'], [1, '#f65a24']]) + gradient('core', [[0, '#ffd23f'], [0.6, '#ffe95e'], [1, '#fff6a8']]),
  shaded(FLAME, 'url(#body)', '#7c1622', `
    <ellipse cx="25" cy="34" rx="13" ry="12" fill="#ffb52e" filter="url(#soft)" opacity=".8"/>
    ${patch('M9.5 11 C10.5 20 6.5 24 8.5 32 C10.5 40 20 44 32 45.5 V50 H0 V11Z', '#d92a26', 0.75)}
    ${nib([39.8, 18], [43.4, 25], [41.6, 33], 1.1, '#ffd98a', 0.95)}
    ${nib([28.6, 8.6], [29.6, 13], [33.6, 18.4], 1, '#ffd98a', 0.95)}`, 2.4) +
    '<path d="M28 18 C27.4 22.8 35.5 27 35.5 34 C35.5 40 31 43 24.8 43 C18.4 43 14 39.6 14 34 C14 30.6 15.6 28.6 16 25.4 C18 26.4 19.2 27.6 19.8 29.2 C20.4 24.4 23 20 28 18Z" fill="url(#core)"/>',
)

// ---------------------------------------------------------------- strength

const ARROW = 'M24 2.8 L45.2 24 L38.6 30.6 L33 25 V45 L24 39.6 L15 45 V25 L9.4 30.6 L2.8 24Z'
const RED_INK = '#6b1226'
const strength = draw(
  across('lit', [[0, '#ff9c84'], [0.5, '#fb5a55'], [1, '#ea3a48']]) + gradient('dim', [[0, '#e23a4e'], [1, '#b81c40']]),
  shaded(ARROW, 'url(#lit)', RED_INK, `
    ${patch('M0 0 H24 V48 H0Z', 'url(#dim)', 1)}
    ${patch('M24 2 L46 24 L42.6 27.4 L24 8.8Z', '#ffe0d2', 0.95)}
    ${patch('M24 2 L2 24 L5.4 27.4 L24 8.8Z', '#ff7a72', 0.9)}
    ${patch('M33 25.5 V48 H30 V28.5Z', '#ffc3b2', 0.8)}`, 2.4),
)

// ---------------------------------------------------------------- crystals of the stag, one for every kind of magic

const crystal = (light: string, base: string, dark: string, ink: string) =>
  draw('', `
    ${shaded('M24 3 L37 17 L33 38 L24 45 L14 37 L11 16Z', base, ink, `
      ${patch('M24 3 L11 16 L14 37 L24 45 L21 20Z', dark, 1)}
      ${patch('M24 3 L37 17 L21 20Z', light, 1)}
      ${patch('M24 3 L11 16 L21 20Z', base, 1)}`, 2.8)}
    ${shaded('M37 25 L45 20 L42 34 L34 40Z', light, ink, '', 2.4)}`)

export const crystals: Record<School, string> = {
  fire: crystal('#ffc09c', '#ff6b4a', '#d32f33', '#6b1226'),
  storm: crystal('#fff3a8', '#ffcb36', '#dd9412', '#6e430a'),
  ward: crystal('#c8f0ff', '#4db2fa', '#256fd0', '#123a74'),
  arcane: crystal('#ead0ff', '#a968f2', '#6f35c4', '#371566'),
}

/** Enemy intent (38 pixels wide) and status effects (21 pixels wide). */
export const statusIcons = { sword, burn, strength }
