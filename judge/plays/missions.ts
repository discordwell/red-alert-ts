// What single missions ask of the general, beyond beating everybody.

import * as ra from '../../src/engine/all.ts'
import type { Foot, General } from './general.ts'
import type { Mine } from './hands.ts'
import { shore, zoneAt, zoneOf } from './landing.ts'
import { danger, ways } from './paths.ts'
import { alive, apart, cellOf, HARMLESS, nameOf } from './player.ts'

/** It runs from one `yield` to the next in each tick. */
export type Script = Generator<void, void, void>

const at = (x: number, y: number): number => ra.XY_Cell(x, y)
const infantry = (o: ra.ObjectClass): boolean => o.What_Am_I() === ra.RTTI_INFANTRY

const { Map: map, Scen } = ra
const BRIDGES: readonly number[] = [ra.TEMPLATE_BRIDGE1, ra.TEMPLATE_BRIDGE2, ra.TEMPLATE_BRIDGE1H, ra.TEMPLATE_BRIDGE2H, ra.TEMPLATE_BRIDGE_1A, ra.TEMPLATE_BRIDGE_1B, ra.TEMPLATE_BRIDGE_2A, ra.TEMPLATE_BRIDGE_2B]

const bridge = (cell: number): boolean => BRIDGES.includes(map.Array[cell]!.TType)

/** Tanya shoots further than any soldier. So she stands still for who comes, and shoots one after the other, dogs first. True when that took this tick. */
function* duel(g: General, tanya: Foot, wait: number): Generator<void, boolean, void> {
  const men = g.foes.filter(infantry) as Foot[]
  const after = (foe: Foot) => foe.TarCom === tanya.As_Target()
  const near = men.filter((foe) => map.Array[cellOf(foe)]!.IsMapped && tanya.In_Range_Object_Int(foe, 0))
  const worth = (foe: Foot) => tanya.Distance_Abstract(foe) / 256 - ({ DOG: 6, E2: 1 }[nameOf(foe)] ?? 0) - (after(foe) ? 1.5 : 0) - (tanya.TarCom === foe.As_Target() ? 0.7 : 0)
  if (near.length > 0) {
    const foe = near.reduce((best, other) => (worth(other) < worth(best) ? other : best))
    if (tanya.TarCom !== foe.As_Target()) g.hands.click([tanya], foe)
  } else {
    const comes = (foe: Foot) => after(foe) || (ra.Target_Legal(foe.NavCom) && apart(ra.As_Cell(foe.NavCom), cellOf(tanya)) < 4)
    if (!men.some((foe) => tanya.Distance_Abstract(foe) < wait * 256 && comes(foe))) return false
    if (ra.Target_Legal(tanya.NavCom)) g.hands.give('IDLE', tanya.As_Target())
  }
  yield
  return true
}

/** Leads Tanya from place to place, around the towers. */
function* stalk(g: General, tanya: Foot, ...places: readonly number[]): Script {
  for (const place of places) {
    let step = -1
    for (let age = 0; alive(tanya) && (apart(cellOf(tanya), place) > 1 || tanya.IsDriving); age++) {
      if (yield* duel(g, tanya, 7.5)) {
        step = -1
        continue
      }
      if (step < 0 || apart(cellOf(tanya), step) <= 1 || age > 40 || !ra.Target_Legal(tanya.NavCom)) {
        age = 0
        const guns = danger(g.foes.filter((foe) => !infantry(foe) && nameOf(foe) !== 'V2RL'), tanya)
        const way = ways(tanya, guns, 3).to(place)
        // A click on a bridge would be an order to blow it up
        const next = way.find((cell, i) => (i >= 4 || i === way.length - 1) && !bridge(cell))
        if (next !== undefined && (next !== step || !ra.Target_Legal(tanya.NavCom))) g.hands.click([tanya], (step = next))
      }
      yield
    }
  }
}

/** Lays a charge under the bridge that has this cell. Tanya runs back to where she came from. */
function* blast(g: General, tanya: Foot, cell: number): Script {
  for (let i = 0; bridge(cell) && alive(tanya); i++) {
    if (yield* duel(g, tanya, 0)) {
      i = -1
      continue
    }
    if (i % 60 === 0) g.hands.click([tanya], cellOf(tanya) !== cell ? cell : [cell - 1, cell + 1, cell - 128, cell + 128].find(bridge)!)
    yield
  }
}

/** Shoots at a barrel until it bursts. */
function* burst(g: General, tanya: Foot, cell: number): Script {
  const barrel = g.foes.find((foe) => /^(BARL|BRL3)$/.test(nameOf(foe)) && cellOf(foe) === cell)
  while (barrel !== undefined && alive(barrel) && alive(tanya)) {
    if (yield* duel(g, tanya, 0)) continue
    if (tanya.TarCom !== barrel.As_Target()) g.hands.click([tanya], barrel, { ctrl: true })
    yield
  }
}

/** Sends somebody into a building: a spy to look around, an engineer to take it. */
function* enter(g: General, who: Foot, building: ra.ObjectClass): Script {
  yield* g.walk([who], cellOf(building), { near: 2, fear: g.dice.pick([0.5, 3, 10]), shoot: false })
  yield* g.press([who], building)
}

/** Takes one man over the water with a landing craft of his own. */
function* ferry(g: General, who: Foot, to: number): Script {
  const near = () => g.men.filter((o) => nameOf(o) === 'LST' && o.Cargo.How_Many() === 0).sort((a, b) => who.Distance_Abstract(a) - who.Distance_Abstract(b))[0] as Foot | undefined
  while (near() === undefined) yield
  const craft = near()!
  g.led.add(craft)
  yield* g.walk([craft], shore(ways(craft), zoneOf(who), (land) => ways(who).cost[land]!, []), { near: 0, shoot: false })
  yield* g.press([who], craft)
  while (alive(craft) && who.IsActive && who.IsInLimbo) {
    const dangers = danger(g.foes, craft)
    const others = g.men.filter((o) => o !== craft && o.What_Am_I() === ra.RTTI_VESSEL).map(cellOf)
    const berth = shore(ways(craft, dangers, 1), zoneAt(to), (land) => 3 * apart(land, to) + 5 * dangers[land]!, others)
    yield* g.walk([craft], berth, { near: 0, fear: 2, shoot: false })
    for (let i = 0; i < 300 && who.IsInLimbo; i++) {
      if (i % 60 === 0) g.hands.click([craft], craft)
      yield
    }
  }
  g.led.delete(craft)
}

/** A man of this kind from the barracks. */
function* train(g: General, type: number, name: RegExp): Generator<void, Foot, void> {
  for (;;) {
    const man = g.men.find((o) => name.test(nameOf(o)) && !g.led.has(o)) as Foot | undefined
    if (man !== undefined) {
      g.led.add(man)
      return man
    }
    if (g.offers(ra.RTTI_INFANTRYTYPE).includes(type) && g.house.Fetch_Factory(ra.RTTI_INFANTRYTYPE) === null) g.hands.give('PRODUCE', ra.RTTI_INFANTRYTYPE, type)
    yield
  }
}

/** The army lands and clears the ground around the command post, a spy fetches the general out of it, and he is taken over the water to the base. */
function* defector(g: General): Script {
  g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe)) && nameOf(foe) !== 'FCOM'
  g.plan.ships = true
  g.plan.escort = 1
  const post = g.foes.find((foe) => nameOf(foe) === 'FCOM')!
  const home = cellOf(yield* g.sight(/^E1$/))
  const guarded = () => g.foes.some((foe) => foe !== post && foe.Is_Weapon_Equipped() && foe.What_Am_I() !== ra.RTTI_VESSEL && apart(cellOf(foe), cellOf(post)) < 14)
  const patient = g.dice.chance(40)
  while (ra.Frame < 5000 || (patient && guarded())) yield
  const spy = yield* train(g, ra.INFANTRY_SPY, /^SPY$/)
  yield* ferry(g, spy, cellOf(post) + 256)
  yield* enter(g, spy, post)
  const general = yield* g.meet(/^GNRL$/)
  yield* ferry(g, general, home)
}

/** The enemy sits on the other shore, and a spy has to see one of his laboratories before the last of them falls. */
function* espionage(g: General): Script {
  Object.assign(g.plan, { shore: true, ships: true, guns: 2, escort: 3 })
  const SEEN = 24
  g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe)) && (Scen.GlobalFlags[SEEN]! || nameOf(foe) !== 'STEK')
  const free = () => g.foes.find((foe) => nameOf(foe) === 'STEK' && !g.foes.some((o) => o.Is_Weapon_Equipped() && o.What_Am_I() !== ra.RTTI_VESSEL && apart(cellOf(o), cellOf(foe)) < 12))
  while (!Scen.GlobalFlags[SEEN]) {
    const laboratory = free()
    if (laboratory !== undefined) {
      const spy = yield* train(g, ra.INFANTRY_SPY, /^SPY$/)
      yield* ferry(g, spy, cellOf(laboratory) + 256)
      if (alive(spy)) yield* enter(g, spy, laboratory)
    }
    yield* g.wait(30)
  }
  g.plan.landed = 1 // now the last ones, with whoever is there
}

/** Several scripts side by side, until each of them has ended. */
function* together(scripts: readonly Script[]): Script {
  while (scripts.filter((script) => script.next().done !== true).length > 0) yield
}

/** Engineers have to step on some cells, each on those that are nearest to him, behind soldiers who clear the way for a while. */
function* switches(g: General, cells: readonly number[]): Script {
  g.plan.wave = 1
  g.plan.goal = infantry
  const engineers = g.take(/^E6$/)
  yield* g.wait(g.dice.pick([0, 1000, 3000, 6000, 10000, 15000]))
  const left = new Set(cells)
  const fear = g.dice.pick([0.3, 1, 3, 10])
  yield* together(engineers.map(function* (man) {
    while (alive(man) && left.size > 0) {
      const cell = g.closest(man, [...left], fear)
      if (cell < 0) return
      left.delete(cell)
      if (!(yield* g.walk([man], cell, { near: 0, fear, shoot: false }))) left.add(cell)
    }
  }))
}

/** Takes a building with engineers. Each one hurts it, and the one who finds it nearly ruined has it. */
function* capture(g: General, names: RegExp): Script {
  for (;;) {
    const target = g.foes.find((foe) => names.test(nameOf(foe)))
    if (target === undefined) return
    const engineers = g.take(/^E6$/)
    for (const man of engineers) {
      if (g.closest(man, [cellOf(target)], 3) < 0 && g.foes.some((foe) => foe.Is_Weapon_Equipped() && apart(cellOf(foe), cellOf(target)) < 9)) continue
      if (!g.mine(target as ra.BuildingClass)) yield* enter(g, man, target)
    }
    if (g.offers(ra.RTTI_INFANTRYTYPE).includes(ra.INFANTRY_RENOVATOR) && g.house.Fetch_Factory(ra.RTTI_INFANTRYTYPE) === null && g.house.Available_Money() > 500) {
      g.hands.give('PRODUCE', ra.RTTI_INFANTRYTYPE, ra.INFANTRY_RENOVATOR)
    }
    yield* g.wait(20)
  }
}

/** The nearest building of this type that is not his. */
const nearest = (g: General, who: Foot, names: RegExp): Mine | undefined =>
  g.foes.filter((foe) => names.test(nameOf(foe))).sort((a, b) => who.Distance_Abstract(a) - who.Distance_Abstract(b))[0]

/** Tanya blows up everything of this type, the nearest first. */
function* demolish(g: General, tanya: Foot, names: RegExp): Script {
  for (;;) {
    const cells = g.foes.filter((foe) => names.test(nameOf(foe)))
    const target = cells.sort((a, b) => tanya.Distance_Abstract(a) - tanya.Distance_Abstract(b))[0]
    if (target === undefined || !alive(tanya)) return
    yield* g.walk([tanya], cellOf(target), { near: 2, fear: 2 })
    yield* g.press([tanya], target)
  }
}

function* board(g: General, who: Foot, craft: RegExp): Script {
  const ship = yield* g.sight(craft)
  while (ship.What_Am_I() === ra.RTTI_AIRCRAFT && ship.Height > 0) yield
  yield* g.walk([who], cellOf(ship), { near: 2, fear: 2 })
  yield* g.press([who], ship)
}

/** The spy opens the way to Tanya's prison, she shoots the way free for the helicopter, and then the army comes and takes the enemy's yard. */
function* prison(g: General, visits: readonly number[] = []): Script {
  g.plan.attack = false
  const spy = yield* g.meet(/^SPY$/)
  yield* g.wait(g.dice.below(1500)) // the dogs go round
  yield* enter(g, spy, nearest(g, spy, /^WEAP$/)!)
  const tanya = yield* g.meet(/^E7$/)
  yield* demolish(g, tanya, /^SAM$/)
  yield* board(g, tanya, /^TRAN$/)
  // Where the first men have to show themselves before the others land
  for (const cell of visits) {
    const men = g.take(/^E[13]$/)
    if (men.length === 0) men.push(yield* g.meet(/^E[13]$/))
    yield* g.walk(men, cell, { until: () => g.men.some((o) => nameOf(o) === '2TNK') })
  }
  const engineer = yield* g.meet(/^E6$/)
  const engineers = [engineer, ...g.take(/^E6$/)]
  const yard = nearest(g, engineer, /^FACT$/)!
  // Shot to a quarter it can be taken
  g.plan.goal = (foe) => foe === yard ? yard.Strength * 4 > yard.Class_Of().MaxStrength : !HARMLESS.test(nameOf(foe)) && apart(cellOf(foe), cellOf(yard)) < 12
  g.plan.attack = true
  g.plan.wave = 1
  while (yard.Strength * 4 > yard.Class_Of().MaxStrength) yield
  for (const man of engineers) if (alive(yard) && !g.mine(yard)) yield* enter(g, man, yard)
  g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe))
  g.plan.wave = 14
}

/** The chronosphere has to be taken unhurt, so nobody may shoot at it: the enemy dies around it. */
function* spare(g: General): Script {
  g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe)) && nameOf(foe) !== 'PDOX'
}

/** Two lorries have to get through to the far corner. They wait at home until the way is free. */
function* lorries(g: General, x: number, y: number): Script {
  const cars = g.take(/^TRUK$/)
  // The enemy's ships reach far, but not to the way
  while (g.foes.some((foe) => foe.What_Am_I() !== ra.RTTI_VESSEL && !HARMLESS.test(nameOf(foe)))) yield
  for (const car of cars) yield* g.walk([car], at(x, y), { near: 0, shoot: false })
}

export const SCRIPTS: Record<string, (general: General) => Script> = {
  // Tanya shoots the two guards of the laboratory, and the scientist goes to the helicopter
  *SCG01EA(g) {
    g.plan.wave = 1
    g.plan.goal = (foe) => infantry(foe) && ra.Cell_Y(cellOf(foe)) < 62
    const tanya = yield* g.meet(/^E7$/)
    yield* g.wait(900)
    yield* g.walk([tanya], at(62, 63), { until: () => g.men.some((o) => nameOf(o) === 'EINSTEIN') })
    const einstein = yield* g.meet(/^EINSTEIN$/)
    const helicopter = yield* g.sight(/^TRAN$/)
    while (helicopter.Height > 0) yield
    yield* g.walk([einstein], cellOf(helicopter), { near: 2, shoot: false })
    yield* g.press([einstein], helicopter)
  },
  // Four bridges. A barrel beside the rocket launcher kills it, and a row of barrels blows up the bridge in the far corner
  *SCG03EA(g) {
    g.plan.attack = false
    const tanya = yield* g.meet(/^E7$/)
    yield* stalk(g, tanya, at(60, 76), at(75, 62))
    yield* burst(g, tanya, at(77, 66))
    yield* stalk(g, tanya, at(80, 62), at(82, 58))
    yield* blast(g, tanya, at(82, 61))
    yield* stalk(g, tanya, at(98, 57))
    yield* burst(g, tanya, at(99, 51))
    yield* blast(g, tanya, at(98, 55))
    yield* stalk(g, tanya, at(98, 60))
    yield* blast(g, tanya, at(97, 64))
  },
  // Here too a row of barrels reaches the last bridge, from the near shore
  *SCG03EB(g) {
    g.plan.attack = false
    const tanya = yield* g.meet(/^E7$/)
    yield* stalk(g, tanya, at(73, 85))
    yield* blast(g, tanya, at(73, 88))
    yield* stalk(g, tanya, at(84, 58))
    yield* blast(g, tanya, at(85, 59))
    yield* stalk(g, tanya, at(57, 48))
    yield* burst(g, tanya, at(58, 43))
    yield* blast(g, tanya, at(57, 46))
  },
  // Little ore: what there is goes into one great crowd of men
  *SCU02EA(g) {
    Object.assign(g.plan, { guns: 0, refineries: 1, barracks: 2, wave: 13 })
  },
  SCG06EA: espionage,
  SCG06EB: espionage,
  // It is the village itself that has to go
  *SCU01EA(g) {
    g.plan.wave = 1
    g.plan.goal = (foe) => !/^(BARL|BRL3)$/.test(nameOf(foe))
  },
  // The spy waits in front of a hut until somebody comes through the gate, and then he is gone. Dogs run twice as fast when they have somebody to bite:
  // two go for the spy, and the others clear the gate of its guards first
  *SCU03EA(g) {
    g.plan.attack = false
    yield* g.meet(/^DOG$/)
    const dogs = g.take(/^DOG$/)
    const spy = g.foes.find((foe) => nameOf(foe) === 'SPY')!
    const guards = g.foes.filter((foe) => nameOf(foe) === 'E3' && ra.Cell_X(cellOf(foe)) < 82 && apart(cellOf(foe), at(76, 41)) < 9)
    yield* g.wait(g.dice.below(20))
    while (alive(spy)) {
      for (const [i, dog] of dogs.entries()) {
        const near = guards.filter((guard) => alive(guard) && (ra.Frame < 480 || apart(cellOf(guard), cellOf(dog)) < 7))
        const target = (i < 2 ? undefined : near[i % near.length]) ?? spy
        if (alive(dog) && dog.TarCom !== target.As_Target() && map.Array[cellOf(target)]!.IsMapped && g.dice.chance(30)) g.hands.click([dog], target)
      }
      yield
    }
  },
  SCU06EA: (g) => lorries(g, 84, 9),
  SCU06EB: (g) => lorries(g, 86, 11),
  SCU13EA: spare,
  SCU13EB: spare,
  SCG05EA: (g) => prison(g),
  SCG05EB: (g) => prison(g, [at(24, 87), at(25, 91)]),
  SCG05EC: (g) => prison(g),
  // The mission ends with the command post, whatever else stands
  *SCG10EA(g) {
    g.plan.goal = (foe) => nameOf(foe) === 'FCOM'
  },
  // Both laboratories and the iron curtain, no more
  *SCG12EA(g) {
    g.plan.goal = (foe) => /^(STEK|IRON)$/.test(nameOf(foe))
    g.plan.haste = 5
  },
  // Engineers take the radar, which must not fall to pieces, and every pen for submarines has to go
  *SCG07EA(g) {
    const radar = g.foes.find((foe) => nameOf(foe) === 'DOME')!
    g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe)) && foe !== radar
    const guarded = () => g.foes.some((foe) => foe !== radar && foe.Is_Weapon_Equipped() && foe.What_Am_I() !== ra.RTTI_VESSEL && apart(cellOf(foe), cellOf(radar)) < 9)
    while (ra.Frame < 3000 || guarded()) yield
    yield* capture(g, /^DOME$/)
    g.plan.ships = true
  },
  // The radar must fall into his hands and not to pieces
  *SCU05EA(g) {
    const radar = g.foes.find((foe) => nameOf(foe) === 'DOME')!
    g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe)) && foe !== radar && ra.Cell_X(cellOf(foe)) < 80
    const around = () => g.foes.some((foe) => foe !== radar && foe.What_Am_I() !== ra.RTTI_VESSEL && !HARMLESS.test(nameOf(foe)) && apart(cellOf(foe), cellOf(radar)) < 14)
    while (around() || ra.Frame < 3000) yield
    yield* capture(g, /^DOME$/)
    g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe))
  },
  // The lorry with the papers must not get away
  *SCU09EA(g) {
    g.plan.wave = 1
    g.plan.goal = (foe) => nameOf(foe) === 'TRUK'
  },
  SCG09EA: defector,
  SCG09EB: defector,
  SCG13EA: (g) => switches(g, [at(45, 35), at(23, 78), at(45, 68), at(39, 78), at(60, 68), at(70, 58), at(88, 54), at(95, 75)]),
  // Three laboratories around a chronosphere that nobody may touch, all within five minutes: so the base falls first, and three engineers go at once
  *SCU12EA(g) {
    const laboratories = g.foes.filter((foe) => nameOf(foe) === 'ATEK' && ra.Cell_X(cellOf(foe)) > 86 && ra.Cell_Y(cellOf(foe)) < 62)
    const spared = (foe: Mine) => laboratories.includes(foe) || nameOf(foe) === 'PDOX'
    g.plan.goal = (foe) => !HARMLESS.test(nameOf(foe)) && !spared(foe)
    const guarded = () => g.foes.some((foe) => foe.Is_Weapon_Equipped() && foe.What_Am_I() !== ra.RTTI_VESSEL && laboratories.some((o) => apart(cellOf(foe), cellOf(o)) < 9))
    while (ra.Frame < 10000 || guarded()) yield
    const engineers: Foot[] = []
    while (engineers.length < laboratories.length) engineers.push(yield* train(g, ra.INFANTRY_RENOVATOR, /^E6$/))
    yield* together(engineers.map((man, i) => enter(g, man, laboratories[i]!)))
  },
}
