import { useState } from 'react'
import type { Combat } from './combat/combat'
import { Hud } from './hud/Hud'
import { MapScreen } from './hud/MapScreen'
import { Title } from './hud/Title'
import type { Run } from './run'
import { sfx } from './sfx'

export type Screen = 'title' | 'map' | 'fight'

/** Matches the transition of .curtain in style.css. */
const CURTAIN_MS = 350

interface AppProps {
  combat: Combat
  run: Run
  /** Changes the picture on the canvas. The map does not use the canvas. */
  showScene: (scene: 'title' | 'fight') => Promise<void>
}

export function App({ combat, run, showScene }: AppProps) {
  const [screen, setScreen] = useState<Screen>('title')
  const [curtain, setCurtain] = useState(false)

  const go = async (next: Screen, newRun = false) => {
    if (curtain) return // already on the way
    sfx('turn')
    setCurtain(true)
    await new Promise((done) => setTimeout(done, CURTAIN_MS))
    if (next !== 'map') await showScene(next)
    if (newRun) run.begin()
    if (next === 'fight') run.startFight()
    setScreen(next)
    setCurtain(false)
  }

  return (
    <>
      {screen === 'title' && <Title onPlay={() => void go('map', true)} />}
      {screen === 'map' && <MapScreen run={run} onFight={() => void go('fight')} />}
      {screen === 'fight' && <Hud combat={combat} run={run} onMap={() => void go('map')} onNewRun={() => void go('map', true)} onTitle={() => void go('title')} />}
      <div className={`curtain ${curtain ? 'closed' : ''}`} />
    </>
  )
}
