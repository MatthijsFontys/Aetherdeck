import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { icons } from '../art/hud'
import type { Combat, Enemy, Unit } from '../combat/combat'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { Hand } from './Hand'
import { PileView, type PileKind } from './PileView'
import { Settings } from './Settings'

/** Where the bars float, in stage units. High enough to fit the status icons above the character. */
const HERO_SPOT = { left: 385, top: 140 }
const ENEMY_SPOTS = [{ left: 890, top: 206 }]

export function Hud({ combat, run, onTitle }: { combat: Combat; run: Run; onTitle: () => void }) {
  useSyncExternalStore(combat.subscribe, () => combat.version)
  const [open, setOpen] = useState<PileKind | 'settings' | null>(null)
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

  const show = (what: PileKind | 'settings') => {
    sfx('draw')
    setOpen(what)
  }

  const goOn = () => {
    close() // a pile may still be open from when the fight ended
    run.next()
  }

  return (
    <>
      <header className="topbar">
        <RunMap run={run} won={phase === 'won'} />
        <div className="coins" data-tip="Coins: earned by winning fights" aria-label={`${run.coins} coins`}>
          <img src={icons.coin} alt="" />
          <span key={run.coins}>{run.coins}</span>
        </div>
        <button className="gear" onClick={() => show('settings')} aria-label="Settings">
          <img src={icons.gear} alt="" />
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
      {open && open !== 'settings' && !combat.settled && <PileView combat={combat} kind={open} onClose={close} />}
      <EndScreen combat={combat} run={run} onContinue={goOn} onTitle={onTitle} />
      {open === 'settings' && <Settings onClose={close} />}
    </>
  )
}

function Vitals({ unit, style, side, children }: { unit: Unit; style: CSSProperties; side: 'hero' | 'enemy'; children?: React.ReactNode }) {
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

function RunMap({ run, won }: { run: Run; won: boolean }) {
  const stops = Array.from({ length: run.fights }, (_, i) => {
    const fight = i + 1
    if (fight < run.fight || (fight === run.fight && won)) return 'done'
    return fight === run.fight ? 'current' : 'ahead'
  })
  const label = `${run.place}: fight ${run.fight} of ${run.fights}`
  return (
    <div className="run-map" data-tip={label} role="img" aria-label={label}>
      <img src={icons.map} alt="" />
      {stops.map((state, i) => (
        <i key={i} className={state} />
      ))}
    </div>
  )
}

function EndScreen({ combat, run, onContinue, onTitle }: { combat: Combat; run: Run; onContinue: () => void; onTitle: () => void }) {
  if (!combat.settled) return null
  const won = combat.phase === 'won'
  const cleared = won && run.isLastFight
  const goesOn = won && !cleared
  return (
    <div className="end-screen">
      <div className="panel">
        <h1>{cleared ? 'Meadow cleared!' : won ? 'Victory!' : 'Defeated'}</h1>
        <p>{won ? `You defeated the Cloud Jelly in ${combat.turn} ${combat.turn === 1 ? 'turn' : 'turns'}.` : `You made it to fight ${run.fight} of ${run.fights}.`}</p>
        {won && (
          <p className="reward">
            <img src={icons.coin} alt="Coins" />+{run.reward}
          </p>
        )}
        <button onClick={onContinue}>{goesOn ? 'Next fight' : 'New run'}</button>
        {!goesOn && (
          <button className="quiet" onClick={onTitle}>
            Title screen
          </button>
        )}
      </div>
    </div>
  )
}
