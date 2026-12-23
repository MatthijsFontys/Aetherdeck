import '@fontsource/lilita-one'
import '@fontsource/nunito/latin-800.css'
import './style.css'
import Phaser from 'phaser'
import { createRoot } from 'react-dom/client'
import { BattleScene, PIXELS, STAGE_H, STAGE_W } from './battlefield/BattleScene'
import { drawTextures } from './battlefield/textures'
import meadowMusic from './audio/fairy-adventure.ogg'
import { Combat } from './combat/combat'
import { ENEMIES } from './combat/enemies'
import { Hud } from './hud/Hud'
import { playMusic } from './music'
import { sfx } from './sfx'

const stage = document.getElementById('stage')!

/** The stage is always 1280x720; CSS scales it to fit the window. */
function fit() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`
}
window.addEventListener('resize', fit)
fit()

async function boot() {
  const [art] = await Promise.all([drawTextures(), document.fonts.load('40px "Lilita One"'), document.fonts.load('800 16px "Nunito"')])
  const scene = new BattleScene(art)
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'battlefield',
    width: STAGE_W * PIXELS,
    height: STAGE_H * PIXELS,
    backgroundColor: '#79b84e',
    scale: { mode: Phaser.Scale.NONE },
    input: { mouse: false, touch: false, keyboard: false },
    audio: { noAudio: true },
    banner: false,
    scene,
  })
  await scene.ready

  const combat = new Combat(scene, sfx)
  const begin = () => void combat.start([ENEMIES.jellyfish])
  begin()
  createRoot(document.getElementById('hud')!).render(<Hud combat={combat} onRestart={begin} />)
  void playMusic(meadowMusic) // loads in the background, so the fight does not wait for it
  if (import.meta.env.DEV) Object.assign(window, { combat })
}

void boot()
