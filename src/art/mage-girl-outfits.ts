import { INK as MAGE_INK, outline, pieces as his } from './mage'
import { INK, defs, mageGirlArt, moved, pieces } from './mage-girl'
import { nib, patch, shaded, type Part, type RigArt } from './rig'

// What the outfit sketches of the girl mage share. Sketches only: nothing in the game uses these files.
// Her face, hair, pose and staff always come from the drawing in the game.

type Point = [number, number]

export const drawn = (name: string) => mageGirlArt.parts.find((part) => part.name === name)!.svg

/** Swaps colours in a finished drawing. */
export const painted = (svg: string, colors: Record<string, string>) => Object.entries(colors).reduce((result, [from, to]) => result.replaceAll(from, to), svg)

/** Her head as it is, with only the underside of the brim in other colours. */
export const headUnder = (ink: string, dark: string, glow: string) => painted(drawn('head'), { [INK.plum]: ink, '#381636': dark, '#dd8fc4': glow })

interface Outfit {
  /** Gradients. One with the name of a gradient from the usual outfit takes its place. */
  defs: string
  /** The new drawings, by part. */
  parts: Record<string, string>
  /** New parts, each behind an existing one. */
  behind?: Record<string, Part>
}

export const dressed = (outfit: Outfit): RigArt => ({
  ...mageGirlArt,
  defs: outfit.defs + defs, // the first gradient with a name wins
  parts: mageGirlArt.parts.flatMap((part) => {
    const svg = outfit.parts[part.name]
    const roomy: Part['box'] = part.parent ? part.box : [0, 60, 980, 1010]
    return [...(outfit.behind?.[part.name] ? [outfit.behind[part.name]] : []), svg === undefined ? part : { ...part, box: roomy, svg }]
  }),
})

// ---------------------------------------------------------------- arms and legs, without clothes on

export const ARM_BACK = '350,372! 312,402 280,446 258,492 256,524 270,546 292,556! 306,548 316,530 314,512! 336,490 366,456 392,400!'
export const FOREARM_BACK = '286,508! 330,518 384,525! 386,546 380,570! 330,564 272,550!'
export const ARM_FRONT = '546,396 566,388 586,398 608,424 624,452 628,480 620,508 606,526! 578,522 558,498 546,460 540,424!'
export const FOREARM_FRONT = '604,478! 636,476 668,484 696,486! 698,530! 664,526 600,526!'
export const LEG_L = '392,650! 383,700 384,750 380,800 377,850 379,900 383,950 380,995! 413,995! 415,950 424,900 432,850 438,800 450,740 462,650!'
export const LEG_R = '492,650! 496,690 505,750 509,800 512,850 522,900 536,946 541,990! 600,985! 587,940 577,888 570,840 569,800 576,730 572,650!'

/** Her hand on her hip. */
export const HAND = `${shaded(outline('372,532! 394,525 412,530 424,540! 431,547 428,555! 431,562 424,569! 420,577 406,579 388,574 370,562!'), 'url(#skin)', INK.skin, `${patch('M368 560 H430 V580 H368Z', '#e0946f', 0.45)}${nib([400, 543], [414, 548], [428, 555], 2, INK.skin)}${nib([398, 557], [412, 563], [424, 569], 2, INK.skin)}`, 4)}`

export const STAFF = `<circle cx="828" cy="182" r="100" fill="url(#halo)"/>${moved('translate(577 945) rotate(18.07)', pieces.staff + pieces.moon)}${his.thumb}`
/** The hand around the staff. The end of the glove gets the colour of the sleeve. */
export const fist = (glove: string) => painted(his.fist, { '#8a5b46': glove, '#45291f': '#cf8263', [MAGE_INK.leather]: INK.skin })

/** Both boots, from the given height down. */
export const bootL = (top: number, fill: string, ink: string, inside: string) =>
  shaded(outline(`376,${top}! 380,945 377,975 366,1000 352,1022 349,1038 362,1050 386,1052 406,1046 415,1028 413,1000 413,972 417,945 ${424 - (top - 905) * 0.15},${top}!`), fill, ink, inside)
export const bootR = (top: number, fill: string, ink: string, inside: string) =>
  shaded(outline(`${521 + (top - 905) * 0.36},${top}! 536,946 541,980 540,1017! 559,1020 563,1008! 582,1014 602,1026 628,1031 650,1025 649,1010 632,997 610,981 593,960 ${579 + (top - 905) * 0.2},${top}!`), fill, ink, inside)
export const SOLES = `${patch('M342 1028 C366 1046 392 1044 420 1028 L420 1060 L342 1060Z', '#2b1420', 0.4)}${patch('M536 1003 C576 1006 606 1022 656 1012 L656 1040 L534 1040Z', '#2b1420', 0.4)}`
/** The shadow of the skirt, and of the side away from the light. */
export const LEG_SHADE = `${patch('M360 630 H590 V738 Q540 762 486 744 Q430 768 360 748Z', '#1d1233', 0.3)}${patch('M366 640 C392 740 386 860 396 1000 L370 1000 L366 760Z', '#1d1233', 0.25)}${patch('M480 640 C508 740 514 860 552 1000 L530 1000 L490 800Z', '#1d1233', 0.25)}`

// ---------------------------------------------------------------- clothes

interface Skirt {
  waist: [left: number, right: number, y: number]
  left: Point
  right: Point
  waves: number
  /** How far the hem hangs down in every wave. Pleats are pointed. */
  depth: number
  pleats?: boolean
}

/** A skirt that flares out from the waist: its shape, its hem, the points between the waves, and its folds. */
export function skirt({ waist: [x1, x2, y], left, right, waves, depth, pleats }: Skirt) {
  const points = Array.from({ length: waves + 1 }, (_, i): Point => {
    const t = i / waves
    return [left[0] + (right[0] - left[0]) * t, left[1] + (right[1] - left[1]) * t + 22 * Math.sin(Math.PI * t)]
  })
  const wave = points.slice(1).map(([x, py], i) => {
    const [px, before] = points[i]
    return pleats ? `L${px + (x - px) * 0.82} ${py + depth} L${x} ${py}` : `Q${(px + x) / 2} ${(before + py) / 2 + depth * 2} ${x} ${py}`
  })
  const hem = `M${left} ${wave.join(' ')}`
  const flare = pleats ? 0.35 : 0.75
  const out = (from: number, to: Point) => `${from + (to[0] - from) * (1 - flare) * 0.5} ${y + (to[1] - y) * 0.35} ${from + (to[0] - from) * flare} ${y + (to[1] - y) * 0.72}`
  const back = out(x2, right).split(' ')
  const shape = `M${x1} ${y} C${out(x1, left)} ${left} ${wave.join(' ')} C${back[2]} ${back[3]} ${back[0]} ${back[1]} ${x2} ${y} Q${(x1 + x2) / 2} ${y + 12} ${x1} ${y}Z`
  const folds = (color: string, width: number, opacity: number) =>
    points.slice(1, -1).map(([x, py], i) => {
      const top = x1 + ((x2 - x1) * (i + 1)) / waves
      return nib([top, y + 14], [top + (x - top) * 0.45, y + (py - y) * 0.55], [x, py], width, color, opacity)
    }).join('')
  return { shape, hem, points, folds }
}

export const line = (d: string, color: string, width: number) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`

/** A bow with two tails. The knot is at 0,0. */
export function bow(x: number, y: number, size: number, fill: string, dark: string, ink: string) {
  const w = 4 / size
  const shade = (d: string) => patch(d, dark, 0.5)
  return moved(`translate(${x} ${y}) scale(${size})`, `
    ${shaded(outline('-4,2! -18,26 -30,50! -18,50 -12,60! 2,32 6,6!'), fill, ink, shade('M-10 0 H10 V20 H-24Z'), w)}
    ${shaded(outline('-2,6! 6,32 14,64! 22,52 34,52! 24,24 8,0!'), fill, ink, shade('M-10 0 H20 V18 H0Z'), w)}
    ${shaded(outline('0,0! -18,-18 -40,-24 -50,-13 -44,8 -26,15!'), fill, ink, shade('M-52 -4 L0 0 L-26 20 L-50 14Z'), w)}
    ${shaded(outline('0,0! 18,-18 40,-24 50,-13 44,8 26,15!'), fill, ink, shade('M52 -4 L0 0 L26 20 L50 14Z'), w)}`)
}

/** Her bare neck in an open blouse collar. */
export const neck = (blouse: string, ink: string) => `
  ${shaded('M430 326 L538 326 L524 394 L468 402Z', blouse, ink)}
  ${shaded(outline('446,264! 450,310 456,340 484,376! 508,348 508,300 510,270!'), 'url(#skin)', INK.skin, patch('M440 270 H520 V312 L494 338 C474 330 460 318 440 306Z', '#cf8263', 0.7))}`

/** A moon that lies open to the right, around 0,0. */
export const crescentPath = (r: number) => crescent(r, r * 0.76, r * 0.5)
const crescent = (r: number, bite: number, shift: number) => {
  const x = (r * r - bite * bite + shift * shift) / (2 * shift)
  const y = Math.sqrt(r * r - x * x)
  return `M${x} ${-y} A${r} ${r} 0 1 0 ${x} ${y} A${bite} ${bite} 0 1 1 ${x} ${-y}Z`
}
