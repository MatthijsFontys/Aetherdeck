import type Phaser from 'phaser'
import type { Character } from './Character'

/** Breathing, blinking and the small movements of cape, hat and crystal, in the fight and on the title screen. */
export function bringMageToLife(scene: Phaser.Scene, mage: Character) {
  scene.tweens.add({ targets: mage.idle, scaleY: 1.009, scaleX: 0.997, duration: 1700, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  scene.tweens.add({ targets: mage.joints.orb, scale: 1.07, duration: 1100, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  scene.tweens.add({ targets: mage.joints.swirl, alpha: 0.6, duration: 1500, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  mage.sway('swirl', -0.07, 0.07, 2600)
  mage.sway('cape', -0.01, 0.028, 2300)
  mage.sway('head', -0.01, 0.014, 2300, 200)
  mage.sway('hatTip', -0.05, 0.08, 1900, 350)
  mage.sway('armBack', -0.015, 0.03, 1900)
  mage.blink()
}
