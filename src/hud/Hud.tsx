import { useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { icons } from '../art/hud'
import { LOOKS } from '../battlefield/foes'
import type { Combat, Enemy, Unit } from '../combat/combat'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { EnemyStatuses, IntentBadge } from './EnemyInfo'
import { Hand } from './Hand'
import { MapPeek } from './MapScreen'
import { PileView, type PileKind } from './PileView'
import { MasteryBar, RelicBar } from './Relics'
import { Reward } from './Reward'
import { Settings } from './Settings'
import { Status } from './Status'
import { TopBar } from './TopBar'

/** Where the bars float, in stage units. High enough to fit the status icons above the character. */
const HERO_SPOT = { left: 385, top: 140 }
const GROUND = 484
const enemySpot = ({ x, def }: Enemy) => ({ left: x, top: GROUND - LOOKS[def.look].height - (def.colors || def.stances || def.potions ? 68 : 42) })

interface HudProps {
  combat: Combat
  /** Null in a test fight. */
  run: Run | null
  onMap: () => void
  /** After the boss. */
  onEnding: () => void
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
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return // those belong to the browser
      if (open) {
        if (e.key === 'Escape') setOpen(null)
        return
      }
      if (e.key.toLowerCase() === 'e') void combat.endTurn()
      if (e.key === 'Tab' && combat.reachable().length > 1) {
        e.preventDefault()
        sfx('hover')
        combat.aimNext(e.shiftKey ? -1 : 1)
      }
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
          style={phase === 'won' && !combat.escaped ? { ...HERO_SPOT, opacity: 0 } : HERO_SPOT} // he walks away from here
          side="hero"
          statuses={
            <>
              {combat.charge > 0 && <Status icon={icons.charge} amount={combat.charge} tip={`Your cards deal ${combat.charge} extra damage this turn`} />}
              {combat.stink > 0 && <Status icon={icons.stink} amount={combat.stink} tip={`Stink: lose ${combat.stink} health after your turn`} />}
              {combat.sleepy > 0 && <Status icon={icons.sleep} amount={`-${combat.sleepy}`} tip={`Sleepy: ${combat.sleepy} cards less this turn`} />}
              {combat.savedMana > 0 && <Status icon={icons.savedMana} amount={combat.savedMana} tip={`${combat.savedMana} extra mana next turn`} />}
            </>
          }
        />
      )}
      {phase !== 'intro' && living.map((enemy) => (living.length > 1 || enemy.def.hint) && <Aim key={enemy.id} combat={combat} enemy={enemy} />)}
      {phase !== 'intro' &&
        combat.enemies.map((enemy) =>
          enemy.hp > 0 ? (
            <Vitals key={enemy.id} unit={enemy} burnDamage={combat.received(enemy, enemy.burn, 'burn')} burnGrows={combat.has('dragonHeart')} keepsBlock={enemy.def.keepsBlock} style={enemySpot(enemy)} side="enemy" statuses={<EnemyStatuses combat={combat} enemy={enemy} />}>
              <IntentBadge combat={combat} enemy={enemy} />
            </Vitals>
          ) : null,
        )}

      <div className={`mana ${combat.mana ? '' : 'empty'}`} data-tip="Mana: pays for your cards">
        {combat.mana}/{combat.maxMana}
      </div>
      <button className={`end-turn ${stuck ? 'ready' : ''}`} disabled={!myTurn} onClick={() => void combat.endTurn()}>
        End turn
      </button>
      <Pile kind="deck" count={combat.drawPile.length} tip="Draw pile" receiving={combat.shuffling.length > 0} onOpen={show} />
      <Pile kind="discard" count={combat.discardPile.length} tip="Graveyard" onOpen={show} />

      <Hand combat={combat} keys={!open} />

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

function Vitals({ unit, burnDamage = unit.burn, burnGrows, keepsBlock, style, side, statuses, children }: { unit: Unit; burnDamage?: number; burnGrows?: boolean; keepsBlock?: boolean; style: CSSProperties; side: 'hero' | 'enemy'; statuses?: ReactNode; children?: ReactNode }) {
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
          <div key={unit.block} className="block" data-tip={keepsBlock ? 'Block: absorbs damage, and stays' : 'Block: absorbs damage for one turn'}>
            <img src={icons.shield} alt="Block" />
            <span>{unit.block}</span>
          </div>
        )}
      </div>
      <div className="statuses">
        {unit.burn > 0 && <Status icon={icons.burn} amount={unit.burn} tip={`Burn: ${burnDamage} damage every turn, ${burnGrows ? 'grows' : 'drops'} by 1`} />}
        {unit.strength > 0 && <Status icon={icons.strength} amount={unit.strength} tip={`Strength: hits ${unit.strength} harder`} />}
        {statuses}
      </div>
    </div>
  )
}

/** Point at an enemy to see what is special about it, and click one in a group to choose who your cards hit. */
function Aim({ combat, enemy }: { combat: Combat; enemy: Enemy }) {
  const { width, height } = LOOKS[enemy.def.look]
  const canChoose = combat.reachable().length > 1 && !enemy.under
  useEffect(() => () => combat.hoverOver(null), [combat]) // beaten while the mouse was still on it
  const place = { className: `aim ${height > 200 ? 'tall' : ''}`, 'data-tip': enemy.def.hint, style: { left: enemy.x, top: GROUND - height, width, height } }
  if (!canChoose) return <div {...place} />
  return (
    <button
      {...place}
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

function Pile({ kind, count, tip, receiving, onOpen }: { kind: PileKind; count: number; tip: string; receiving?: boolean; onOpen: (kind: PileKind) => void }) {
  return (
    <button className={`pile ${kind} ${receiving ? 'receiving' : ''}`} data-tip={tip} aria-label={`${tip}: ${count} cards`} onClick={() => onOpen(kind)}>
      <img src={icons[kind]} alt="" />
      <span>{count}</span>
    </button>
  )
}

function EndScreen({ combat, run, onMap, onEnding, onAgain, onTitle, onSetup }: HudProps) {
  if (!combat.settled) return null
  const won = combat.phase === 'won'
  const turns = `${combat.turn} ${combat.turn === 1 ? 'turn' : 'turns'}`
  const { escaped } = combat
  const title = !won ? 'Defeated' : escaped ? 'It got away!' : 'Victory!'
  const stolen = combat.enemies.reduce((sum, enemy) => sum + enemy.stolen, 0)
  const flight = `The ${combat.foe} flew away ${stolen ? `with ${stolen} of your coins` : 'without any of your coins'}`
  const back = stolen ? ` You got your ${stolen} ${stolen === 1 ? 'coin' : 'coins'} back.` : ''
  if (!run) {
    return (
      <div className="end-screen">
        <div className="panel">
          <h1>{title}</h1>
          <p>
            {escaped ? `${flight}. You have` : `${won ? `Won in ${turns}` : `Lost in turn ${combat.turn}`}, with`} {combat.hero.hp} health left.{won && !escaped && back}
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
  const summary = escaped ? `${flight}.` : won ? `You defeated ${foe} in ${turns}.${back}` : `You were beaten by ${foe} in Act ${run.act === 1 ? 'I' : 'II'}, at stop ${run.here.row} of ${run.length}.`
  return (
    <div className="end-screen">
      {won && !cleared ? (
        <Reward run={run} title={title} summary={summary} onMap={onMap} />
      ) : (
        <div className="panel">
          <h1>{title}</h1>
          <p>{summary}</p>
          {cleared ? (
            <button onClick={onEnding}>Continue</button>
          ) : (
            <>
              <button onClick={onAgain}>New run</button>
              <button className="quiet" onClick={onTitle}>
                Title screen
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
