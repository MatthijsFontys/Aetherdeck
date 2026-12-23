import type { School } from '../combat/cards'
import { uri } from './icon'
import { gradient, radial, svg } from './rig'

/** Everything that differs between two card frames. The drawing itself is the same for every card. */
interface FrameColors {
  /** Thin outline around every part. */
  ink: string
  /** Outer border: lit side, shaded side. */
  frame: [string, string]
  /** Ribbon, picture border and clasp: light, middle, dark. */
  trim: [string, string, string]
  /** Behind the text: top, bottom. */
  panel: [string, string]
  /** Mana gem: centre, middle, ring. */
  gem: [string, string, string]
}

const COLORS: Record<School, FrameColors> = {
  fire: { ink: '#43131a', frame: ['#c9473a', '#8c2527'], trim: ['#ffb096', '#e57a62', '#a8483c'], panel: ['#33211f', '#4a3230'], gem: ['#ffe27a', '#f59a2c', '#b5301c'] },
  ward: { ink: '#142d52', frame: ['#3a82bd', '#1f5590'], trim: ['#cfe3f0', '#8fb2cf', '#557a9e'], panel: ['#1b3550', '#2a4d68'], gem: ['#b5f3ff', '#43b7ea', '#1f62a6'] },
  storm: { ink: '#1a2c50', frame: ['#3486b8', '#1c5684'], trim: ['#ffe39a', '#ecb04c', '#a96a24'], panel: ['#1a3650', '#294f69'], gem: ['#b5f3ff', '#43b7ea', '#1f62a6'] },
  arcane: { ink: '#2a1450', frame: ['#8250b4', '#54307f'], trim: ['#e6c3ff', '#b27ee0', '#7446a6'], panel: ['#2a1c42', '#43305f'], gem: ['#e3c4ff', '#9a5ee6', '#53278f'] },
}

/** The card is 152x212. The gem and the ribbon stick out, so both layers have this much room around it. */
const ROOM = 12
const layer = (defs: string, body: string) => uri(svg(`${-ROOM} ${-ROOM} ${152 + ROOM * 2} ${212 + ROOM * 2}`, (152 + ROOM * 2) * 4, (212 + ROOM * 2) * 4, defs, body))

/** Lower edge of the picture. Matches the clip-path of .card .art in style.css. */
const WINDOW = 'M14 30 V108 L76 123 L138 108 V30'

function drawBack({ ink, frame, trim, panel }: FrameColors): string {
  return layer(
    gradient('frame', [[0, frame[0]], [1, frame[1]]], 'd') + gradient('panel', [[0.5, panel[0]], [1, panel[1]]]),
    `<rect x="1" y="1" width="150" height="210" rx="9" fill="url(#frame)" stroke="${ink}" stroke-width="2"/>
     <path d="M3 200 V11 Q3 3 11 3 H141" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".3"/>
     <path d="M149 14 V201 Q149 209 141 209 H12" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>
     <rect x="12" y="24" width="128" height="177" rx="5" fill="url(#panel)" stroke="${ink}" stroke-width="4.5"/>
     <rect x="12" y="24" width="128" height="177" rx="5" fill="none" stroke="${trim[1]}" stroke-width="1.8"/>`,
  )
}

function drawFront({ ink, trim, gem }: FrameColors): string {
  const tail = `<path d="M-6 49 L4 28 L20 34 V42.500 Q7 42 -6 49Z" fill="url(#tail)" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`
  return layer(
    gradient('ribbon', [[0, trim[0]], [0.35, trim[1]], [1, trim[1]]]) +
      gradient('tail', [[0, trim[2]], [1, trim[1]]], 'h') +
      `<linearGradient id="bend"><stop offset="0" stop-color="${trim[2]}" stop-opacity=".75"/><stop offset=".16" stop-color="${trim[2]}" stop-opacity="0"/><stop offset=".86" stop-color="${trim[2]}" stop-opacity="0"/><stop offset="1" stop-color="${trim[2]}" stop-opacity=".75"/></linearGradient>` +
      radial('gem', [[0, gem[0]], [0.45, gem[1]], [1, gem[1]]], 'cx=".42" cy=".36" r=".7"'),
    `<g fill="none" stroke-linejoin="round">
       <path d="M17 112.300 L76 127.500 L135 112.300" stroke="#000" stroke-width="7" opacity=".22"/>
       <path d="${WINDOW}" stroke="${ink}" stroke-width="6.4"/>
       <path d="${WINDOW}" stroke="${trim[1]}" stroke-width="3.8"/>
       <path d="M13 34 V108.600 L76 124 L139 108.600 V34" stroke="${trim[0]}" stroke-width="1.1" opacity=".85"/>
     </g>
     <rect x="60.500" y="116" width="31" height="13.500" rx="3.500" fill="url(#ribbon)" stroke="${ink}" stroke-width="1.8"/>
     <path d="M64 118.600 H88" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>

     <path d="M16 38 Q76 30 136 38 V42 Q76 34 16 42Z" fill="#000" opacity=".28"/>
     ${tail}<g transform="translate(152 0) scale(-1 1)">${tail}</g>
     <path d="M0 13 Q76 2 152 13 L140 37 Q76 27.500 12 37Z" fill="url(#ribbon)"/>
     <path d="M0 13 Q76 2 152 13 L140 37 Q76 27.500 12 37Z" fill="url(#bend)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>
     <path d="M22 12.400 Q76 6.200 147 14.200" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>

     <circle cx="10" cy="11" r="18" fill="${ink}"/>
     <circle cx="10" cy="11" r="16.400" fill="${gem[2]}"/>
     <circle cx="10" cy="11" r="12.800" fill="url(#gem)"/>
     <path d="M-2.500 15 Q2 24 13 23.600 Q5 20.500 3 13Z M19 3 Q23.500 9 21.600 16 Q18.500 11 19 3Z" fill="${gem[2]}" opacity=".38"/>
     <path d="M-1.500 8 Q1 0 9 -1.200" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".8"/>
     <circle cx="10" cy="11" r="14.800" fill="none" stroke="${gem[1]}" stroke-width="1.1" opacity=".75"/>`,
  )
}

/** Two layers per school. The picture of the card goes in between. */
export const cardFrames = Object.fromEntries(
  Object.entries(COLORS).map(([school, colors]) => [school, { back: drawBack(colors), front: drawFront(colors) }]),
) as Record<School, { back: string; front: string }>
