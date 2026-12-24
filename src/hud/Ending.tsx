import { useState, type CSSProperties } from 'react'
import { roomArt } from '../art/pictures'
import { uri } from '../art/icon'
import { partSvg } from '../art/rig'
import { RIGS } from '../battlefield/textures'
import { CARDS } from '../combat/cards'
import type { Hit } from '../combat/combat'
import { getHero, HEROES, type HeroId } from '../heroes'
import type { Run } from '../run'
import { byCostAndName } from './PileView'
import { CardFace } from './Hand'
import { MasteryBar, RelicBar } from './Relics'
import { GOLD, MenuButton, STONE } from './Title'

const CHAPTERS = {
  1: {
    picture: 'act-1-end',
    title: 'Act I complete',
    story: 'The Sunny Meadow lies behind you. Ahead, the grass grows wilder, and in her crystal palace the Queen is waiting.',
  },
  2: {
    picture: 'act-2-end',
    title: 'The meadow is free!',
    story: 'Queen Jelly is beaten, and the flowers turn to the sun again. You did not need much: just twelve cards, and a plan.',
  },
}

const between = (min: number, max: number) => min + Math.random() * (max - min)
/** Fireflies in the evening after the first map, petals on the wind after the last one. */
const FIREFLIES = Array.from({ length: 22 }, () => ({ left: between(10, 1270), top: between(330, 700), animationDuration: `${between(5, 9)}s, ${between(1.6, 3.4)}s`, animationDelay: `${-between(0, 9)}s`, '--x': `${between(-130, 130)}px`, '--y': `${between(-90, 60)}px` }) as CSSProperties)
const PETALS = Array.from({ length: 34 }, (_, i) => ({ left: between(-200, 1240), scale: between(0.7, 1.4), background: ['#ffb7d5', '#ffd9e8', '#ffe08a', '#cdb4ff'][i % 4], animationDuration: `${between(6, 11)}s`, animationDelay: `${-between(0, 11)}s` }))

/** The end of a map: what you did in this run, and the deck you did it with. */
export function Ending({ run, onMap, onNewRun, onTitle }: { run: Run; onMap: () => void; onNewRun: () => void; onTitle: () => void }) {
  const [act] = useState(run.act) // stays the same while the curtain closes
  const { picture, title, story } = CHAPTERS[act]
  const { fights, turns, hit, hitBy } = run.stats
  const deck = run.deck.map((id) => CARDS[id]).sort(byCostAndName)

  return (
    <div className={`ending act-${act}`}>
      <img className="backdrop" src={roomArt(picture)} alt="" />
      {act === 1 ? FIREFLIES.map((style, i) => <i key={i} className="firefly" style={style} />) : PETALS.map((style, i) => <i key={i} className="petal" style={style} />)}
      <Hero id={getHero()} />
      <main>
        <h1>{title}</h1>
        <p>{story}</p>
        <dl>
          <Stat label="Fights won" value={fights} />
          <Stat label="Turns" value={turns} />
          <Stat label="Coins earned" value={run.earned} />
          <Stat label={`Biggest hit${hitBy ? `: ${nameOf(hitBy)}` : ''}`} value={hit} />
        </dl>
        <div className="final-deck">
          {deck.map((def, i) => (
            <div key={i} style={{ animationDelay: `${2.5 + i * 0.05}s` }}>
              <CardFace def={def} />
            </div>
          ))}
        </div>
        <footer>
          <MasteryBar masteries={run.masteries} />
          <RelicBar relics={run.relics} />
        </footer>
      </main>
      <nav>
        {act === 1 ? (
          <MenuButton
            art={GOLD}
            onClick={() => {
              run.leaveRoom()
              onMap()
            }}
          >
            On to Act II
          </MenuButton>
        ) : (
          <>
            <MenuButton art={GOLD} onClick={onNewRun}>
              New run
            </MenuButton>
            <MenuButton art={STONE} onClick={onTitle}>
              Title screen
            </MenuButton>
          </>
        )}
      </nav>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function nameOf(by: Hit['by']) {
  if (by === 'burn') return 'Burn'
  if (by === 'charge') return CARDS.staticCharge.name
  return by in CARDS ? CARDS[by as keyof typeof CARDS].name : 'a relic'
}

/** The drawing from the battlefield, with every part as its own picture, so the wind can move the cape. */
function Hero({ id }: { id: HeroId }) {
  const rig = RIGS[HEROES[id].victorious]
  const [parts] = useState(() => rig.parts.filter((part) => !part.hidden).map((part) => ({ ...part, src: uri(partSvg(rig, part, 0.8)) })))
  const [x, y] = rig.origin
  return (
    <div className="ending-hero" role="img" aria-label="Your mage, victorious">
      <div className={id}>
        {parts.map(({ name, box: [left, top, width, height], pivot, src }) => (
          <img key={name} className={name} src={src} alt="" style={{ left: left - x, top: top - y, width, height, transformOrigin: `${pivot[0] - left}px ${pivot[1] - top}px` }} />
        ))}
      </div>
    </div>
  )
}
