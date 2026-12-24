import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { BUBBLES, float, jump, loop, type Look } from './look'

function jelly(s: BattleScene, foe: Character) {
  float(s, foe, 12, 1700)
  // The bell squeezes as it floats up, like a real jellyfish.
  loop(s, foe, 'bell', { scaleX: 0.965, scaleY: 1.04, duration: 850 })
  loop(s, foe, 'skirt', { scaleX: 1.03, scaleY: 0.95, duration: 850 })
  loop(s, foe, 'aura', { scale: 1.04, alpha: 0.75, duration: 1700 })
  for (let i = 0; i < 9; i++) {
    foe.sway(`tentacle${i}`, -0.1, 0.1, 1400 + i * 110, i * 160)
    loop(s, foe, `tentacle${i}`, { scaleY: 1.08, duration: 1700, delay: 220 })
  }
  foe.sway('antennaL', -0.09, 0.07, 1600)
  foe.sway('antennaR', -0.07, 0.09, 1800, 200)
  // The wind around it drifts at its own pace.
  loop(s, foe, 'swirlL', { x: '-=30', alpha: 0.45, duration: 2600 })
  loop(s, foe, 'swirlR', { x: '+=34', alpha: 0.45, duration: 3000, delay: 500 })
  loop(s, foe, 'wispL', { x: '-=22', y: '-=10', duration: 2900 })
  loop(s, foe, 'wispR', { x: '+=26', y: '-=12', duration: 3300, delay: 300 })
  loop(s, foe, 'sparkL', { scale: 0.6, alpha: 0.5, duration: 1300 })
  loop(s, foe, 'sparkR', { scale: 0.7, alpha: 0.6, duration: 1600, delay: 700 })
}

function queen(s: BattleScene, foe: Character) {
  float(s, foe, 9, 2300)
  loop(s, foe, 'bell', { scaleX: 0.975, scaleY: 1.03, duration: 1150 })
  for (const part of ['skirt', 'train']) loop(s, foe, part, { scaleX: 1.025, scaleY: 0.96, duration: 1150 })
  loop(s, foe, 'aura', { scale: 1.05, alpha: 0.7, duration: 2300 })
  for (let i = 0; i < 9; i++) foe.sway(`tentacle${i}`, -0.08, 0.08, 1900 + i * 130, i * 170)
  foe.sway('armL', -0.09, 0.11, 2500)
  foe.sway('armR', -0.11, 0.09, 2700, 300)
  foe.sway('antennaL', -0.06, 0.05, 2000)
  foe.sway('antennaR', -0.05, 0.06, 2200, 250)
  loop(s, foe, 'sparkL', { scale: 0.6, alpha: 0.5, duration: 1500 })
  loop(s, foe, 'sparkR', { scale: 0.7, alpha: 0.6, duration: 1900, delay: 700 })
}

export const jellyfish: Look = { rig: 'jellyfish', scale: 0.238, height: 236, width: 150, middle: 144, remains: BUBBLES, live: jelly, attack: jump(24) }
export const smallJelly: Look = { rig: 'jellyfish', scale: 0.13, height: 129, width: 90, middle: 79, remains: BUBBLES, live: jelly, attack: jump(24) }
export const queenJelly: Look = { rig: 'queen', scale: 0.223, height: 314, width: 236, middle: 165, remains: BUBBLES, live: queen, attack: jump(30, 'wind') }
