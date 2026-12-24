import { headerIcons } from './header'
import { icon } from './icon'
import { pileIcons } from './piles'
import { statusIcons } from './status'
import { vitalIcons } from './vitals'

const O = 'stroke="#3d2747" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

export const icons = {
  ...headerIcons,
  ...pileIcons,
  ...vitalIcons,
  ...statusIcons,
  heal: icon(`<path d="M18 5 H30 V18 H43 V30 H30 V43 H18 V30 H5 V18 H18Z" fill="#4fcf6d" ${O}/><path d="M27 7 V21 H41 V24 H24 V7Z" fill="#b8f7a8"/>`),
  dig: icon(`<path d="M4 43 C6 34 13 30 17 31 C21 24 32 25 34 31 C40 30 44 36 45 43Z" fill="#b87a4d" ${O}/><path d="M19 4 H29 V13 H36 L24 26 L12 13 H19Z" fill="#ffe08a" ${O}/>`),
  flee: icon(`<path d="M4 30 C10 14 22 8 44 6 C42 12 39 15 34 17 C38 17 38 19 36 21 C33 25 30 26 26 26 C30 27 29 30 26 32 C19 37 11 36 4 30Z" fill="#7fb4ff" ${O}/><path d="M8 42 H26 M14 36 H4" fill="none" stroke="#3d2747" stroke-width="3" stroke-linecap="round"/>`),
  raise: icon(`<path d="M30 3 L36 12 V30 H24 V12Z" fill="#e8edf5" ${O}/><path d="M30 6 V29" stroke="#a9b3c6" stroke-width="3"/><path d="M18 30 H42 V36 H18Z" fill="#f2b23a" ${O}/><path d="M27 36 H33 V45 H27Z" fill="#8a5a34" ${O}/><path d="M10 6 L18 17 H13 V28 H7 V17 H2Z" fill="#ffe08a" ${O}/>`),
  sleep: icon(`<path d="M27 5 C12 6 4 17 6 29 C8 41 22 48 35 40 C22 40 14 31 16 20 C17 13 21 8 27 5Z" fill="#b48cff" ${O}/><path d="M27 14 H42 L29 29 H43" fill="none" stroke="#3d2747" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M27 14 H42 L29 29 H43" fill="none" stroke="#fff6c0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`),
  noBlock: icon(`<path d="M24 4 L40 10 V23 C40 34 33 41 24 45 C15 41 8 34 8 23 V10Z" fill="#7fc4f2" ${O}/><path d="M24 8 V41 C17 37 12 32 12 23 V13Z" fill="#b9e6ff"/><path d="M7 42 L41 6" stroke="#3d2747" stroke-width="10" stroke-linecap="round"/><path d="M7 42 L41 6" stroke="#ff6b5e" stroke-width="5" stroke-linecap="round"/>`),
  stink: icon(['#3d2747', '#d8f25a'].map((color, i) => `<path d="M10 43 C2 34 18 30 11 20 C7 14 9 8 14 5 M24 45 C15 35 33 30 25 19 C20 12 23 7 28 3 M38 43 C30 34 46 30 39 20 C35 14 37 8 42 5" fill="none" stroke="${color}" stroke-width="${[12, 7][i]}" stroke-linecap="round"/>`).join('')),
  spore: icon(`<rect x="9" y="3" width="30" height="42" rx="5" fill="#8a4bd0" ${O}/><path d="M19 27 H29 V36 Q24 40 19 36Z" fill="#f6e3ff" ${O}/><path d="M13 28 C12 15 18 10 24 10 C30 10 36 15 35 28 Q24 23 13 28Z" fill="#e58cf5" ${O}/><circle cx="20" cy="19" r="2.600" fill="#e2ff66"/><circle cx="28" cy="18" r="3.200" fill="#e2ff66"/>`),
  leaf: icon(`<path d="M6 38 C2 18 16 6 42 6 C44 30 32 42 14 39Z" fill="#7ccf45" ${O}/><path d="M40 8 C42 28 31 38 15 37Z" fill="#4fa83a"/><path d="M4 44 L33 15" fill="none" stroke="#3d2747" stroke-width="3" stroke-linecap="round"/>`),
  acorn: icon(`<path d="M10 20 C10 34 16 40 24 45 C32 40 38 34 38 20Z" fill="#e39a45" ${O}/><path d="M15 24 C16 32 19 36 23 39" fill="none" stroke="#ffd79a" stroke-width="4" stroke-linecap="round"/><path d="M24 9 L27 3" fill="none" stroke="#3d2747" stroke-width="6" stroke-linecap="round"/><path d="M6 21 C6 11 14 7 24 7 C34 7 42 11 42 21 Q24 26 6 21Z" fill="#8a5530" ${O}/>`),
  dust: icon(`<path d="M12 40 C3 40 2 29 10 27 C8 17 20 12 25 19 C32 12 43 19 39 27 C47 29 46 40 37 40Z" fill="#f2dcaa" ${O}/><path d="M19 35 A5.500 5.500 0 1 1 20 25 M33 36 A5 5 0 1 0 27 30" fill="none" stroke="#b98f4c" stroke-width="3" stroke-linecap="round"/><path d="M20 9 V3 M31 9 L34 4 M10 13 L6 9" stroke="#f2dcaa" stroke-width="4" stroke-linecap="round"/>`),
  charge: icon(`<path d="M29 3 L8 27 H20 L15 45 L40 19 H27Z" fill="#ffd84a" ${O}/><path d="M26 9 L15 23 H25 L21 35 L33 22 H22Z" fill="#fff6c0"/>`),
  savedMana: icon(`<path d="M24 3 L41 20 L24 45 L7 20Z" fill="#4aa9f2" ${O}/><path d="M24 7 L37 20 H24Z" fill="#a8ecff"/><path d="M24 7 L11 20 H24Z" fill="#dcf8ff"/><path d="M11 21 H24 V41Z" fill="#6cc6ff"/>`),
  gear: icon(`<path d="M38.0 20.1 L43.6 20.2 L43.6 27.8 L38.0 27.9 L36.6 31.1 L40.6 35.2 L35.2 40.6 L31.1 36.6 L27.9 38.0 L27.8 43.6 L20.2 43.6 L20.1 38.0 L16.9 36.6 L12.8 40.6 L7.4 35.2 L11.4 31.1 L10.0 27.9 L4.4 27.8 L4.4 20.2 L10.0 20.1 L11.4 16.9 L7.4 12.8 L12.8 7.4 L16.9 11.4 L20.1 10.0 L20.2 4.4 L27.8 4.4 L27.9 10.0 L31.1 11.4 L35.2 7.4 L40.6 12.8 L36.6 16.9Z" fill="#e8edf5" ${O}/><path d="M13 31 A13 13 0 0 0 35 31" fill="none" stroke="#a9b5c9" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="6.5" fill="#5a6a88" ${O}/>`),
  musicOn: icon(`<path d="M17 36 V11 L38 6 V31" fill="none" stroke="#3d2747" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="12" cy="37" rx="7" ry="5.5" fill="#fff" ${O}/><ellipse cx="33" cy="32" rx="7" ry="5.5" fill="#fff" ${O}/><path d="M17 36 V11 L38 6 V31 M17 17 L38 12" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`),
  musicOff: icon(`<g opacity=".55"><path d="M17 36 V11 L38 6 V31" fill="none" stroke="#3d2747" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="12" cy="37" rx="7" ry="5.5" fill="#fff" ${O}/><ellipse cx="33" cy="32" rx="7" ry="5.5" fill="#fff" ${O}/><path d="M17 36 V11 L38 6 V31 M17 17 L38 12" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></g><path d="M8 8 L40 42" stroke="#3d2747" stroke-width="9" stroke-linecap="round"/><path d="M8 8 L40 42" stroke="#ff9a8f" stroke-width="4" stroke-linecap="round"/>`),
  soundOn: icon(`<path d="M6 18 H14 L26 8 V40 L14 30 H6Z" fill="#fff" ${O}/><path d="M32 17 Q37 24 32 31 M37 11 Q46 24 37 37" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  soundOff: icon(`<path d="M6 18 H14 L26 8 V40 L14 30 H6Z" fill="#fff" ${O}/><path d="M33 18 L44 30 M44 18 L33 30" stroke="#ff9a8f" stroke-width="4" stroke-linecap="round"/>`),
}
