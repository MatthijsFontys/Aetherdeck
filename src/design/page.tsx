import '@fontsource/lilita-one'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/alegreya-sans-sc/latin-800.css'
import '../style.css'
import './design.css'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { cardArt } from '../art/cards'
import { uri } from '../art/icon'
import { jellyfishArt } from '../art/jellyfish'
import { mapIcons } from '../art/map-icons'
import { radial, svg } from '../art/rig'
import { CARDS, STARTER_DECK, type School } from '../combat/cards'
import { CardLook } from '../hud/Hand'
import { BUILDS, CARD_IDEAS, DECIDED, ENEMY_NOTES, GAME_CARDS, QUESTIONS, RELIC_IDEAS, STOP_NOTES, type Status } from './notes'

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

/** Pictures we are trying out, by file name: flame-wave.webp belongs to Flame Wave. The game itself still uses its own. */
const trialArt = import.meta.glob<string>('./card-art/*.webp', { eager: true, import: 'default' })
const trialFile = (name: string) => `./card-art/${name.toLowerCase().replaceAll(' ', '-')}.webp`

const jelly = uri(svg('0 0 960 992', 240, 248, jellyfishArt.defs, jellyfishArt.parts.filter((part) => !part.hidden).map((part) => part.svg).join('')))
const pictures = { jelly, queen: uri(mapIcons.boss) }

const cards = [
  ...Object.values(CARDS).map((def) => ({ ...def, ...GAME_CARDS[def.id], status: 'game' as Status, art: cardArt[def.id], copies: STARTER_DECK.filter((id) => id === def.id).length })),
  ...CARD_IDEAS.map((idea) => ({ ...idea, art: placeholders[idea.school], copies: 0 })),
]
const alive = cards.filter((card) => card.status !== 'dropped')
const list = new Intl.ListFormat('en')
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function Page() {
  return (
    <main>
      <header>
        <h1>Aetherdeck design notes</h1>
        <p>
          {count(alive.filter((c) => c.status === 'game').length, 'card')} in the game, {count(alive.filter((c) => c.status === 'idea').length, 'idea')}. Costs and numbers of ideas are a first guess.
        </p>
        <nav>
          {Object.entries(BUILDS).map(([school, { title }]) => (
            <a key={school} href={`#${school}`} className={school}>
              {title} <b>{alive.filter((c) => c.school === school).length}</b>
            </a>
          ))}
          <a href="#relics">Relics</a>
          <a href="#enemies">Enemies</a>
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
                  <CardLook look={card} art={trialArt[trialFile(card.name)] ?? card.art} className="" />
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
      <Section id="relics" title="Relics" text="You keep a relic for the whole run. Some reward mixing magic, others reward sticking to one kind.">
        <div className="rows">
          {RELIC_IDEAS.map((relic) => (
            <article key={relic.name} className={relic.status}>
              <i aria-hidden="true">?</i>
              <div>
                <h3>{relic.name}</h3>
                <Tag status={relic.status} />
                <p>{relic.does}</p>
                <p className="with">
                  {relic.size === 'big' ? 'Big relic' : 'Small relic'}. {relic.helps}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section id="enemies" title="Enemies" text="Every enemy should ask something different of your deck.">
        <div className="rows">
          {ENEMY_NOTES.map((enemy) => (
            <article key={enemy.name} className={enemy.status}>
              {enemy.picture ? <img src={pictures[enemy.picture]} alt="" /> : <i aria-hidden="true">?</i>}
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
      <h2 className={id}>{title}</h2>
      {text && <p className="lead">{text}</p>}
      {children}
    </section>
  )
}

const Tag = ({ status }: { status: Status }) => <span className={`tag ${status}`}>{STATUS[status]}</span>

createRoot(document.getElementById('design')!).render(<Page />)
