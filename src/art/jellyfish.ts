import { gradient, radial, type Part, type RigArt } from './rig'

const LINE = '#6a5aa8'
const line = (w = 5) => `stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

const defs = [
  '<linearGradient id="bell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbd3f3"/><stop offset=".35" stop-color="#c9e6ff"/><stop offset=".7" stop-color="#bfd4ff"/><stop offset="1" stop-color="#dcb9f7"/></linearGradient>',
  gradient('pink', [[0, '#d9b3f2'], [1, '#ffb3dc']]),
  gradient('blue', [[0, '#b9b8f5'], [1, '#9fe3ff']]),
  gradient('jeye', [[0, '#2b1c55'], [1, '#7b4fd0']]),
  radial('bulb', [[0, '#ffffff'], [1, '#ff9fd8']], 'cx="0.35" cy="0.35" r="0.75"'),
].join('')

/** A wavy tentacle that hangs down from (x, 196). */
function tentacle(i: number, x: number, len: number, w: number, bend: number, fill: string): Part {
  const y = 196
  const end = y + len
  const path = `M${x - w} ${y} C${x - w - bend} ${y + len * 0.35} ${x - w + bend} ${y + len * 0.65} ${x - 3 + bend * 0.4} ${end} Q${x + 3 + bend * 0.4} ${end + 7} ${x + 7 + bend * 0.4} ${end - 2} C${x + w + bend} ${y + len * 0.65} ${x + w - bend} ${y + len * 0.35} ${x + w} ${y}Z`
  return {
    name: `tentacle${i}`,
    box: [x - 40, y - 10, 80, len + 30],
    pivot: [x, y + 2],
    svg: `<path d="${path}" fill="url(#${fill})" ${line(4)}/>`,
  }
}

const eye = (cx: number) => `
  <ellipse cx="${cx}" cy="146" rx="13" ry="17" fill="url(#jeye)"/>
  <circle cx="${cx + 4}" cy="139" r="5.5" fill="#fff"/>
  <circle cx="${cx - 4}" cy="154" r="3" fill="#fff" opacity=".8"/>`

const antenna = (name: string, path: string, x: number, y: number, pivot: [number, number]): Part => ({
  name,
  parent: 'bell',
  box: [Math.min(x, pivot[0]) - 22, y - 22, Math.abs(x - pivot[0]) + 44, pivot[1] - y + 30],
  pivot,
  svg: `<path d="${path}" fill="none" ${line(5)}/><circle cx="${x}" cy="${y}" r="13" fill="url(#bulb)" ${line(4)}/>`,
})

export const jellyfishArt: RigArt = {
  origin: [150, 330],
  defs,
  parts: [
    tentacle(0, 66, 84, 9, -14, 'pink'),
    tentacle(1, 236, 86, 9, 14, 'pink'),
    tentacle(2, 106, 104, 10, 12, 'blue'),
    tentacle(3, 198, 100, 10, -12, 'blue'),
    tentacle(4, 134, 88, 9, -10, 'pink'),
    tentacle(5, 168, 108, 10, 12, 'blue'),
    {
      name: 'bell',
      box: [6, 34, 288, 186],
      pivot: [150, 200],
      svg: `
        <path d="M40 172 C14 158 18 116 52 110 C54 74 94 56 122 70 C146 42 198 48 208 80 C244 74 266 102 256 126 C288 138 284 176 256 182 C242 206 212 204 200 194 C184 212 152 210 142 196 C124 212 92 208 84 194 C62 202 44 190 40 172Z" fill="url(#bell)" ${line(6)}/>
        <path d="M44 170 C62 184 80 184 92 178 C110 194 130 192 144 180 C164 194 184 192 200 178 C220 188 244 184 268 164 C270 174 264 180 256 182 C242 206 212 204 200 194 C184 212 152 210 142 196 C124 212 92 208 84 194 C62 202 44 190 44 170Z" fill="#a98ce6" opacity=".35"/>
        <path d="M66 112 C70 90 90 78 110 80 M138 72 C152 60 176 60 188 70" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/>
        <circle cx="58" cy="132" r="5" fill="#fff" opacity=".8"/>
        <circle cx="232" cy="104" r="6" fill="#fff" opacity=".6"/>
        <ellipse cx="86" cy="166" rx="14" ry="8" fill="#ff94c8" opacity=".6"/>
        <ellipse cx="214" cy="166" rx="14" ry="8" fill="#ff94c8" opacity=".6"/>
        <path d="M136 158 Q150 164 164 158 Q162 178 150 178 Q138 178 136 158Z" fill="#a33a72" stroke="#4a2f6e" stroke-width="3" stroke-linejoin="round"/>
        <path d="M142 172 Q150 166 158 172 Q155 177 150 177 Q145 177 142 172Z" fill="#ff9cc4"/>`,
    },
    { name: 'eyes', parent: 'bell', box: [90, 122, 120, 46], pivot: [150, 146], svg: `${eye(112)}${eye(188)}` },
    {
      name: 'eyesHurt',
      parent: 'bell',
      hidden: true,
      box: [90, 122, 120, 46],
      pivot: [150, 146],
      svg: `<path d="M100 134 L122 146 L100 158 M200 134 L178 146 L200 158" fill="none" stroke="#3c2768" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
    antenna('antennaL', 'M112 74 C104 46 90 34 70 34', 66, 34, [112, 74]),
    antenna('antennaR', 'M188 66 C194 40 208 28 230 28', 234, 28, [188, 66]),
  ],
}
