import { useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { enemyPictures } from '../art/enemy-pictures'
import { icons } from '../art/hud'
import { LOOKS } from '../battlefield/foes'
import type { Combat, Enemy, Unit } from '../combat/combat'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { Hand } from './Hand'
import { MapPeek } from './MapScreen'
import { PileView, type PileKind } from './PileView'
import { MasteryBar, RelicBar } from './Relics'
import { Reward } from './Reward'
import { Settings } from './Settings'
import { TopBar } from './TopBar'

/** Where the bars float, in stage units. High enough to fit the status icons above the character. */
const HERO_SPOT = { left: 385, top: 140 }
const GROUND = 484
const enemySpot = ({ x, def }: Enemy) => ({ left: x, top: GROUND - LOOKS[def.look].height - 42 })

interface HudProps {
  combat: Combat
  /** Null in a test fight. */
  run: Run | null
  onMap: () => void
  /** A new run, or the same test fight once more. */
  onAgain: () => void
  onTitle: () => void
  /** Back to choosing a deck and an enemy. */
  onSetup: () => void
}

type Panel = PileKind | 'settings' | 'map'

export function Hud(props: HudProps) {
  const { combat, run, onSetup } = props
  useSyncExternalStore(combat.subscribe, () => combat.version)
  const [open, setOpen] = useState<Panel | null>(null)
  const close = () => setOpen(null)
  const { phase } = combat
  const living = combat.livingEnemies()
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
      {run ? (
        <TopBar run={run} combat={combat} onMap={() => show('map')} onSettings={() => show('settings')} />
      ) : (
        <header className="topbar test">
          <span>Test fight</span>
          <MasteryBar masteries={combat.masteries} combat={combat} />
          <RelicBar relics={combat.relics} combat={combat} />
          <button disabled={!combat.idle} onClick={onSetup}>
            Change deck or enemy
          </button>
        </header>
      )}

      {phase !== 'intro' && (
        <Vitals
          unit={combat.hero}
          keepsBlock={combat.has('Unbreakable')}
          style={HERO_SPOT}
          side="hero"
          statuses={
            <>
              {combat.charge > 0 && <Status icon={icons.charge} amount={combat.charge} tip={`Static Charge: every next card this turn also deals ${combat.charge} damage`} />}
              {combat.savedMana > 0 && <Status icon={icons.savedMana} amount={combat.savedMana} tip={`${combat.savedMana} extra mana next turn`} />}
            </>
          }
        />
      )}
      {phase !== 'intro' && living.length > 1 && living.map((enemy) => <Aim key={enemy.id} combat={combat} enemy={enemy} />)}
      {phase !== 'intro' &&
        combat.enemies.map((enemy) =>
          enemy.hp > 0 ? (
            <Vitals key={enemy.id} unit={enemy} style={enemySpot(enemy)} side="enemy">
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
      {open === 'map' && run && !combat.settled && <MapPeek run={run} onClose={close} />}
      <EndScreen {...props} />
      {open === 'settings' && <Settings onClose={close} wait={!combat.idle && !combat.settled} />}
    </>
  )
}

function Vitals({ unit, style, side, keepsBlock, statuses, children }: { unit: Unit; style: CSSProperties; side: 'hero' | 'enemy'; keepsBlock?: boolean; statuses?: ReactNode; children?: ReactNode }) {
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
          <div key={unit.block} className="block" data-tip={keepsBlock ? 'Block: absorbs damage. You keep it between turns' : "Block: absorbs damage until this side's next turn"}>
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

/** Click an enemy in a group to choose who your cards hit. */
function Aim({ combat, enemy }: { combat: Combat; enemy: Enemy }) {
  const { width, height } = LOOKS[enemy.def.look]
  useEffect(() => () => combat.hoverOver(null), [combat]) // beaten while the mouse was still on it
  return (
    <button
      className="aim"
      style={{ left: enemy.x, top: GROUND - height, width, height }}
      aria-label={`Aim at ${enemy.name}`}
      aria-pressed={combat.target === enemy}
      onPointerEnter={() => combat.hoverOver(enemy)}
      onPointerLeave={() => combat.hoverOver(null)}
      onClick={() => {
        sfx('hover')
        combat.aimAt(enemy)
      }}
    />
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
      <div className="intent" data-tip={`Will attack for ${amount} damage${intent.block ? ` and gain ${intent.block} block` : ''}`}>
        <img src={icons.sword} alt="Attack" />
        <span>{amount}</span>
        {intent.block && <img src={icons.shield} alt="Block" />}
      </div>
    )
  }
  if (intent.kind === 'summon') {
    return (
      <div className="intent" data-tip={`Will call ${intent.count} helpers, as long as there is room`}>
        <img src={enemyPictures[intent.helper.look]} alt="Call helpers" />
        <span>×{intent.count}</span>
      </div>
    )
  }
  if (intent.kind === 'guard') {
    return (
      <div className="intent" data-tip={`Will gain ${intent.block} block`}>
        <img src={icons.shield} alt="Block" />
      </div>
    )
  }
  return (
    <div className="intent" data-tip={`Will gain ${intent.block ? `${intent.block} block and ` : ''}${intent.strength} strength`}>
      {intent.block > 0 && <img src={icons.shield} alt="Block" />}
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

function EndScreen({ combat, run, onMap, onAgain, onTitle, onSetup }: HudProps) {
  if (!combat.settled) return null
  const won = combat.phase === 'won'
  const turns = `${combat.turn} ${combat.turn === 1 ? 'turn' : 'turns'}`
  if (!run) {
    return (
      <div className="end-screen">
        <div className="panel">
          <h1>{won ? 'Victory!' : 'Defeated'}</h1>
          <p>
            {won ? `Won in ${turns}` : `Lost in turn ${combat.turn}`}, with {combat.hero.hp} health left.
          </p>
          <button onClick={onAgain}>Fight again</button>
          <button className="quiet" onClick={onSetup}>
            Change deck or enemy
          </button>
        </div>
      </div>
    )
  }
  const cleared = won && run.isBoss
  const foe = run.isBoss ? combat.foe : `the ${combat.foe}`
  const summary = won ? `You defeated ${foe} in ${turns}.` : `You were beaten by ${foe} at stop ${run.here.row} of ${run.length}.`
  return (
    <div className="end-screen">
      {won && !cleared ? (
        <Reward run={run} summary={summary} onMap={onMap} />
      ) : (
        <div className="panel">
          <h1>{cleared ? 'Meadow cleared!' : 'Defeated'}</h1>
          <p>{summary}</p>
          <button onClick={onAgain}>New run</button>
          <button className="quiet" onClick={onTitle}>
            Title screen
          </button>
        </div>
      )}
    </div>
  )
}
