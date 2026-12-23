import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { icons } from '../art/hud'
import type { Combat, Enemy, Unit } from '../combat/combat'
import { isMuted, setMuted } from '../sfx'
import { Hand } from './Hand'

/** Where the bars float, in stage units. */
const HERO_SPOT = { left: 390, top: 158 }
const ENEMY_SPOTS = [{ left: 890, top: 226 }]

export function Hud({ combat, onRestart }: { combat: Combat; onRestart: () => void }) {
  useSyncExternalStore(combat.subscribe, () => combat.version)
  const [muted, setMutedState] = useState(isMuted)
  const { phase } = combat
  const myTurn = phase === 'player'
  const stuck = myTurn && !combat.hand.some((c) => combat.canPlay(c))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.key.toLowerCase() === 'e') void combat.endTurn()
      const card = combat.hand[Number(e.key) - 1]
      if (card) combat.play(card)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [combat])

  const toggleSound = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  return (
    <>
      <header className="topbar">
        <span className="place">Sunny Meadow</span>
        <span className="turn">Turn {Math.max(1, combat.turn)}</span>
        <button className="sound" onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
          <img src={muted ? icons.soundOff : icons.soundOn} alt="" />
        </button>
      </header>

      {phase !== 'intro' && <Vitals unit={combat.hero} style={HERO_SPOT} side="hero" />}
      {phase !== 'intro' &&
        combat.enemies.map((enemy, i) =>
          enemy.hp > 0 ? (
            <Vitals key={enemy.id} unit={enemy} style={ENEMY_SPOTS[i]} side="enemy">
              <IntentBadge combat={combat} enemy={enemy} />
            </Vitals>
          ) : null,
        )}

      <div className={`energy ${combat.energy ? '' : 'empty'}`} data-tip="Energy: spend it to play cards">
        {combat.energy}/{combat.maxEnergy}
      </div>
      <button className={`end-turn ${stuck ? 'ready' : ''}`} disabled={!myTurn} onClick={() => void combat.endTurn()}>
        End turn
      </button>
      <Pile kind="deck" count={combat.drawPile.length} tip="Draw pile" />
      <Pile kind="discard" count={combat.discardPile.length} tip="Discard pile" />

      <Hand combat={combat} />

      {(phase === 'player' || phase === 'enemy') && (
        <div key={`${combat.turn}${phase}`} className={`banner ${phase}`}>
          {myTurn ? 'Your turn' : 'Enemy turn'}
        </div>
      )}
      <EndScreen combat={combat} onRestart={onRestart} />
    </>
  )
}

function Vitals({ unit, style, side, children }: { unit: Unit; style: CSSProperties; side: 'hero' | 'enemy'; children?: React.ReactNode }) {
  const width = `${(unit.hp / unit.maxHp) * 100}%`
  return (
    <div className={`vitals ${side}`} style={style}>
      {children}
      <div className="bar-row">
        <img className="heart" src={icons.heart} alt="" />
        <div className="bar">
          <div className="lag" style={{ width }} />
          <div className="fill" style={{ width }} />
          <span>
            {unit.hp}/{unit.maxHp}
          </span>
        </div>
        {unit.block > 0 && (
          <div key={unit.block} className="block" data-tip="Block: absorbs damage until this side's next turn">
            <img src={icons.shield} alt="Block" />
            <span>{unit.block}</span>
          </div>
        )}
      </div>
      <div className="statuses">
        {unit.burn > 0 && <Status icon={icons.burn} amount={unit.burn} tip={`Burn: takes ${unit.burn} damage at the start of its turn, then drops by 1`} />}
        {unit.strength > 0 && <Status icon={icons.strength} amount={unit.strength} tip={`Strength: every hit deals ${unit.strength} more damage`} />}
      </div>
    </div>
  )
}

function Status({ icon, amount, tip }: { icon: string; amount: number; tip: string }) {
  return (
    <div className="status" key={amount} data-tip={tip}>
      <img src={icon} alt="" />
      <span>{amount}</span>
    </div>
  )
}

function IntentBadge({ combat, enemy }: { combat: Combat; enemy: Enemy }) {
  const intent = combat.intentOf(enemy)
  if (intent.kind === 'attack') {
    const amount = intent.hits > 1 ? `${intent.damage}×${intent.hits}` : `${intent.damage}`
    return (
      <div className="intent" data-tip={`Will attack for ${amount} damage`}>
        <img src={icons.sword} alt="Attack" />
        <span>{amount}</span>
      </div>
    )
  }
  return (
    <div className="intent" data-tip={`Will gain ${intent.block} block and ${intent.strength} strength`}>
      <img src={icons.shield} alt="Block" />
      <img src={icons.strength} alt="Strength" />
    </div>
  )
}

function Pile({ kind, count, tip }: { kind: 'deck' | 'discard'; count: number; tip: string }) {
  return (
    <div className={`pile ${kind}`} data-tip={tip}>
      <img src={icons[kind]} alt={tip} />
      <span>{count}</span>
    </div>
  )
}

function EndScreen({ combat, onRestart }: { combat: Combat; onRestart: () => void }) {
  if (!combat.settled) return null
  const won = combat.phase === 'won'
  return (
    <div className="end-screen">
      <div className="panel">
        <h1>{won ? 'Victory!' : 'Defeated'}</h1>
        <p>{won ? `You popped the Cloud Jelly in ${combat.turn} ${combat.turn === 1 ? 'turn' : 'turns'}.` : 'The Cloud Jelly bounces on, victorious.'}</p>
        <button onClick={onRestart}>{won ? 'Fight again' : 'Try again'}</button>
      </div>
    </div>
  )
}
