import type { Combat } from './combat/combat'
import { ENEMIES } from './combat/enemies'

/** A walk through one area: a row of fights, with coins for every win. */
export class Run {
  readonly place = 'Sunny Meadow'
  readonly fights = 5
  /** The fight we are in, counted from 1. */
  fight = 1
  coins = 0

  constructor(private combat: Combat) {
    combat.onWon = () => (this.coins += this.reward)
  }

  get reward() {
    return this.combat.enemies.reduce((sum, enemy) => sum + enemy.def.coins, 0)
  }

  get isLastFight() {
    return this.fight === this.fights
  }

  begin() {
    this.fight = 1
    this.coins = 0
    this.startFight()
  }

  /** After a win: on to the next stop. After a loss or the last fight: a new run. */
  next() {
    if (this.combat.phase !== 'won' || this.isLastFight) return this.begin()
    this.fight++
    this.startFight()
  }

  private startFight() {
    void this.combat.start([ENEMIES.jellyfish]) // every stop has the same enemy, until there are more
  }
}
