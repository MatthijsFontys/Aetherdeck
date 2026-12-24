import { hem, light, outline, pieces as his, stitch } from './mage'
import { BANGS, DARK, INK, crescent, defs, mageGirlArt, moved, pieces } from './mage-girl'
import { nib, patch, shaded, star, type Part, type RigArt } from './rig'

// A trial: the girl mage in lighter clothes for the summer. Only what differs from her usual outfit is drawn here:
// patterned tights, short puff sleeves above her bracers, a more open collar, and a slightly more grown-up face.

const HOLD = 'translate(577 945) rotate(18.07)'

const summerDefs = [
  defs,
  light('tights', [370, 0, 460, 0], [[0, '#212c60'], [0.6, '#384a92'], [1, '#2b3a7a']]),
  light('tightsR', [490, 0, 586, 0], [[0, '#212c60'], [0.6, '#3b4e98'], [1, '#2f3f82']]),
].join('')

const TIGHTS_INK = '#1b2150'
const moon = (x: number, y: number, r: number, turn: number) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="${crescent(r, r * 0.76, r * 0.5)}" fill="#ffdf94"/>`
const dot = (x: number, y: number, r: number) => star(x, y, r, 'fill="#fff0c4"')

/** Puffed cotton that is gathered in a plum band. */
const puff = (shape: string, band: string, folds: string, shade: string) => `
  ${shaded(outline(shape), 'url(#sleeve)', INK.cream, folds)}
  ${shaded(outline(band), '#b4588f', INK.plum, shade, 4)}`

/** Her head is a little smaller than in the usual drawing, which makes her look older. */
const HEAD = 'translate(24.2 20.1) scale(.95)'
const smaller = (x: number, y: number): [number, number] => [x * 0.95 + 24.2, y * 0.95 + 20.1]

const summer: Record<string, string> = {
  legR: `
    ${shaded(outline('488,630! 496,690 504,750 508,800 514,850! 562,848! 568,800 576,730 582,630!'), 'url(#tightsR)', TIGHTS_INK,
      `${patch('M480 630 h110 v66 q-50 36 -100 6Z', '#141a40', 0.5)}${patch('M486 640 C500 710 508 780 516 850 L500 850 L486 720Z', '#141a40', 0.45)}
       ${dot(527, 737, 9)}${moon(550, 766, 14, -25)}${dot(522, 789, 6.5)}${dot(566, 730, 5)}${nib([571, 742], [568, 770], [563, 800], 3, '#8ea2e6', 0.7)}`)}
    ${pieces.boot}
    ${pieces.bootCuff}`,
  legL: `
    ${shaded(outline('372,630! 380,690 384,750 382,800 384,850! 430,850! 438,800 450,740 470,630!'), 'url(#tights)', TIGHTS_INK,
      `${patch('M366 630 h112 v66 q-50 36 -110 6Z', '#141a40', 0.5)}${patch('M366 640 C388 720 386 780 392 850 L376 850 L376 720Z', '#141a40', 0.4)}
       ${moon(408, 757, 14, -25)}${dot(434, 741, 8)}${dot(426, 785, 6.5)}${dot(396, 791, 5)}${nib([446, 742], [440, 770], [433, 800], 3, '#8ea2e6', 0.65)}`)}
    ${pieces.bootL}`,
  armBack: `
    ${shaded(outline('372,532! 394,525 412,530 424,540! 431,547 428,555! 431,562 424,569! 420,577 406,579 388,574 370,562!'), 'url(#skin)', INK.skin, `${patch('M368 560 H430 V580 H368Z', '#e0946f', 0.45)}${nib([400, 543], [414, 548], [428, 555], 2, INK.skin)}${nib([398, 557], [412, 563], [424, 569], 2, INK.skin)}`, 4)}
    ${shaded(outline('326,430! 302,466 284,500 274,526 278,546 296,555 320,558 346,562! 346,520! 322,516 318,508! 330,488 348,454!'), 'url(#skin)', INK.skin,
      `${patch('M300 440 L356 470 C340 490 330 498 326 506 C300 500 296 486 300 440Z', '#cf8263', 0.45)}${patch('M268 520 C284 546 316 546 350 548 L350 570 L268 570Z', '#e0946f', 0.5)}${nib([316, 508], [308, 514], [306, 524], 2, INK.skin, 0.8)}`, 4)}
    ${shaded(outline('322,517! 350,522 384,526! 386,546 380,570! 350,566 316,560!'), 'url(#leather)', INK.leather,
      `${patch('M310 542 C330 550 350 552 390 552 L390 580 L310 575Z', '#5c2f20', 0.5)}${nib([336, 526], [354, 531], [374, 534], 3, '#f4c79a', 0.75)}${nib([372, 528], [366, 546], [370, 566], 2.6, INK.leather, 0.8)}`)}
    ${shaded(outline('315,510! 326,509 335,513! 336,538 328,567! 318,568 309,563! 316,538!'), '#8a4b32', INK.leather, '', 4)}
    ${puff('350,372! 312,402 282,438 267,466 272,480 286,487! 312,499 341,500! 358,486 374,462 392,400!', '284,479! 312,490 343,491! 347,498 343,506! 310,506 279,493! 277,485',
      `${patch('M310 400 C286 440 284 470 300 500 L262 490 L262 450Z', '#b092a6', 0.4)}${patch('M290 360 h110 v84 q-60 14 -120 -6Z', '#8d6c8c', 0.5)}${nib([296, 484], [300, 470], [312, 456], 4, '#a98699', 0.7)}${nib([320, 492], [324, 476], [334, 462], 4, '#a98699', 0.65)}`, patch('M270 488 C300 502 320 502 350 498 V512 H270Z', DARK, 0.35))}`,
  collar: `
    ${shaded(outline('446,264! 449,306 444,322 428,336 404,342! 440,392 484,396! 530,392 560,340! 530,334 514,322 508,300 510,270!'), 'url(#skin)', INK.skin,
      `${patch('M440 262 H520 V314 L494 340 C474 334 460 324 446 312Z', '#cf8263', 0.65)}${nib([438, 352], [456, 353], [474, 366], 2.6, '#c9805f', 0.75)}${nib([538, 350], [518, 352], [502, 365], 2.6, '#c9805f', 0.75)}`)}
    ${shaded(outline('422,328! 430,352 452,373 486,384! 482,400! 440,392 404,362!'), 'url(#blouse)', INK.cream, patch('M400 344 C424 376 450 388 486 394 L480 404 L400 380Z', '#a98699', 0.5), 4)}
    ${shaded(outline('414,326! 392,331 360,345 334,372 310,408 294,436! 322,450 366,454 410,464 436,474! 454,440 470,414 482,396! 446,389 418,360!'), 'url(#mantle)', INK.night,
      `${patch('M380 330 L284 432 L330 460 L436 480 C390 440 366 400 380 330Z', '#1f2b66', 0.4)}${nib([400, 344], [424, 372], [462, 392], 5, '#8ea2e6', 0.5)}${nib([366, 380], [350, 410], [348, 446], 5, '#24306f', 0.6)}${nib([416, 390], [404, 420], [404, 456], 5, '#24306f', 0.6)}
       ${hem('M294 436 L322 450 L366 454 L410 464 L436 474 L454 440 L470 414 L482 396', 8)}${stitch(420, 428, 0.8, -8)}${stitch(348, 414, 0.8, 8)}`)}`,
  head: moved(HEAD, `
    ${pieces.behindFace}
    ${shaded(outline('426,170! 425,232 429,258 440,282 462,304 482,317 493,320 504,317 525,297 541,270 548,242 554,170!'), 'url(#skin)', INK.skin,
      `<path d="${BANGS}" transform="translate(-3 8)" fill="#e39a76" opacity=".6"/>
       ${patch('M424 256 C444 288 474 310 494 313 C510 306 528 290 544 260 L550 300 L494 332 L428 298Z', '#eaa884', 0.5)}<ellipse cx="456" cy="266" rx="13" ry="5" fill="#ff7f70" opacity=".16"/><ellipse cx="534" cy="264" rx="9" ry="4.5" fill="#ff7f70" opacity=".16"/>`, 4)}
    <g fill="#c97a56" opacity=".6"><circle cx="488" cy="262" r="1.4"/><circle cx="479" cy="265" r="1.3"/><circle cx="470" cy="262" r="1.2"/><circle cx="523" cy="264" r="1.3"/><circle cx="531" cy="262" r="1.2"/></g>
    ${nib([510, 250], [515, 265], [506, 269], 2, '#c07a60', 0.9)}`),
  flap: `
    ${shaded(outline('520,378! 540,362 552,342! 548,328! 538,346 512,372 490,384! 490,398!'), 'url(#blouse)', INK.cream, '', 4)}
    ${shaded(outline('494,392! 524,380 542,360 548,328! 564,344 580,368 596,396 612,430! 588,448 552,462 534,466! 512,426!'), 'url(#mantle)', INK.night,
      `${patch('M492 384 L530 400 C538 424 540 440 540 470 L524 460Z', '#1f2b66', 0.45)}${nib([556, 350], [570, 382], [588, 414], 4.5, '#a9bbf6', 0.6)}${hem('M494 392 L512 426 L534 466 L552 462 L588 448 L612 430', 8)}${stitch(566, 422, 0.75)}`)}
    ${moved('translate(0 6)', pieces.bow)}`,
  staffArm: `
    <circle cx="828" cy="182" r="100" fill="url(#halo)"/>
    ${moved(HOLD, pieces.staff + pieces.moon)}
    ${his.thumb}
    ${shaded(outline('566,456! 566,484 576,508 594,523 618,527 656,526! 656,482! 632,480 622,474! 622,448!'), 'url(#skin)', INK.skin,
      `${patch('M556 440 H630 V480 C610 496 590 498 560 486Z', '#cf8263', 0.45)}${patch('M564 494 C584 512 620 514 660 510 L660 540 L570 535Z', '#e0946f', 0.5)}${nib([624, 476], [616, 482], [614, 492], 2, INK.skin, 0.8)}`, 4)}
    ${shaded(outline('642,478! 668,486 694,488! 696,528! 664,523 640,525!'), 'url(#leather)', INK.leather,
      `${patch('M635 508 C650 512 670 508 700 510 L700 540 L635 540Z', '#5c2f20', 0.5)}${nib([658, 488], [670, 493], [688, 494], 3, '#f4c79a', 0.75)}`)}
    ${shaded(outline('638,472! 648,471 656,475! 652,500 654,529! 645,533 635,530! 634,500!'), '#8a4b32', INK.leather, '', 4)}
    ${his.fist}
    ${puff('546,396 566,388 586,398 614,414 636,438 637,458 624,468! 600,481 566,484! 550,472 541,450 540,424!', '563,476! 596,475 621,461! 628,465 628,474! 600,489 565,491! 559,484',
      `${patch('M530 370 h90 l8 56 C600 440 570 470 530 462Z', '#8d6c8c', 0.5)}${nib([586, 480], [590, 466], [600, 454], 4, '#a98699', 0.65)}${nib([608, 470], [608, 458], [614, 446], 4, '#a98699', 0.65)}`, patch('M555 485 C590 484 610 476 632 465 V495 H555Z', DARK, 0.35))}`,
}

/** What else changes inside her face, before the head gets smaller. */
const FACE: Record<string, string> = {
  eyes: 'translate(495 238) scale(.88 .84) translate(-495 -240)',
  eyesWink: 'translate(495 238) scale(.88 .84) translate(-495 -240)',
  eyesHurt: 'translate(495 238) scale(.88 .84) translate(-495 -240)',
  mouth: 'translate(0 7)',
  mouthSmile: 'translate(0 7)',
  mouthHurt: 'translate(0 7)',
  brows: 'translate(495 211) scale(.94 1) translate(-495 -208)',
}

const change = (part: Part): Part => {
  if (part.name in summer) return { ...part, svg: summer[part.name] }
  if (part.parent !== 'head' && part.parent !== 'hat') return part
  const [x, y, w, h] = part.box
  const down = part.name.startsWith('mouth') ? 12 : 0 // the mouth sits lower
  return { ...part, box: [...smaller(x, y), w, h + down], pivot: smaller(...part.pivot), svg: moved(`${HEAD} ${FACE[part.name] ?? ''}`, part.svg) }
}

export const mageGirlSummerArt: RigArt = { ...mageGirlArt, defs: summerDefs, parts: mageGirlArt.parts.map(change) }
