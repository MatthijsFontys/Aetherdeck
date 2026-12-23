import '@fontsource/lilita-one'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/alegreya-sans-sc/latin-800.css'
import '../style.css'
import './design.css'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { enemyPictures } from '../art/enemy-pictures'
import { uri } from '../art/icon'
import { mapIcons } from '../art/map-icons'
import { cardArt, relicArt } from '../art/pictures'
import { radial, svg } from '../art/rig'
import { CARDS, STARTER_DECK, type School } from '../combat/cards'
import { RELICS } from '../combat/relics'
import { CardFace } from '../hud/Hand'
import { BIG_MASTERIES, MASTERIES, type BigMastery, type Mastery } from '../masteries'
import { ideaPictures } from './idea-pictures'
import { BUILDS, CARD_IDEAS, DECIDED, ENEMY_NOTES, GAME_CARDS, GAME_RELICS, MASTERIES_LEFT_OUT, MASTERY_NOTES, QUESTIONS, RELIC_IDEAS, STOP_NOTES, type Status } from './notes'

const STATUS: Record<Status, string> = { game: 'In the game', idea: 'Idea', dropped: 'Dropped' }

/** Stands in for a picture that is not drawn yet. */
const placeholder = (light: string, dark: string) =>
  uri(svg('0 0 160 110', 320, 220, radial('bg', [[0, light], [1, dark]], 'cx="0.5" cy="0.5" r="0.7"'), `
    <rect width="160" height="110" fill="url(#bg)"/>
    <rect x="50" y="26" width="60" height="50" rx="8" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 6" opacity=".6"/>
    <path d="M58 68 L73 48 L83 60 L90 53 L102 68Z" fill="#fff" opacity=".6"/><circle cx="94" cy="40" r="5" fill="#fff" opacity=".6"/>`))
const placeholders: Record<School, string> = {
  fire: placeholder('#c9634a', '#5a2323'),
  storm: placeholder('#5f86b8', '#213358'),
  ward: placeholder('#5aa0cf', '#1f406e'),
  arcane: placeholder('#9563c4', '#3a2160'),
}

const cards = [
  ...Object.values(CARDS).map((def) => ({ ...def, ...GAME_CARDS[def.id], status: 'game' as Status, copies: STARTER_DECK.filter((id) => id === def.id).length })),
  ...CARD_IDEAS.map((idea) => ({ ...idea, copies: 0 })),
]
const relics = [...Object.values(RELICS).map((def) => ({ ...def, ...GAME_RELICS[def.id], status: 'game' as Status })), ...RELIC_IDEAS]

/** Large, and as small as it is at the top of the screen. */
function RelicPicture({ name }: { name: string }) {
  const src = relicArt(name)
  if (!src) return <i aria-hidden="true">?</i>
  return (
    <div className="relic-picture">
      <img src={src} alt="" />
      <span>
        <img src={src} alt="" />
      </span>
    </div>
  )
}

const RELIC_SIZES = [
  { size: 'big', title: 'Big relics', from: 'They can carry a whole deck. You get them from elites and mysteries.' },
  { size: 'small', title: 'Small relics', from: 'A nice extra. You get them from treasure and the merchant.' },
] as const

const alive = cards.filter((card) => card.status !== 'dropped')
const list = new Intl.ListFormat('en')
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function Page() {
  return (
    <main>
      <header>
        <h1>Aetherdeck design notes</h1>
        <p>
          {count(alive.filter((c) => c.status === 'game').length, 'card')} in the game, {count(alive.filter((c) => c.status === 'idea').length, 'idea')}. All costs and numbers are a first guess.
        </p>
        <nav>
          {Object.entries(BUILDS).map(([school, { title }]) => (
            <a key={school} href={`#${school}`} className={school}>
              {title} <b>{alive.filter((c) => c.school === school).length}</b>
            </a>
          ))}
          <a href="#masteries">Masteries</a>
          <a href="#relics">Relics</a>
          <a href="#enemies">Enemies</a>
          <a href="#new-enemies">New enemies</a>
          <a href="#stops">Stops</a>
          <a href="#questions">Decided and open</a>
        </nav>
      </header>
      {(Object.keys(BUILDS) as School[]).map((school) => (
        <Section key={school} id={school} title={BUILDS[school].title} text={BUILDS[school].plan}>
          <div className="design-cards">
            {cards.filter((card) => card.school === school).map((card) => (
              <article key={card.name} className={card.status}>
                <div className="slot">
                  <CardFace def={card} fallbackArt={placeholders[card.school]} />
                </div>
                <div>
                  <Tag status={card.status} />
                  <p>{card.why}</p>
                  <p className="with">Good with {list.format(card.goodWith)}</p>
                  {card.copies > 0 && <p className="with">{card.copies}× in the starting deck</p>}
                  {card.open && <p className="open">{card.open}</p>}
                </div>
              </article>
            ))}
          </div>
        </Section>
      ))}
      <Section id="masteries" title="Masteries" text="You choose them before a run, with 5 points. You can already choose them on the mastery screen, but they do nothing yet.">
        {(Object.keys(MASTERIES) as School[]).map((school) => (
          <div key={school} className={`relic-group mastery-group ${school}`}>
            <h3>{BUILDS[school].title}</h3>
            {BIG_MASTERIES.filter(({ needs }) => needs[school] === 4).map((big) => (
              <MasteryNote key={big.name} mastery={big} label={`Big: take any 4 in ${BUILDS[school].title}`} />
            ))}
            <div className="rows">
              {MASTERIES[school].map((mastery) => (
                <MasteryNote key={mastery.name} mastery={mastery} />
              ))}
            </div>
          </div>
        ))}
        <div className="relic-group mastery-group">
          <h3>Mixing two branches</h3>
          <p>Take any 2 in both, and you get one of these big masteries.</p>
          <div className="rows">
            {BIG_MASTERIES.filter((big) => schoolsOf(big).length === 2).map((big) => (
              <MasteryNote key={big.name} mastery={big} label={schoolsOf(big).map((school) => BUILDS[school].title).join(' + ')} />
            ))}
          </div>
        </div>
        <div className="relic-group left-out">
          <h3>Left out for now</h3>
          <p>You picked these too. We can still swap one in.</p>
          <ul>
            {MASTERIES_LEFT_OUT.map(({ name, place, text, reason }) => (
              <li key={name}>
                <h4>{name}</h4> <span className="tag dropped">{place}</span>
                <p>{text}</p>
                <p className="with">{reason}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <Section id="relics" title="Relics" text="You keep a relic for the whole run. Some reward mixing magic, others reward sticking to one kind.">
        {RELIC_SIZES.map(({ size, title, from }) => (
          <div key={size} className={`relic-group ${size}`}>
            <h3>{title}</h3>
            <p>{from}</p>
            <div className="rows">
              {relics.filter((relic) => relic.size === size).map((relic) => (
                <article key={relic.name} className={relic.status}>
                  <RelicPicture name={relic.name} />
                  <div>
                    <h3>{relic.name}</h3>
                    <Tag status={relic.status} />
                    <p>{relic.text}</p>
                    <p className="with">Good for {relic.helps}</p>
                    {relic.open && <p className="open">{relic.open}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </Section>
      <Section id="enemies" title="Enemies" text="Every enemy should ask something different of your deck.">
        <div className="rows">
          {ENEMY_NOTES.filter((enemy) => !enemy.drawn).map((enemy) => (
            <article key={enemy.name} className={enemy.status}>
              {enemy.pictures.length ? enemy.pictures.map((look) => <img key={look} src={enemyPictures[look]} alt="" />) : <i aria-hidden="true">?</i>}
              <div>
                <h3>{enemy.name}</h3>
                <Tag status={enemy.status} />
                <p>{enemy.does}</p>
                <p className="with">{enemy.tests}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section id="new-enemies" title="New enemies" text="Drawn, but not in the game yet. Each one is shown at the size it would have in a fight.">
        <div className="drawn">
          {ENEMY_NOTES.map(
            (enemy) =>
              enemy.drawn && (
                <article key={enemy.name}>
                  <div className="meadow">
                    {enemy.drawn.map((name, i) => (
                      <img key={i} {...ideaPictures[name]} alt="" />
                    ))}
                  </div>
                  <h3>{enemy.name}</h3>
                  <p>{enemy.does}</p>
                  <p className="with">{enemy.tests}</p>
                </article>
              ),
          )}
        </div>
      </Section>
      <Section id="stops" title="Stops on the map" text="What each stop is for.">
        <div className="rows">
          {STOP_NOTES.map((stop) => (
            <article key={stop.name} className={stop.verdict === 'Dropped' ? 'dropped' : ''}>
              <img src={uri(mapIcons[stop.icon])} alt="" />
              <div>
                <h3>{stop.name}</h3>
                <span className={`tag ${{ Keep: 'game', 'Not sure': 'idea', Dropped: 'dropped' }[stop.verdict]}`}>{stop.verdict}</span>
                <p>{stop.note}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section id="questions" title="Decided">
        <ul>
          {DECIDED.map((decision) => (
            <li key={decision}>{decision}</li>
          ))}
        </ul>
        <h2 className="next">Still open</h2>
        <ol>
          {QUESTIONS.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      </Section>
    </main>
  )
}

function Section({ id, title, text, children }: { id: string; title: string; text?: string; children: ReactNode }) {
  return (
    <section id={id}>
      {/* Only the kinds of magic have a colour. Other names could be classes of the game itself. */}
      <h2 className={id in BUILDS ? id : undefined}>{title}</h2>
      {text && <p className="lead">{text}</p>}
      {children}
    </section>
  )
}

const schoolsOf = ({ needs }: BigMastery) => Object.keys(needs) as School[]

/** Big ones have a label that says how you get them. */
function MasteryNote({ mastery, label }: { mastery: Mastery; label?: string }) {
  const { why, open } = MASTERY_NOTES[mastery.name]
  return (
    <article className={label ? 'big' : ''}>
      <img src={cardArt(CARDS[mastery.picture].name)} alt="" />
      <div>
        <h3>{mastery.name}</h3>
        {label && <span className="tag">{label}</span>}
        <p>{mastery.text}</p>
        <p className="with">{why}</p>
        {open && <p className="open">{open}</p>}
      </div>
    </article>
  )
}

const Tag = ({ status }: { status: Status }) => <span className={`tag ${status}`}>{STATUS[status]}</span>

createRoot(document.getElementById('design')!).render(<Page />)
