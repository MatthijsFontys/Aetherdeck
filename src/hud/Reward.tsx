import { useState } from 'react'
import { icons } from '../art/hud'
import { CARDS, type SpellId } from '../combat/cards'
import type { RelicId } from '../combat/relics'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { CardFace } from './Hand'
import { RelicChoice } from './Relics'

/** After a won fight: first a relic if it was an elite, then pick one of three cards, and the card in your deck that makes way for it. */
export function Reward({ run, summary, onMap }: { run: Run; summary: string; onMap: () => void }) {
  // The run forgets the offer once you choose. This keeps it on screen until the map is there.
  const [offer] = useState(run.offer)
  const [deck] = useState(run.deck)
  const [relics, setRelics] = useState(run.relicOffer)
  const [picked, setPicked] = useState<SpellId | null>(null)

  const pick = (id: SpellId | null) => {
    sfx('draw')
    setPicked(id)
  }
  const takeRelic = (id: RelicId) => {
    run.takeRelic(id)
    setRelics([])
  }
  const replace = (old: SpellId) => {
    run.swap(old, picked!)
    onMap()
  }
  const skip = () => {
    run.skipOffer()
    onMap()
  }

  if (picked) {
    const kinds = [...new Set(deck)].sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name))
    return (
      <div className="panel swap">
        <h2>Which card makes way for {CARDS[picked].name}?</h2>
        <div className="swap-row">
          <div className="pick new">
            <CardFace def={CARDS[picked]} />
          </div>
          <i aria-hidden="true">→</i>
          <div className="picks deck">
            {kinds.map((id) => (
              <button key={id} className="pick" aria-label={`Replace ${CARDS[id].name}`} onClick={() => replace(id)}>
                <CardFace def={CARDS[id]} />
                <b className="copies">{deck.filter((other) => other === id).length}×</b>
              </button>
            ))}
          </div>
        </div>
        <button className="quiet" onClick={() => pick(null)}>
          Back
        </button>
      </div>
    )
  }
  const cards = (
    <>
      <h2>Choose a new card</h2>
      <div className="picks">
        {offer.map((id) => (
          <button key={id} className="pick" aria-label={`Choose ${CARDS[id].name}`} onClick={() => pick(id)}>
            <CardFace def={CARDS[id]} />
          </button>
        ))}
      </div>
      <button className="quiet" onClick={skip}>
        No thanks, keep my deck
      </button>
    </>
  )
  return (
    <div className="panel offer">
      <h1>Victory!</h1>
      <p>{summary}</p>
      <p className="reward">
        <img src={icons.coin} alt="Coins" />+{run.reward}
      </p>
      {relics.length > 0 ? <RelicChoice offer={relics} onChoose={takeRelic} /> : cards}
    </div>
  )
}
