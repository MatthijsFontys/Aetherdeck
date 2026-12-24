import { useSyncExternalStore, type CSSProperties } from 'react'
import { relicArt, roomArt } from '../art/pictures'
import { RELICS } from '../combat/relics'
import type { Deal } from '../deals'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { RoomFrame } from './Room'

/** Where they are in the background picture. */
const MUSHROOMS = [[98, 482], [1191, 474], [111, 602], [1149, 598]]
const RUNES = [[320, 365], [508, 388], [773, 372], [981, 368]]
const between = (min: number, max: number) => min + Math.random() * (max - min)
const SPORES = MUSHROOMS.flatMap(([x, y]) =>
  Array.from({ length: 6 }, (_, i): CSSProperties => ({ left: x + between(-32, 32), top: y - between(0, 25), scale: between(0.6, 1.2), animationDuration: `${between(3.2, 5)}s`, animationDelay: `${-i * 0.8}s` })),
)
const FIREFLIES = Array.from({ length: 20 }, (_, i) => {
  const x = i % 2 ? between(20, 420) : between(860, 1260) // most of them on the sides, away from the texts
  return { left: x, top: between(330, 690), scale: between(0.6, 1.2), animationDuration: `${between(5, 9)}s, ${between(1.6, 3.4)}s`, animationDelay: `${-between(0, 9)}s`, '--x': `${between(-130, 130)}px`, '--y': `${between(-90, 60)}px` } as CSSProperties
})

/** The forest is alive: fireflies, spores above the mushrooms, and runes that light up one after another. */
function Forest() {
  return (
    <>
      {MUSHROOMS.map(([left, top]) => <i key={left} className="lantern mushroom" style={{ left, top }} />)}
      {RUNES.map(([left, top], i) => <i key={left} className="rune" style={{ left, top, animationDelay: `${i * 0.7}s` }} />)}
      {SPORES.map((style, i) => <i key={i} className="spore" style={style} />)}
      {FIREFLIES.map((style, i) => <i key={i} className="firefly" style={style} />)}
    </>
  )
}

/** Two deals. You take one, or you walk away. */
export function Mystery({ run, onMap }: { run: Run; onMap: () => void }) {
  useSyncExternalStore(run.subscribe, () => run.version)
  const { taken } = run

  return (
    <RoomFrame run={run} onMap={onMap} name="A Strange Meeting" picture="mystery" leave={taken ? 'Continue' : 'Walk away'}>
      <Forest />
      <div className={`stranger ${taken ? 'pleased' : ''}`} role="img" aria-label="A fox in a purple cloak, who holds out both paws">
        <img className="tail" src={roomArt('stranger-tail')} alt="" />
        <img src={roomArt('stranger')} alt="" />
      </div>
      {taken ? (
        <div role="status">
          <div className="found taken">
            <h2>{gainOf(taken)} yours!</h2>
            <Gains deal={taken} />
          </div>
          <p className="deal-cost">{costOf(taken)}</p>
        </div>
      ) : (
        <div className="found">
          <h2>Choose a deal, or walk away</h2>
          <div className="relic-picks deals">
            {run.deals.map((deal) => (
              <button
                key={deal.id}
                aria-label={`Choose ${deal.name}`}
                data-explain={deal.relics.map((id) => RELICS[id].text).join(' ')}
                onClick={() => {
                  sfx(deal.relics.length ? 'relic' : 'coin')
                  run.takeDeal(deal)
                }}
              >
                <DealText deal={deal} />
              </button>
            ))}
          </div>
        </div>
      )}
    </RoomFrame>
  )
}

function Gains({ deal }: { deal: Deal }) {
  return (
    <div className="gains">
      {deal.relics.map((id) => (
        <img key={id} src={relicArt(RELICS[id].name)} alt="" />
      ))}
      {!!deal.coins && <img src={roomArt('coin-pouch')} alt="" />}
    </div>
  )
}

/** The start of "... yours!" */
function gainOf({ relics, coins }: Deal): string {
  if (coins) return `${coins} coins are`
  return `${relics.map((id) => RELICS[id].name).join(' and ')} ${relics.length > 1 ? 'are' : 'is'}`
}

function DealText({ deal }: { deal: Deal }) {
  return (
    <>
      <Gains deal={deal} />
      <strong>{deal.name}</strong>
      {deal.relics.map((id) => (
        <span key={id}>
          <b>{RELICS[id].name}:</b> {RELICS[id].text}
        </span>
      ))}
      {!!deal.coins && (
        <span>
          <b>Get {deal.coins} coins.</b>
        </span>
      )}
      <span className="price-of-deal">{costOf(deal)}</span>
    </>
  )
}

function costOf({ give, bossHealth, wound, maxHealth }: Deal): string {
  if (give) return `You give away your ${RELICS[give].name}.`
  if (bossHealth) return `The boss of this run gets ${bossHealth} more health.`
  if (wound) return `You start your next fight with ${wound} less health.`
  return `You have ${maxHealth} less maximum health for the rest of the run.`
}
