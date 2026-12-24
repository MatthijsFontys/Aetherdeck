import { enemyPictures } from '../art/enemy-pictures'
import { icons } from '../art/hud'
import { crystals } from '../art/status'
import type { Combat, Enemy } from '../combat/combat'
import { colorOf, WEAK } from '../combat/enemies'

/** What an enemy is going to do, above its health bar. */
export function IntentBadge({ combat, enemy }: { combat: Combat; enemy: Enemy }) {
  const intent = combat.intentOf(enemy)
  // The colours already have their own text, and it is a long one.
  const tip = (text: string) => (enemy.def.rule && !enemy.def.colors ? `${text}. ${enemy.def.rule}` : text)
  if (intent.kind === 'attack') {
    const amount = intent.hits > 1 ? `${intent.damage}×${intent.hits}` : `${intent.damage}`
    return (
      <div className="intent" data-tip={tip(`Will attack for ${amount} damage${intent.block ? ` and gain ${intent.block} block` : ''}`)}>
        <img src={icons.sword} alt="Attack" />
        <span>{amount}</span>
        {intent.block && <img src={icons.shield} alt="Block" />}
      </div>
    )
  }
  if (intent.kind === 'summon') {
    return (
      <div className="intent" data-tip={tip(`Will call ${intent.count} helpers, as long as there is room`)}>
        <img src={enemyPictures[intent.helper.look]} alt="Call helpers" />
        <span>×{intent.count}</span>
      </div>
    )
  }
  if (intent.kind === 'guard') {
    return (
      <div className="intent" data-tip={tip(`Will gain ${intent.block} block`)}>
        <img src={icons.shield} alt="Block" />
      </div>
    )
  }
  return (
    <div className="intent" data-tip={tip(`Will gain ${intent.block ? `${intent.block} block and ` : ''}${intent.strength} strength`)}>
      {intent.block > 0 && <img src={icons.shield} alt="Block" />}
      <img src={icons.strength} alt="Strength" />
    </div>
  )
}

/** Which magic is weak against this enemy now, and which one next turn. */
export function ColorBadge({ enemy }: { enemy: Enemy }) {
  const now = colorOf(enemy)
  const next = colorOf(enemy, 1)
  if (!now || !next) return null
  const name = (school: string) => school[0].toUpperCase() + school.slice(1)
  const percent = `${WEAK * 100}%`
  return (
    <div className="colors" data-tip={`Now ${name(now)} cards${now === 'fire' ? ' and Burn' : ''} only do ${percent} of their damage. Next turn that is ${name(next)}.`}>
      <span key={now} className={now}>
        <img src={crystals[now]} alt="" />
        {name(now)} only {percent}
      </span>
      <small>
        next <img src={crystals[next]} alt="" /> {name(next)}
      </small>
    </div>
  )
}
