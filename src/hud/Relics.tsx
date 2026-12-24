import { masteryArt, relicArt } from '../art/pictures'
import type { Combat } from '../combat/combat'
import { RELICS, type RelicId } from '../combat/relics'
import { masteryOf, type MasteryName } from '../masteries'
import { sfx } from '../sfx'

/** The relics you have. In a fight they light up when they do something. */
export function RelicBar({ relics, combat }: { relics: RelicId[]; combat?: Combat }) {
  if (!relics.length) return null
  return (
    <div className="relic-bar">
      {relics.map((id) => {
        const { name, text } = RELICS[id]
        const uses = combat?.uses[id] ?? 0
        const count = combat?.countOf(id)
        return (
          <div key={id} className="relic" role="img" aria-label={`${name}: ${text}`} data-tip={`${name}: ${text}`}>
            <img key={uses} className={uses ? 'used' : ''} src={relicArt(name)} alt="" />
            {/* What the relic is waiting for: the cards so far, the extra damage, or the magic of your last card. */}
            {!!count && <b>{count}</b>}
            {id === 'prism' && combat?.lastSchool && <i className={combat.lastSchool} />}
          </div>
        )
      })}
    </div>
  )
}

/** The masteries of this run, next to the relics. The first one is the big one, if you have it. */
export function MasteryBar({ masteries, combat }: { masteries: MasteryName[]; combat?: Combat }) {
  if (!masteries.length) return null
  return (
    <div className="relic-bar mastery-bar">
      {masteries.map((name) => {
        const mastery = masteryOf(name)
        const tip = `${name}: ${mastery.text}`
        const uses = combat?.uses[name] ?? 0
        const count = combat?.countOf(name)
        return (
          <div key={name} className={`relic mastery ${'needs' in mastery ? 'big' : ''}`} role="img" aria-label={tip} data-tip={tip}>
            <img key={uses} className={uses ? 'used' : ''} src={masteryArt(name)} alt="" />
            {!!count && <b>{count}</b>}
          </div>
        )
      })}
    </div>
  )
}

export function RelicChoice({ offer, onChoose }: { offer: RelicId[]; onChoose: (id: RelicId) => void }) {
  return (
    <>
      <h2>Choose a relic</h2>
      <div className="relic-picks">
        {offer.map((id) => (
          <button
            key={id}
            aria-label={`Choose ${RELICS[id].name}`}
            data-explain={RELICS[id].text}
            onClick={() => {
              sfx('relic')
              onChoose(id)
            }}
          >
            <img src={relicArt(RELICS[id].name)} alt="" />
            <strong>{RELICS[id].name}</strong>
            <span>{RELICS[id].text}</span>
          </button>
        ))}
      </div>
    </>
  )
}
