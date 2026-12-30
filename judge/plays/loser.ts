// A player who wants to lose: he sells his base and sends everybody against the enemy's guns. Those who cannot get there shoot at each other.

import * as ra from '../../src/engine/all.ts'
import { General, type Foot } from './general.ts'
import type { Hands, Mine } from './hands.ts'
import { beside, ways } from './paths.ts'
import { cellOf, HARMLESS, isBuilding, nameOf, Player, typeOf } from './player.ts'

export class Loser extends Player {
  override think(): void {
    if (ra.Frame % 30 !== 10) return
    const men = this.men as Foot[]
    const planes = men.filter((o) => o.What_Am_I() === ra.RTTI_AIRCRAFT)
    for (const building of this.buildings) {
      const field = typeOf(building).ToBuild === ra.RTTI_AIRCRAFTTYPE && planes.length > 0 && planes.length < men.length
      if (building.Can_Demolish() && !field && this.hands.room > 20) this.hands.give('SELL', building.As_Target())
    }
    const foes = this.foes.filter((foe) => !HARMLESS.test(nameOf(foe)))
    const guns = foes.filter((o) => o.Is_Weapon_Equipped() && (isBuilding(o) || o.What_Am_I() === ra.RTTI_UNIT))
    const lost: Foot[] = []
    for (const man of men) {
      if (this.hands.room < 20) return
      if (ra.Target_Legal(man.TarCom) || ra.Target_Legal(man.NavCom) || (planes.includes(man) && planes.length < men.length)) continue
      const found = ways(man)
      const far = Math.max(1, Math.min(4, Math.floor((man.Techno_Type_Class().PrimaryWeapon?.Range ?? 0) / 256) - 1))
      const near = [...guns, ...foes].filter((foe) => beside(found, cellOf(foe), far) >= 0).slice(0, 30).sort((a, b) => man.Distance_Abstract(a) - man.Distance_Abstract(b))
      const foe = near[this.dice.below(Math.min(3, near.length))]
      if (foe === undefined) lost.push(man)
      else this.hands.click([man], man.Is_Weapon_Equipped() ? foe : cellOf(foe))
    }
    // The last one of them falls to his own planes, which have to land somewhere until then
    if (lost.length > 0) for (const plane of planes) if (!ra.Target_Legal(plane.TarCom) && plane.Ammo > 0) this.hands.click([plane], lost[0]!, { ctrl: true })
    // Two by two, so that the last two may fall at once. That takes luck, so they stand up anew now and then
    const anew = lost.length === 2 && this.dice.chance(60)
    for (const [i, man] of lost.entries()) {
      if (anew) {
        this.hands.click([man], cellOf(lost[0]!) + this.dice.below(5) - 2 + 128 * (this.dice.below(5) - 2))
        continue
      }
      const other: Mine | undefined = lost[i % 2 === 0 ? i + 1 : i - 1] ?? lost[0]
      if (other !== undefined && other !== man && man.Is_Weapon_Equipped()) this.hands.click([man], other, { ctrl: true })
    }
  }
}

/** Plays well until the enemy is awake, and gives up then: some enemies come only when they were attacked. */
export class Quitter extends Player {
  private readonly general: General
  private readonly loser: Loser
  private readonly until = this.dice.pick([800, 8000, 25000])

  constructor(hands: Hands, seed: number, mission: string) {
    super(hands, seed)
    this.general = new General(hands, seed, mission)
    this.loser = new Loser(hands, seed)
  }

  override think(): void {
    if (ra.Frame < this.until) this.general.think()
    else this.loser.think()
  }
}
