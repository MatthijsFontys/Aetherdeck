import { useState, type ReactNode } from 'react'
import { enemyPictures, potionPictures } from '../art/enemy-pictures'
import { icons } from '../art/hud'
import { relicArt } from '../art/pictures'
import { CARDS, type CardDef } from '../combat/cards'
import { coinText, ENCOUNTERS, STANCES, tougher, type EnemyDef, type Intent } from '../combat/enemies'
import { RELICS } from '../combat/relics'
import { cardFor, masteriesToPlay, startingDeck } from '../masteries'
import { sfx } from '../sfx'
import { CardGrid } from './PileView'

/** Everyone you can meet once, by the kind of stop. The groups share some of them. */
const FOES = (['battle', 'elite', 'boss'] as const).map((stop) => ({ stop, enemies: [...new Set(ENCOUNTERS.filter((encounter) => encounter.stop === stop).flatMap(({ enemies }) => enemies))] }))
const STOPS = { battle: 'Fights', elite: 'Elites', boss: 'Boss' }

const TABS = {
  cards: { name: 'Cards', count: Object.keys(CARDS).length },
  relics: { name: 'Relics', count: Object.keys(RELICS).length },
  enemies: { name: 'Enemies', count: FOES.flatMap(({ enemies }) => enemies).length },
}
type Tab = keyof typeof TABS

/** Everything there is in the game. */
export function Compendium({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('cards')
  return (
    <div className="modal compendium" role="dialog" aria-modal="true" aria-label="Deck & Compendium" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <header>
          <img src={icons.deck} alt="" />
          <h2>Compendium</h2>
          <div className="tabs" role="tablist">
            {(Object.keys(TABS) as Tab[]).map((id) => (
              <button
                key={id}
                role="tab"
                aria-selected={id === tab}
                onClick={() => {
                  sfx('draw')
                  setTab(id)
                }}
              >
                {TABS[id].name} <small>{TABS[id].count}</small>
              </button>
            ))}
          </div>
          <button className="close" onClick={onClose} aria-label="Close" autoFocus>
            ×
          </button>
        </header>
        <div className="tab-panel" role="tabpanel" aria-label={TABS[tab].name}>
          {tab === 'cards' && <Cards />}
          {tab === 'relics' && <Relics />}
          {tab === 'enemies' && <Enemies />}
        </div>
      </div>
    </div>
  )
}

function Cards() {
  const masteries = masteriesToPlay()
  const deck = startingDeck(masteries)
  const caption = ({ id, onlyWith }: CardDef) => {
    const instead = cardFor(id, masteries)
    if (instead !== id) return `Becomes ${CARDS[instead].name}`
    const copies = deck.filter((other) => other === id).length
    return copies ? `${copies}× at the start` : onlyWith ? `With ${onlyWith}` : 'Win it in a fight'
  }
  return <CardGrid cards={Object.values(CARDS)} caption={caption} />
}

const SIZES = [
  { size: 'big', name: 'Big relics', from: 'From elites, mysteries and the end of Act I' },
  { size: 'small', name: 'Small relics', from: 'From treasure chests, mysteries and the merchant' },
]

function Relics() {
  return SIZES.map(({ size, name, from }) => (
    <section key={size}>
      <h3>
        {name} <small>{from}</small>
      </h3>
      <ul className="all-relics">
        {Object.values(RELICS)
          .filter((relic) => relic.size === size)
          .map((relic) => (
            <li key={relic.id} data-explain={relic.text}>
              <img src={relicArt(relic.name)} alt="" />
              <p>
                <strong>{relic.name}</strong>
                {relic.text}
              </p>
            </li>
          ))}
      </ul>
    </section>
  ))
}

function Enemies() {
  const [chosen, setChosen] = useState<EnemyDef>(FOES[0].enemies[0])
  return (
    <div className="bestiary">
      <div className="kinds">
        {FOES.map(({ stop, enemies }) => (
          <section key={stop}>
            <h3>{STOPS[stop]}</h3>
            {enemies.map((enemy) => (
              <button key={enemy.look} aria-label={enemy.name} aria-pressed={enemy === chosen} onClick={() => setChosen(enemy)}>
                <img src={enemyPictures[enemy.look]} alt="" />
                {enemy.name}
              </button>
            ))}
          </section>
        ))}
      </div>
      <Enemy key={chosen.look} enemy={chosen} isBoss={FOES[2].enemies.includes(chosen)} />
    </div>
  )
}

/** What you want to know before you meet it. */
function Enemy({ enemy, isBoss }: { enemy: EnemyDef; isBoss: boolean }) {
  const [act, setAct] = useState(isBoss ? 2 : 1)
  const def = act === 2 && !isBoss ? tougher(enemy) : enemy
  const helper = def.pattern.find((intent) => intent.kind === 'summon')?.helper
  return (
    <article className="about">
      <img className="picture" src={enemyPictures[def.look]} alt="" />
      <h3>{def.name}</h3>
      <div className="facts">
        <Health hp={def.hp} />
        <span>
          <img src={icons.coin} alt="" /> {coinText(def.coins)}
        </span>
        {!isBoss && (
          <span className="acts" role="group" aria-label="Act">
            {[1, 2].map((n) => (
              <button key={n} aria-pressed={n === act} onClick={() => setAct(n)}>
                Act {'I'.repeat(n)}
              </button>
            ))}
          </span>
        )}
      </div>
      {def.rule && <p className="rule">{def.rule}</p>}
      <Turns def={def} />
      {def.splits && <Later title="Splits into two" def={def.splits} health="shared" />}
      {def.becomes && <Later title="Becomes" def={def.becomes} />}
      {helper && <Later title="Calls" def={helper} />}
    </article>
  )
}

const Health = ({ hp }: { hp: ReactNode }) => (
  <span>
    <img src={icons.heart} alt="" /> {hp} health
  </span>
)

/** Who else comes out of it during the fight. */
function Later({ title, def, health }: { title: string; def: EnemyDef; health?: string }) {
  return (
    <section className="later">
      <h4>
        <img src={enemyPictures[def.look]} alt="" />
        {title}: {def.name} <Health hp={health ?? def.hp} />
      </h4>
      <Turns def={def} />
    </section>
  )
}

/** Its turns, in the order in which they repeat. */
function Turns({ def }: { def: EnemyDef }) {
  return (
    <>
      <ol className={def.pattern.length > 1 ? '' : 'every'}>
        {def.pattern.map((intent, i) => (
          <Turn key={i} def={def} intent={intent} step={i} />
        ))}
      </ol>
      {def.alone && (
        <ol className="every alone">
          {def.alone.map((intent, i) => (
            <Turn key={i} def={def} intent={intent} step={i} />
          ))}
        </ol>
      )}
    </>
  )
}

function Turn({ def, intent, step }: { def: EnemyDef; intent: Intent; step: number }) {
  const potion = def.potions?.[step]
  const stance = def.stances?.[step]
  const { icon, text } = describe(intent, def)
  return (
    <li>
      <img src={potion ? potionPictures[potion] : icon} alt="" />
      {text}
      {stance && `, and takes ${STANCES[stance].means}`}
    </li>
  )
}

/** One turn in words, with the icon that you see above its health bar in a fight. */
function describe(intent: Intent, def: EnemyDef): { icon: string; text: string } {
  const hit = (damage: number) => Math.round(damage * (def.power ?? 1))
  switch (intent.kind) {
    case 'attack': {
      const { damage, hits, block, choir, throws, steals, foiled, cleanses } = intent
      const also = [block && `gains ${block} block`, steals && `steals ${coinText(steals)}`].filter(Boolean).map((what) => `, and ${what}`).join('')
      if (throws) return { icon: icons.acorn, text: `Throws all its acorns, for ${hit(damage)} damage each` }
      if (choir) return { icon: icons.sword, text: `Hits for ${choir.map(hit).join(', ').replace(/, (\d+)$/, ' or $1')} damage, with 1, 2 or 3 frogs left` }
      const text = `${cleanses ? 'Washes away its Burn and your block, and hits' : 'Hits'}${hits > 1 ? ` ${hits} times` : ''} for ${hit(damage)} damage${foiled ? `, or ${hit(foiled)} if you played the marked card` : ''}${also}`
      return { icon: icons.sword, text }
    }
    case 'guard':
      return { icon: icons.shield, text: `Gains ${intent.block} block` }
    case 'puff':
      return { icon: icons.strength, text: `${intent.block ? `Gains ${intent.block} block, and hits` : 'Hits'} ${intent.strength} harder from now on` }
    case 'heal':
      return { icon: icons.heal, text: `Heals ${intent.amount} health` }
    case 'bathe':
      return { icon: icons.dust, text: 'Takes a dust bath' }
    case 'eat':
      return { icon: icons.leaf, text: 'Eats a leaf' }
    case 'dig':
      return { icon: icons.dig, text: 'Hides underground' }
    case 'flee':
      return { icon: icons.flee, text: 'Flies away' }
    case 'sleep':
      return { icon: icons.sleep, text: `You draw ${intent.less} cards less next turn` }
    case 'stink':
      return { icon: icons.stink, text: `Sprays you with ${intent.amount} stink` }
    case 'spore':
      return { icon: icons.spore, text: 'Puts a Spore in your deck' }
    case 'raise':
      return { icon: icons.raise, text: 'Raises its sword' }
    case 'gather':
      return { icon: icons.acorn, text: `Finds ${intent.acorns} acorns` }
    case 'summon':
      return { icon: enemyPictures[intent.helper.look], text: `Calls ${intent.count} helpers` }
  }
}
