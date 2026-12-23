import { useEffect, useState, useSyncExternalStore } from 'react'
import { icons } from '../art/hud'
import { uri } from '../art/icon'
import { mapIcons } from '../art/map-icons'
import { mapProps } from '../art/map-props'
import { mapScene } from '../art/map-scene'
import type { Stop, StopKind } from '../map'
import { TREASURE_COINS, type Run } from '../run'
import { sfx } from '../sfx'
import { DeckView } from './PileView'
import { RelicChoice } from './Relics'
import { Settings } from './Settings'
import { TopBar } from './TopBar'

/** Matches the transition of .pawn in style.css. */
const WALK_MS = 750

const LABELS: Record<StopKind, string> = {
  start: 'Start',
  battle: 'Battle',
  elite: 'Elite',
  treasure: 'Treasure',
  shop: 'Merchant',
  mystery: 'Mystery',
  boss: 'Boss',
}

const layers = mapScene.map((layer) => ({ ...layer, src: uri(layer.svg) }))
const art = (sources: Record<string, string>) => Object.fromEntries(Object.entries(sources).map(([name, source]) => [name, uri(source)]))
const stopArt = art(mapIcons)
const decorArt = art(mapProps)
/** Width and height of each drawing in stage units, from its viewBox. */
const decorSize = Object.fromEntries(Object.entries(mapProps).map(([name, source]) => [name, source.match(/viewBox="\S+ \S+ (\S+) (\S+)"/)!.slice(1).map(Number)]))

export function MapScreen({ run, onFight }: { run: Run; onFight: () => void }) {
  useSyncExternalStore(run.subscribe, () => run.version)
  const [walking, setWalking] = useState(false)
  const [open, setOpen] = useState<'cards' | 'settings' | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const travel = (id: number) => {
    if (walking || !run.travel(id)) return
    sfx('hover')
    setWalking(true)
    setTimeout(() => {
      setWalking(false)
      if (run.here.kind === 'treasure') run.openTreasure()
      else if (run.busy) onFight()
    }, WALK_MS)
  }

  const show = (what: 'cards' | 'settings') => {
    sfx('draw')
    setOpen(what)
  }

  return (
    <div className="map-screen">
      <MapBoard run={run} onTravel={travel} />
      <TopBar run={run} onCards={() => show('cards')} onSettings={() => show('settings')} />
      {run.relicOffer.length > 0 && (
        <div className="end-screen" role="dialog" aria-modal="true" aria-label="Treasure">
          <div className="panel offer">
            <h1>Treasure!</h1>
            <p className="reward">
              <img src={icons.coin} alt="Coins" />+{TREASURE_COINS}
            </p>
            <RelicChoice offer={run.relicOffer} onChoose={(id) => run.takeRelic(id)} />
          </div>
        </div>
      )}
      {open === 'cards' && <DeckView deck={run.deck} onClose={() => setOpen(null)} />}
      {open === 'settings' && <Settings onClose={() => setOpen(null)} />}
    </div>
  )
}

/** The map itself. Without `onTravel` you can only look at it. */
export function MapBoard({ run, onTravel }: { run: Run; onTravel?: (id: number) => void }) {
  const { stops, river, decor } = run.map
  const { here, choices } = run
  const reachable = ahead(stops, here)
  const layer = (name: string) => {
    const { x, y, w, h, src } = layers.find((l) => l.name === name)!
    return <img className="layer" src={src} alt="" style={{ left: x, top: y, width: w, height: h }} />
  }
  const lines = stops.flatMap((from) =>
    from.next.map((id) => {
      const step = run.trail.indexOf(from.id)
      const walked = step >= 0 && run.trail[step + 1] === id
      const state = walked ? 'walked' : from === here && choices.includes(id) ? 'open' : from === here || reachable.has(from.id) ? '' : 'closed'
      return <Path key={`${from.id}-${id}`} from={from} to={stops[id]} state={state} />
    }),
  )

  return (
    <div className="map-board">
      {layer('paper')}
      {layer('land')}
      {layer(river === 'left' ? 'riverLeft' : 'riverRight')}
      {decor.map(({ name, x, y, scale }, i) => {
        const [w, h] = decorSize[name]
        return <img key={i} className="layer" src={decorArt[name]} alt="" style={{ left: x - (w * scale) / 2, top: y - (h - 4) * scale, width: w * scale, height: h * scale }} />
      })}
      {layer('ribbon')}
      <h1>Act I: {run.place}</h1>
      <svg className="paths" viewBox="0 0 1280 720">
        {lines}
      </svg>
      {stops.map((stop) => {
        if (stop.kind === 'start') return null
        const visited = run.trail.includes(stop.id)
        const open = choices.includes(stop.id)
        const state = visited ? 'visited' : open ? 'open' : reachable.has(stop.id) ? '' : 'closed'
        return (
          <button
            key={stop.id}
            className={`stop ${stop.kind} ${state}`}
            style={{ left: stop.x, top: stop.y }}
            data-tip={LABELS[stop.kind]}
            aria-label={LABELS[stop.kind]}
            aria-disabled={!open || !onTravel}
            onClick={() => open && onTravel?.(stop.id)}
          >
            <img src={stopArt[stop.kind]} alt="" />
            {stop.kind === 'boss' && <b>Boss</b>}
            {visited && stop !== here && <img className="check" src={stopArt.done} alt="Visited" />}
          </button>
        )
      })}
      <div className="pawn" style={{ left: here.x, top: here.y }}>
        <img key={here.id} src={stopArt.pawn} alt="You are here" />
      </div>
    </div>
  )
}

/** A dashed line that stops short of the drawings at both ends. */
function Path({ from, to, state }: { from: Stop; to: Stop; state: string }) {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const [ux, uy] = [(to.x - from.x) / length, (to.y - from.y) / length]
  const start = from.kind === 'start' ? 16 : 30
  const end = to.kind === 'boss' ? 70 : 30
  return <path className={state} d={`M${from.x + ux * start} ${from.y + uy * start} L${to.x - ux * end} ${to.y - uy * end}`} />
}

/** Every stop you can still get to. */
function ahead(stops: Stop[], from: Stop, found = new Set<number>()) {
  for (const id of from.next) {
    if (found.has(id)) continue
    found.add(id)
    ahead(stops, stops[id], found)
  }
  return found
}
