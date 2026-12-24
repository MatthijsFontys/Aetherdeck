import Phaser from 'phaser'
import type { Character } from './Character'

/** Breathing, blinking and the small movements of cape, hat and crystal, in the fight and on the title screen. */
export function bringMageToLife(scene: Phaser.Scene, mage: Character) {
  if (mage.joints.hair) return bringGirlToLife(scene, mage)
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

/** She cannot stand still: she bounces on her toes, and her hair and hat follow a little later. */
function bringGirlToLife(scene: Phaser.Scene, mage: Character) {
  const { idle, joints } = mage
  const BEAT = 640
  const loop = (targets: object, duration: number, props: object) => scene.tweens.add({ targets, duration, ease: 'Sine.inOut', yoyo: true, repeat: -1, ...props })
  loop(idle, BEAT, { scaleY: 1.02, scaleX: 0.994 })
  loop(joints.head, BEAT, { y: joints.head.y - 5, delay: 90 })
  loop(joints.orb, BEAT, { scale: 1.1 })
  loop(joints.swirl, 1100, { alpha: 0.55 })
  mage.sway('swirl', -0.1, 0.1, 1700)
  mage.sway('cape', -0.015, 0.035, BEAT * 2)
  mage.sway('head', -0.022, 0.026, BEAT * 2, 90)
  mage.sway('hair', -0.03, 0.05, BEAT * 2, 200)
  mage.sway('lock', -0.03, 0.035, BEAT * 2, 260)
  mage.sway('hatTip', -0.07, 0.1, BEAT * 2, 320)
  mage.sway('armBack', -0.02, 0.035, BEAT * 2)
  mage.blink()

  /** Now and then a wink and a little hop, but never in the middle of something else. */
  const cheer = () => {
    scene.time.delayedCall(Phaser.Math.Between(4000, 8000), cheer)
    const busy = !joints.mouth.visible || scene.tweens.isTweening(mage.act)
    if (busy || !mage.root.visible) return
    mage.flashFace('wink', 750)
    mage.pose({ head: 0.07, armBack: 0.12 }, 160, 'Back.out')
    hop(mage, 13)
    swish(mage, -0.12, 150)
    scene.time.delayedCall(600, () => mage.pose({ head: 0, armBack: 0 }, 260))
  }
  scene.time.delayedCall(2200, cheer)
}

/** After a win she stays light on her feet, in a softer breeze than his, with a wink for the player now and then. */
export function bringWinningGirlToLife(scene: Phaser.Scene, mage: Character) {
  const { idle, joints } = mage
  scene.tweens.add({ targets: idle, scaleY: 1.018, scaleX: 0.995, duration: 640, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  scene.tweens.add({ targets: joints.orb, scale: 1.1, duration: 640, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  // Her hand moves along with her hat.
  mage.sway('head', -0.012, 0.014, 1280)
  mage.sway('armFront', -0.012, 0.014, 1280)
  mage.sway('cape', -0.05, 0.05, 560)
  mage.sway('capeFar', -0.015, 0.025, 640, 120)
  mage.sway('skirt', -0.03, 0.035, 520, 60)
  mage.sway('hair', -0.05, 0.07, 600, 90)
  mage.sway('lock', -0.03, 0.04, 640, 160)
  mage.sway('hatTip', -0.07, 0.09, 520, 90)
  mage.blink()

  const wink = () => {
    scene.time.delayedCall(Phaser.Math.Between(5000, 9000), wink)
    if (mage.root.visible) mage.flashFace('wink', 700)
  }
  scene.time.delayedCall(6000, wink)
}

/** The `idle` layer jumps, so an attack or a hit can go on at the same time. */
function hop({ idle, root }: Character, height: number) {
  root.scene.tweens.chain({
    targets: idle,
    tweens: [
      { y: -height, duration: 150, ease: 'Quad.out' },
      { y: 0, duration: 140, ease: 'Quad.in' },
      { y: height * -0.3, duration: 90, ease: 'Quad.out', yoyo: true },
    ],
  })
}

/** She puts her whole body in a spell. */
export function flair(mage: Character) {
  if (!mage.joints.hair) return
  hop(mage, 10)
  swish(mage, 0.16, 110)
}

/** Throws her hair and hat to one side, after which they swing back. He has nothing that would follow. */
export function swish({ joints, limbs, root }: Character, turn: number, ms: number) {
  if (!joints.hair) return
  const { tweens } = root.scene
  for (const [name, share] of [['hair', 1], ['lock', 0.7], ['hatTip', 1.6]] as const) {
    tweens.killTweensOf(limbs[name])
    tweens.chain({
      targets: limbs[name],
      tweens: [
        { rotation: turn * share, duration: ms, ease: 'Quad.out' },
        { rotation: 0, duration: 620, ease: 'Back.out' },
      ],
    })
  }
}
