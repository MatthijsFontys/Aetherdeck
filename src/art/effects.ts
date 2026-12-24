import { fireballArt } from './fireball'
import { radial, softFilter, star, svg } from './rig'

/** Lines of a magic circle: two rings with runes in between, and a star of two squares. */
function sigil(): string {
  const around = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => `<g transform="rotate(${(i * 360) / count} 200 200)">${draw(i)}</g>`).join('')
  const runes = ['M194 24 V46 M194 26 L205 33 L194 39', 'M200 24 V46 M192 30 L208 40 M208 30 L192 40', 'M193 46 L200 24 L207 46 M196 38 H204', 'M194 24 H206 L194 46 H206']
  return `<circle cx="200" cy="200" r="188"/><circle cx="200" cy="200" r="154"/><circle cx="200" cy="200" r="76"/>
    ${around(2, (i) => `<rect x="91" y="91" width="218" height="218" transform="rotate(${i * 45} 200 200)"/>`)}
    ${around(16, (i) => `<path d="${runes[i % 4]}"/>`)}${around(8, () => '<circle cx="200" cy="107" r="7"/>')}`
}

/** Textures for spells and particles: name -> SVG. */
export const effects: Record<string, string> = {
  glow: svg('0 0 64 64', 64, 64, radial('g', [[0, '#ffffff', 1], [0.35, '#ffffff', 0.6], [1, '#ffffff', 0]]), '<circle cx="32" cy="32" r="32" fill="url(#g)"/>'),
  shadow: svg('0 0 200 50', 300, 75, radial('g', [[0, '#2f5a2a', 0.55], [0.7, '#2f5a2a', 0.4], [1, '#2f5a2a', 0]]), '<ellipse cx="100" cy="25" rx="100" ry="25" fill="url(#g)"/>'),
  spark: svg('0 0 40 40', 60, 60, '', '<path d="M20 0 Q22 18 40 20 Q22 22 20 40 Q18 22 0 20 Q18 18 20 0Z" fill="#fff"/>'),
  star: svg('0 0 48 48', 72, 72, '', star(24, 25, 19, 'fill="#ffdf6b" stroke="#c97f1e" stroke-width="4"')),
  bubble: svg('0 0 40 40', 60, 60, '', '<circle cx="20" cy="20" r="17" fill="#d8ecff" fill-opacity=".55" stroke="#8f86d8" stroke-width="3"/><path d="M11 17 Q13 10 20 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
  note: svg('0 0 48 48', 72, 72, '', '<path d="M18 35 V9 L41 4 V29" fill="none" stroke="#3d2747" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="13" cy="37" rx="9" ry="7" fill="#fff" stroke="#3d2747" stroke-width="3"/><ellipse cx="36" cy="31" rx="9" ry="7" fill="#fff" stroke="#3d2747" stroke-width="3"/><path d="M18 35 V9 L41 4 V29 M18 15 L41 10" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>'),
  petal: svg('0 0 24 24', 36, 36, '', '<path d="M4 20 Q2 6 20 4 Q22 18 4 20Z" fill="#ffc4dc" stroke="#f29cc0" stroke-width="1.5"/>'),
  flame: svg('0 0 48 48', 72, 72, '', '<path d="M25 3 C28 14 41 18 40 31 C39 41 32 45 24 45 C15 45 8 40 8 30 C8 22 14 20 15 12 C20 15 21 19 21 22 C25 17 26 11 25 3Z" fill="#ff6b2c" stroke="#b5351d" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 22 C27 28 33 30 32 36 C31 41 28 42 24 42 C19 42 16 39 17 34 C18 30 21 31 25 22Z" fill="#ffd24a"/>'),
  ring: svg('0 0 200 200', 300, 300, '', '<circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-width="12"/>'),
  sigil: svg('0 0 400 400', 600, 600, softFilter(5), `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="#8a4dff" stroke-width="11" opacity=".85" filter="url(#soft)">${sigil()}</g><g stroke="#fff3cf" stroke-width="4.5">${sigil()}</g></g>`),
  root: svg(
    '0 0 62 150', 93, 225,
    '<linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#e8b071"/><stop offset=".45" stop-color="#b8743f"/><stop offset="1" stop-color="#8a5330"/></linearGradient>',
    `<path d="M6 150 C16 116 24 92 17 62 C13 42 6 26 9 4 C24 20 38 42 41 66 C44 96 46 122 57 150Z" fill="url(#r)" stroke="#4a2716" stroke-width="5" stroke-linejoin="round"/>
     <path d="M41 74 C48 68 52 62 53 54 C44 56 39 60 37 64Z" fill="#b8743f" stroke="#4a2716" stroke-width="4" stroke-linejoin="round"/>
     <path d="M20 140 C28 112 32 90 26 62 M34 142 C36 120 37 108 35 92" fill="none" stroke="#6b3d20" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  ),
  // Both are white, so a tint gives them their colour.
  clod: svg('0 0 48 44', 72, 66, '', '<path d="M7 25 C4 15 13 7 22 7 C29 3 40 9 41 18 C47 26 40 37 31 37 C22 42 9 37 7 25Z" fill="#e4dcd6" stroke="#6b5650" stroke-width="3.5" stroke-linejoin="round"/><path d="M13 21 C14 14 21 11 27 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M36 25 C35 31 30 33 24 33" fill="none" stroke="#a8948c" stroke-width="4" stroke-linecap="round"/>'),
  gem: svg('0 0 32 56', 48, 84, '', '<path d="M16 3 L28 16 V38 L16 53 L4 38 V16Z" fill="#e6e6f2" stroke="#7c7ca6" stroke-width="3" stroke-linejoin="round"/><path d="M16 3 L12 18 L4 16Z M16 3 L28 16 L12 18Z" fill="#fff"/><path d="M12 18 V40 L16 53 L28 38 V16Z" fill="#b9b9d8" opacity=".6"/><path d="M8 21 V34" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
  drop: svg('0 0 40 56', 60, 84, '', '<path d="M20 3 C24 16 36 26 36 38 A16 16 0 0 1 4 38 C4 26 16 16 20 3Z" fill="#fff" fill-opacity=".85"/><path d="M11 38 Q11 46 18 49" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
  fireball: fireballArt.projectile,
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
     <path d="M226 232 Q252 206 258 172" fill="none" stroke="#e3c4ff" stroke-width="9" stroke-linecap="round" opacity=".75"/>`,
  ),
}
