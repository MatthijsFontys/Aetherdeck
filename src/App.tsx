import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Combat } from './combat/combat'
import { Ending } from './hud/Ending'
import { Explain } from './hud/Explain'
import { Hud } from './hud/Hud'
import { MapScreen } from './hud/MapScreen'
import { Room } from './hud/Room'
import { LeaveRun } from './hud/Settings'
import { TestSetup, type TestFight } from './hud/TestSetup'
import { Title } from './hud/Title'
import { masteriesToPlay } from './masteries'
import { loadSong, playMusic, type SongName } from './music'
import type { Run } from './run'
import { sfx } from './sfx'

export type Screen = 'title' | 'map' | 'fight' | 'room' | 'ending'

/** Matches the transition of .curtain in style.css. */
const CURTAIN_MS = 350

interface AppProps {
  combat: Combat
  run: Run
  /** Changes the picture on the canvas. The other screens do not use the canvas. */
  showScene: (scene: 'title' | 'fight') => Promise<void>
}

export function App({ combat, run, showScene }: AppProps) {
  const [screen, setScreen] = useState<Screen>('title')
  const [curtain, setCurtain] = useState(false)
  /** Set while you play a test fight instead of a run. */
  const [test, setTest] = useState<TestFight | null>(null)
  const [setup, setSetup] = useState(false)

  const fight = useSyncExternalStore(combat.subscribe, () => (combat.settled ? 'done' : combat.phase === 'won' || combat.phase === 'lost' ? 'ending' : 'busy'))
  const song = songFor()
  useEffect(() => void playMusic(song), [song])

  function songFor(): SongName | null {
    if (screen === 'room') return run.here.kind === 'shop' || run.here.kind === 'mystery' ? 'shop' : 'meadow'
    if (screen === 'ending') return 'ending'
    if (screen !== 'fight' || fight === 'done') return 'meadow'
    if (fight === 'ending') return null // room for the sound of winning or losing
    return (test?.encounter.stop ?? run.here.kind) === 'boss' ? 'boss' : 'fight'
  }

  const go = async (next: Screen, { newRun = false, test = null, setup = false }: { newRun?: boolean; test?: TestFight | null; setup?: boolean } = {}) => {
    if (curtain) return // already on the way
    sfx('turn')
    setCurtain(true)
    await new Promise((done) => setTimeout(done, CURTAIN_MS))
    if (next === 'title' || next === 'fight') await showScene(next)
    if (newRun) run.begin()
    if (next === 'map') for (const name of ['fight', 'shop', 'boss', 'ending'] as const) void loadSong(name).catch(() => {}) // ready before you get there
    if (next === 'fight') {
      if (test) void combat.start(test.encounter, test.deck, test.relics, { masteries: masteriesToPlay() })
      else run.startFight()
    }
    setTest(test)
    setSetup(setup)
    setScreen(next)
    setCurtain(false)
  }

  const newRun = () => void go('map', { newRun: true })
  const onContinue = () => void go(!run.busy ? 'map' : run.isRoom ? 'room' : 'fight')
  const toTitle = () => void go('title')

  return (
    <LeaveRun value={screen === 'title' ? null : { onNewRun: newRun, onTitle: toTitle }}>
      {screen === 'title' && <Title onPlay={newRun} onContinue={run.isUnderway ? onContinue : undefined} onTest={import.meta.env.DEV ? () => setSetup(true) : undefined} />}
      {screen === 'title' && setup && <TestSetup onFight={(fight) => void go('fight', { test: fight })} onClose={() => setSetup(false)} />}
      {screen === 'map' && <MapScreen run={run} onEnter={() => void go(run.isRoom ? 'room' : 'fight')} />}
      {screen === 'room' && <Room run={run} onMap={() => void go('map')} onEnding={() => void go('ending')} />}
      {screen === 'ending' && <Ending run={run} onMap={() => void go('map')} onNewRun={newRun} onTitle={toTitle} />}
      {screen === 'fight' && (
        <Hud
          combat={combat}
          run={test ? null : run}
          onMap={() => void go('map')}
          onEnding={() => void go('ending')}
          onAgain={test ? () => void go('fight', { test }) : newRun}
          onTitle={toTitle}
          onSetup={() => void go('title', { setup: true })}
        />
      )}
      <Explain has={(what) => (screen === 'fight' ? combat.has(what) : screen !== 'title' && [...run.relics, ...run.masteries].includes(what))} />
      <div className={`curtain ${curtain ? 'closed' : ''}`} />
    </LeaveRun>
  )
}
