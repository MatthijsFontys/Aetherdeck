import { gradient, radial, star, svg } from './rig'

/** Textures for spells and particles: name -> SVG. */
export const effects: Record<string, string> = {
  glow: svg('0 0 64 64', 64, 64, radial('g', [[0, '#ffffff', 1], [0.35, '#ffffff', 0.6], [1, '#ffffff', 0]]), '<circle cx="32" cy="32" r="32" fill="url(#g)"/>'),
  shadow: svg('0 0 200 50', 300, 75, radial('g', [[0, '#2f5a2a', 0.55], [0.7, '#2f5a2a', 0.4], [1, '#2f5a2a', 0]]), '<ellipse cx="100" cy="25" rx="100" ry="25" fill="url(#g)"/>'),
  spark: svg('0 0 40 40', 60, 60, '', '<path d="M20 0 Q22 18 40 20 Q22 22 20 40 Q18 22 0 20 Q18 18 20 0Z" fill="#fff"/>'),
  star: svg('0 0 48 48', 72, 72, '', star(24, 25, 19, 'fill="#ffdf6b" stroke="#c97f1e" stroke-width="4"')),
  bubble: svg('0 0 40 40', 60, 60, '', '<circle cx="20" cy="20" r="17" fill="#d8ecff" fill-opacity=".55" stroke="#8f86d8" stroke-width="3"/><path d="M11 17 Q13 10 20 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
  petal: svg('0 0 24 24', 36, 36, '', '<path d="M4 20 Q2 6 20 4 Q22 18 4 20Z" fill="#ffc4dc" stroke="#f29cc0" stroke-width="1.5"/>'),
  flame: svg('0 0 48 48', 72, 72, '', '<path d="M25 3 C28 14 41 18 40 31 C39 41 32 45 24 45 C15 45 8 40 8 30 C8 22 14 20 15 12 C20 15 21 19 21 22 C25 17 26 11 25 3Z" fill="#ff6b2c" stroke="#b5351d" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 22 C27 28 33 30 32 36 C31 41 28 42 24 42 C19 42 16 39 17 34 C18 30 21 31 25 22Z" fill="#ffd24a"/>'),
  ring: svg('0 0 200 200', 300, 300, '', '<circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-width="12"/>'),
  fireball: svg(
    '0 0 150 100', 225, 150,
    radial('halo', [[0, '#ffd35a', 0.9], [0.5, '#ff8a2b', 0.45], [1, '#ff6a1b', 0]]) + gradient('f', [[0, '#ff5a2a'], [1, '#ff9a2e']], 'h'),
    `<circle cx="100" cy="50" r="50" fill="url(#halo)"/>
     <path d="M10 44 Q34 44 48 32 Q40 22 24 20 Q60 10 86 20 Q126 14 132 50 Q126 86 90 82 Q62 90 30 80 Q46 76 50 66 Q34 66 16 60 Q32 56 36 50 Q24 48 10 44Z" fill="url(#f)" stroke="#a82a1c" stroke-width="4" stroke-linejoin="round"/>
     <path d="M54 48 Q74 28 98 32 Q120 36 120 52 Q116 70 94 70 Q74 72 60 60 Q68 58 70 54 Q62 52 54 48Z" fill="#ffc93f"/>
     <circle cx="100" cy="51" r="12" fill="#fffbe0"/>`,
  ),
  arcane: svg(
    '0 0 90 90', 135, 135,
    radial('halo', [[0, '#e9b6ff', 1], [0.4, '#b45cff', 0.6], [1, '#8a3dff', 0]]),
    '<circle cx="45" cy="45" r="45" fill="url(#halo)"/><path d="M45 12 Q48 42 78 45 Q48 48 45 78 Q42 48 12 45 Q42 42 45 12Z" fill="#fff" stroke="#c77bff" stroke-width="3" stroke-linejoin="round"/>',
  ),
  shieldBubble: svg(
    '0 0 300 300', 450, 450,
    radial('b', [[0, '#9fdcff', 0.05], [0.7, '#7cc4ff', 0.25], [1, '#6fb2ff', 0.75]]),
    `<circle cx="150" cy="150" r="140" fill="url(#b)" stroke="#eaf8ff" stroke-width="6"/>
     <path d="M52 118 Q72 60 128 44" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".9"/>
     <circle cx="48" cy="146" r="7" fill="#fff" opacity=".9"/>
     <path d="M150 102 Q174 118 198 118 Q198 176 150 202 Q102 176 102 118 Q126 118 150 102Z" fill="#dff3ff" fill-opacity=".35" stroke="#fff" stroke-width="6" stroke-linejoin="round" opacity=".8"/>`,
  ),
}
