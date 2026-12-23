import { relicArt } from '../art/pictures'
import type { Combat } from '../combat/combat'
import { RELICS, type RelicId } from '../combat/relics'
import { sfx } from '../sfx'

/** The relics you have. In a fight they light up when they do something. */
export function RelicBar({ relics, combat }: { relics: RelicId[]; combat?: Combat }) {
  if (!relics.length) return null
  return (
    <div className="relic-bar">
      {relics.map((id) => {
        const { name, text } = RELICS[id]
        const uses = combat?.relicUses[id] ?? 0
        return (
          <div key={id} className="relic" role="img" aria-label={`${name}: ${text}`} data-tip={`${name}: ${text}`}>
            <img key={uses} className={uses ? 'used' : ''} src={relicArt(name)} alt="" />
            {/* What the relic is waiting for: the cards so far, or the magic of your last card. */}
            {id === 'stormBell' && !!combat?.bellCount && <b>{combat.bellCount}</b>}
            {id === 'prism' && combat?.lastSchool && <i className={combat.lastSchool} />}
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
