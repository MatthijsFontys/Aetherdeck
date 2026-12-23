import '@fontsource/lilita-one'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/alegreya-sans-sc/latin-800.css'
import './style.css'
import Phaser from 'phaser'
import { createRoot } from 'react-dom/client'
import { App, type Screen } from './App'
import { loadPictures } from './art/pictures'
import { BattleScene, PIXELS, STAGE_H, STAGE_W } from './battlefield/BattleScene'
import { drawTextures } from './battlefield/textures'
import { TitleScene } from './battlefield/TitleScene'
import meadowMusic from './audio/fairy-adventure.ogg'
import { Combat } from './combat/combat'
import { playMusic } from './music'
import { Run } from './run'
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
  loadPictures() // no need to wait for it: the first cards show up after the title screen
  const [art] = await Promise.all([
    drawTextures(),
    document.fonts.load('40px "Lilita One"'),
    document.fonts.load('800 16px "Nunito"'),
    document.fonts.load('800 26px "Alegreya Sans SC"'),
  ])
  const title = new TitleScene(art)
  const battle = new BattleScene()
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'battlefield',
    width: STAGE_W * PIXELS,
    height: STAGE_H * PIXELS,
    transparent: true, // the title picture is already behind the canvas while the game loads
    scale: { mode: Phaser.Scale.NONE },
    input: { mouse: false, touch: false, keyboard: false },
    audio: { noAudio: true },
    banner: false,
    scene: [title, battle],
  })
  await title.ready

  const combat = new Combat(battle, sfx)
  const run = new Run(combat)
  const showScene = async (screen: Screen) => {
    if (screen === 'title') {
      // Before the first fight the title is still there, and starting it twice would load everything again.
      if (!title.scene.isActive()) battle.scene.switch('title')
      return
    }
    if (!battle.scene.isActive()) title.scene.switch('battle')
    await battle.ready
  }
  createRoot(document.getElementById('hud')!).render(<App combat={combat} run={run} showScene={showScene} />)
  void playMusic(meadowMusic) // loads in the background, so the title screen does not wait for it
  if (import.meta.env.DEV) Object.assign(window, { combat, run })
}

void boot()
