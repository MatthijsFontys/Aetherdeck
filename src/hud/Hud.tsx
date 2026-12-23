import { useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { icons } from '../art/hud'
import type { Combat, Enemy, Unit } from '../combat/combat'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { Hand } from './Hand'
import { MapBoard } from './MapScreen'
import { PileView, type PileKind } from './PileView'
import { Reward } from './Reward'
import { Settings } from './Settings'
import { TopBar } from './TopBar'

/** Where the bars float, in stage units. High enough to fit the status icons above the character. */
const HERO_SPOT = { left: 385, top: 140 }
const ENEMY_SPOTS = [{ left: 890, top: 206 }]

interface HudProps {
  combat: Combat
  run: Run
  onMap: () => void
  onNewRun: () => void
  onTitle: () => void
}

type Panel = PileKind | 'settings' | 'map'

export function Hud({ combat, run, onMap, onNewRun, onTitle }: HudProps) {
  useSyncExternalStore(combat.subscribe, () => combat.version)
  const [open, setOpen] = useState<Panel | null>(null)
  const close = () => setOpen(null)
  const { phase } = combat
  const myTurn = phase === 'player'
  const stuck = myTurn && !combat.hand.some((c) => combat.canPlay(c))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (open) {
        if (e.key === 'Escape') setOpen(null)
        return
      }
      if (e.key.toLowerCase() === 'e') void combat.endTurn()
      const card = combat.hand[Number(e.key) - 1]
      if (card) combat.play(card)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [combat, open])

  const show = (what: Panel) => {
    sfx('draw')
    setOpen(what)
  }

  return (
    <>
      <TopBar run={run} onMap={() => show('map')} onSettings={() => show('settings')} />

      {phase !== 'intro' && (
        <Vitals
          unit={combat.hero}
          style={HERO_SPOT}
          side="hero"
          statuses={
            <>
              {combat.charge > 0 && <Status icon={icons.charge} amount={combat.charge} tip={`Static Charge: every next card this turn also deals ${combat.charge} damage`} />}
              {combat.savedMana > 0 && <Status icon={icons.savedMana} amount={combat.savedMana} tip={`Focus: ${combat.savedMana} extra mana next turn`} />}
            </>
          }
        />
      )}
      {phase !== 'intro' &&
        combat.enemies.map((enemy, i) =>
          enemy.hp > 0 ? (
            <Vitals key={enemy.id} unit={enemy} style={ENEMY_SPOTS[i]} side="enemy">
              <IntentBadge combat={combat} enemy={enemy} />
            </Vitals>
          ) : null,
        )}

      <div className={`mana ${combat.mana ? '' : 'empty'}`} data-tip="Mana: spend it to play cards">
        {combat.mana}/{combat.maxMana}
      </div>
      <button className={`end-turn ${stuck ? 'ready' : ''}`} disabled={!myTurn} onClick={() => void combat.endTurn()}>
        End turn
      </button>
      <Pile kind="deck" count={combat.drawPile.length} tip="Draw pile" receiving={combat.shuffling.length > 0} onOpen={show} />
      <Pile kind="discard" count={combat.discardPile.length} tip="Graveyard" onOpen={show} />

      <Hand combat={combat} />

      {(phase === 'player' || phase === 'enemy') && (
        <div key={`${combat.turn}${phase}`} className={`banner ${phase}`}>
          {myTurn ? 'Your turn' : 'Enemy turn'}
        </div>
      )}
      {(open === 'deck' || open === 'discard') && !combat.settled && <PileView combat={combat} kind={open} onClose={close} />}
      {open === 'map' && !combat.settled && (
        <div className="map-peek" role="dialog" aria-modal="true" aria-label="Map" onClick={close}>
          <MapBoard run={run} />
          <button className="close" onClick={close} aria-label="Close" autoFocus>
            ×
          </button>
        </div>
      )}
      <EndScreen combat={combat} run={run} onMap={onMap} onNewRun={onNewRun} onTitle={onTitle} />
      {open === 'settings' && <Settings onClose={close} />}
    </>
  )
}

function Vitals({ unit, style, side, statuses, children }: { unit: Unit; style: CSSProperties; side: 'hero' | 'enemy'; statuses?: ReactNode; children?: ReactNode }) {
  // Starts at the edge of the heart, so the last few health points stay visible.
  const width = unit.hp > 0 ? `calc(9px + (100% - 11px) * ${unit.hp / unit.maxHp})` : '0%'
  return (
    <div className={`vitals ${side}`} style={style}>
      {children}
      <div className="bar-row">
        <img className="heart" src={icons.heart} alt="" />
        <div className="bar">
          <div className="track">
            <div className="lag" style={{ width }} />
            <div className="fill" style={{ width }}>
              <img src={icons[`${side}Fill` as const]} alt="" />
            </div>
          </div>
          <img className="frame" src={icons[`${side}Frame` as const]} alt="" />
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
        {statuses}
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

function Pile({ kind, count, tip, receiving, onOpen }: { kind: PileKind; count: number; tip: string; receiving?: boolean; onOpen: (kind: PileKind) => void }) {
  return (
    <button className={`pile ${kind} ${receiving ? 'receiving' : ''}`} data-tip={tip} aria-label={`${tip}: ${count} cards`} onClick={() => onOpen(kind)}>
      <img src={icons[kind]} alt="" />
      <span>{count}</span>
    </button>
  )
}

function EndScreen({ combat, run, onMap, onNewRun, onTitle }: HudProps) {
  if (!combat.settled) return null
  const won = combat.phase === 'won'
  const cleared = won && run.isBoss
  const foe = combat.enemies[0].name
  const summary = won ? `You defeated the ${foe} in ${combat.turn} ${combat.turn === 1 ? 'turn' : 'turns'}.` : `The ${foe} beat you at stop ${run.here.row} of ${run.length}.`
  return (
    <div className="end-screen">
      {won && !cleared ? (
        <Reward run={run} summary={summary} onMap={onMap} />
      ) : (
        <div className="panel">
          <h1>{cleared ? 'Meadow cleared!' : 'Defeated'}</h1>
          <p>{summary}</p>
          <button onClick={onNewRun}>New run</button>
          <button className="quiet" onClick={onTitle}>
            Title screen
          </button>
        </div>
      )}
    </div>
  )
}
