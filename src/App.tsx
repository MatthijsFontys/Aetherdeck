import { useState } from 'react'
import type { Combat } from './combat/combat'
import { Hud } from './hud/Hud'
import { Title } from './hud/Title'
import type { Run } from './run'
import { sfx } from './sfx'

export type Screen = 'title' | 'fight'

/** Matches the transition of .curtain in style.css. */
const CURTAIN_MS = 350

interface AppProps {
  combat: Combat
  run: Run
  /** Changes the picture on the canvas. */
  showScene: (screen: Screen) => Promise<void>
}

export function App({ combat, run, showScene }: AppProps) {
  const [screen, setScreen] = useState<Screen>('title')
  const [curtain, setCurtain] = useState(false)

  const go = async (next: Screen) => {
    if (curtain) return // already on the way
    sfx('turn')
    setCurtain(true)
    await new Promise((done) => setTimeout(done, CURTAIN_MS))
    await showScene(next)
    if (next === 'fight') run.begin()
    setScreen(next)
    setCurtain(false)
  }

  return (
    <>
      {screen === 'title' ? <Title onPlay={() => void go('fight')} /> : <Hud combat={combat} run={run} onTitle={() => void go('title')} />}
      <div className={`curtain ${curtain ? 'closed' : ''}`} />
    </>
  )
}
