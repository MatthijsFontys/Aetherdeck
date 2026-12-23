import { useState } from 'react'
import type { Combat } from './combat/combat'
import { Hud } from './hud/Hud'
import { MapScreen } from './hud/MapScreen'
import { TestSetup, type TestFight } from './hud/TestSetup'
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
  /** Set while you play a test fight instead of a run. */
  const [test, setTest] = useState<TestFight | null>(null)
  const [setup, setSetup] = useState(false)

  const go = async (next: Screen, { newRun = false, test = null, setup = false }: { newRun?: boolean; test?: TestFight | null; setup?: boolean } = {}) => {
    if (curtain) return // already on the way
    sfx('turn')
    setCurtain(true)
    await new Promise((done) => setTimeout(done, CURTAIN_MS))
    if (next !== 'map') await showScene(next)
    if (newRun) run.begin()
    if (next === 'fight') {
      if (test) void combat.start(test.encounter, test.deck, test.relics)
      else run.startFight()
    }
    setTest(test)
    setSetup(setup)
    setScreen(next)
    setCurtain(false)
  }

  return (
    <>
      {screen === 'title' && <Title onPlay={() => void go('map', { newRun: true })} onTest={import.meta.env.DEV ? () => setSetup(true) : undefined} />}
      {screen === 'title' && setup && <TestSetup onFight={(fight) => void go('fight', { test: fight })} onClose={() => setSetup(false)} />}
      {screen === 'map' && <MapScreen run={run} onFight={() => void go('fight')} />}
      {screen === 'fight' && (
        <Hud
          combat={combat}
          run={test ? null : run}
          onMap={() => void go('map')}
          onAgain={() => void (test ? go('fight', { test }) : go('map', { newRun: true }))}
          onTitle={() => void go('title')}
          onSetup={() => void go('title', { setup: true })}
        />
      )}
      <div className={`curtain ${curtain ? 'closed' : ''}`} />
    </>
  )
}
