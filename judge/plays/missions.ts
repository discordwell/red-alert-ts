// What single missions ask of the general, beyond beating everybody.

import * as ra from '../../src/engine/all.ts'
import type { Foot, General } from './general.ts'
import type { Mine } from './hands.ts'
import { shore, zoneAt, zoneOf } from './landing.ts'
import { danger, steps, ways } from './paths.ts'
import { alive, apart, cellOf, HARMLESS, isBuilding, nameOf, typeOf } from './player.ts'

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

/** A man of this kind from the barracks, or a ship from the yard. */
function* train(g: General, type: number, name: RegExp, rtti: number = ra.RTTI_INFANTRYTYPE): Generator<void, Foot, void> {
  for (;;) {
    const man = g.men.find((o) => name.test(nameOf(o)) && !g.led.has(o)) as Foot | undefined
    if (man !== undefined) {
      g.led.add(man)
      return man
    }
    if (g.offers(rtti).includes(type) && g.house.Fetch_Factory(rtti) === null) g.hands.give('PRODUCE', rtti, type)
    yield
  }
}

/** The cell of water beside this place on the shore. */
const berth = (craft: Foot, land: number): number => shore(ways(craft), zoneAt(land), (cell) => 50 * apart(cell, land), [])

/** Sails straight there, whatever shoots at it. */
function* sail(g: General, craft: Foot, cell: number): Script {
  yield* g.walk([craft], cell, { near: 0, fear: 0, shoot: false })
}

/** Lands whom the craft carries at this place. */
function* disembark(g: General, craft: Foot, land: number): Script {
  yield* sail(g, craft, berth(craft, land))
  while (alive(craft) && craft.Cargo.How_Many() > 0) {
    if (ra.Frame % 30 === 0) g.hands.click([craft], craft)
    yield
  }
}

/** Sends a man straight from place to place. The general of SCG09 goes back to where he came from as soon as he has nothing to do. */
function* stroll(g: General, man: Foot, cells: readonly number[]): Script {
  for (const cell of cells) {
    while (alive(man) && apart(cellOf(man), cell) > (cell === cells.at(-1) ? 0 : 1)) {
      if (ra.Frame % 5 === 0 && man.NavCom !== ra.As_Target_Cell(cell)) g.hands.click([man], cell)
      yield
    }
  }
}

/** Takes some men over the water with a craft of their own. */
function* cross(g: General, men: readonly Foot[], land: number): Script {
  const craft = yield* train(g, ra.VESSEL_TRANSPORT, /^LST$/, ra.RTTI_VESSELTYPE)
  yield* g.walk([craft], berth(craft, cellOf(men[0]!)), { near: 0, shoot: false })
  yield* g.press(men, craft)
  yield* disembark(g, craft, land)
}

/**
 * The general whom the spy fetches stands in the middle of the enemy's base, but the Soviets are his friends. As with the spy, only dogs are after him:
 * those of a third house, and some of them take posts beside the ways out. So no army is needed. `way` leads from the landing to the command post, far
 * from all dogs but those that the shooters see from the landing.
 */
function* defector(g: General, way: readonly number[], shooters: (landing: number) => Generator<void, Foot[], void>): Script {
  Object.assign(g.plan, { shore: true, attack: false, order: [ra.STRUCT_POWER, ra.STRUCT_REFINERY, ra.STRUCT_TENT, ra.STRUCT_POWER, ra.STRUCT_SHIP_YARD, ra.STRUCT_RADAR] })
  const post = g.foes.find((foe) => nameOf(foe) === 'FCOM')!
  const landing = way[0]!
  const spy = yield* train(g, ra.INFANTRY_SPY, /^SPY$/)
  const home = cellOf(spy)
  yield* g.wait(g.dice.below(300))
  yield* cross(g, [spy], landing)
  while (g.foes.some((foe) => nameOf(foe) === 'DOG' && apart(cellOf(foe), cellOf(post)) < 9)) yield
  yield* stroll(g, spy, way)
  yield* g.press([spy], post)
  const general = yield* g.meet(/^GNRL$/)
  const men = yield* shooters(landing)
  const dog = () => (ra.Infantry.ActivePointers as unknown as Foot[]).find((o) => alive(o) && nameOf(o) === 'DOG' && apart(cellOf(o), landing) < 10)
  for (let it = dog(); it !== undefined && men.some(alive); it = dog()) {
    if (ra.Frame % 20 === 0) for (const man of men) if (alive(man)) g.hands.click([man], it, { ctrl: true })
    yield
  }
  const decoy = yield* train(g, ra.VESSEL_TRANSPORT, /^LST$/, ra.RTTI_VESSELTYPE) // the enemy shoots at whoever comes first
  const craft = yield* train(g, ra.VESSEL_TRANSPORT, /^LST$/, ra.RTTI_VESSELTYPE)
  const goal = berth(craft, landing)
  const steps = ways(general).cost[landing]!
  yield* together([
    sail(g, decoy, ways(decoy).to(goal).at(-10)!),
    sail(g, craft, goal),
    (function* () {
      // Nobody can wait there for long, and the craft is more than twice as fast as he is
      while (alive(craft) && ways(craft).cost[goal]! > 2.2 * steps) yield* g.wait(10)
      yield* stroll(g, general, [...way].reverse())
    })(),
  ])
  if (alive(craft)) g.hands.click([general], craft)
  yield* g.press([general], craft)
  yield* disembark(g, craft, home)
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

/**
 * Laboratories have to be taken, from east to west: whoever shoots one to pieces has lost. For each of them the tanks wait at home until there are enough, gather at
 * a place on the way, and clear the ground around it. Four engineers follow them. `besides` is what else has to go with the last one.
 */
function* laboratories(g: General, places: readonly number[], sizes: readonly number[], besides: RegExp): Script {
  const { plan, hands } = g
  const tanks = () => g.men.filter((o) => o.What_Am_I() === ra.RTTI_UNIT && o.Is_Weapon_Equipped()) as Foot[]
  const gather = (men: readonly Foot[], place: number, far: number) => {
    for (const man of men) if (hands.room > 10 && alive(man) && !ra.Target_Legal(man.NavCom) && !man.In_Radio_Contact() && apart(cellOf(man), place) > far) hands.click([man], place)
  }
  Object.assign(plan, { wave: 1, guns: 2, refineries: 3, harvesters: 5, infantry: 8 })
  const targets = g.foes.filter((foe) => nameOf(foe) === 'STEK').sort((a, b) => ra.Cell_X(cellOf(b)) - ra.Cell_X(cellOf(a)))
  for (const [i, target] of targets.entries()) {
    const [middle, place, last] = [cellOf(target), places[i]!, i === targets.length - 1]
    const guards = (foe: Mine) => foe.Is_Weapon_Equipped() && nameOf(foe) !== 'SAM' && foe.What_Am_I() !== ra.RTTI_VESSEL && foe.What_Am_I() !== ra.RTTI_AIRCRAFT && apart(cellOf(foe), middle) < 10
    plan.attack = false
    for (; tanks().length < sizes[i]!; yield) {
      const yard = g.buildings.find((b) => typeOf(b).Type === ra.STRUCT_CONST)
      if (yard !== undefined && ra.Frame % 30 === 0) gather(tanks(), cellOf(yard) + 5, 12)
    }
    const [army, engineers] = [tanks(), [] as Foot[]]
    for (const man of army) g.led.add(man)
    g.take(/^E[13]$/) // They stay: a laboratory in their way is one that they shoot at
    const school = (function* (): Script {
      while (engineers.length < 4) engineers.push(yield* train(g, ra.INFANTRY_RENOVATOR, /^E6$/))
    })()
    const follow = () => {
      plan.ships = false // An army without an enemy does not need any here
      school.next()
      if (ra.Frame % 30 === 0) gather(engineers, place, 4)
    }
    const there = () => army.filter(alive).every((man) => apart(cellOf(man), place) < 9)
    for (const late = ra.Frame + 3500; !there() && ra.Frame < late; yield) {
      follow()
      if (ra.Frame % 20 === 0) gather(army, place, 5)
    }
    for (const man of army) g.led.delete(man)
    // The way leads north, and what stands beside it belongs to it
    plan.goal = (foe) => (last && besides.test(nameOf(foe))) || guards(foe) || (foe.Is_Weapon_Equipped() && apart(cellOf(foe), place) < 24 && Math.abs(ra.Cell_X(cellOf(foe)) - ra.Cell_X(middle)) < 12)
    plan.attack = true
    for (; engineers.length < 4 || g.foes.some(guards); yield) follow()
    if (!last) {
      for (const man of tanks()) g.led.add(man)
      yield* g.wait(20)
      for (const man of tanks()) g.led.delete(man)
      plan.attack = false
    }
    yield* together(engineers.map((man) => enter(g, man, target)))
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

/**
 * The enemy sits behind the water, and his cruisers shell the base from far away. So the money goes into submarines first, and into tanks when they have
 * cleared the crossing. The enemy digs for no ore: who holds out that long has won.
 */
function* crossing(g: General): Script {
  const { dice, plan } = g
  const [few, submarines, many] = [dice.pick([5, 8, 12]), dice.pick([6, 9, 12]), dice.pick([26, 36])]
  Object.assign(plan, {
    ships: true, escort: dice.pick([5, 8]), craft: dice.pick([4, 5]), landed: dice.pick([6, 9]), wave: dice.pick([10, 14, 20]),
    refineries: 4, harvesters: dice.pick([6, 8]), infantry: dice.pick([4, 8]), guns: dice.pick([2, 4]),
  })
  for (;;) {
    plan.army = g.men.filter((o) => nameOf(o) === 'SS').length < submarines ? few : many
    yield
  }
}

/** Two lorries have to get through to the far corner. They wait at home until the way is free. */
function* lorries(g: General, x: number, y: number): Script {
  const cars = g.take(/^TRUK$/)
  // The enemy's ships reach far, but not to the way
  while (g.foes.some((foe) => foe.What_Am_I() !== ra.RTTI_VESSEL && !HARMLESS.test(nameOf(foe)))) yield
  for (const car of cars) yield* g.walk([car], at(x, y), { near: 0, shoot: false })
}

/** The first of these scripts, and the second for as long as that takes. */
function* meanwhile(script: Script, other: Script): Script {
  while (script.next().done !== true) {
    other.next()
    yield
  }
}

/** Brings a ship to a cell. Two ships that meet can wait for each other for good, so after a while it tries from somewhere else. */
function* steer(g: General, ship: Foot, cell: number): Script {
  while (alive(ship) && cellOf(ship) !== cell) {
    const late = ra.Frame + 900
    yield* g.walk([ship], cell, { near: 0, fear: 0.2, shoot: false, until: () => ra.Frame > late })
    if (ra.Frame <= late || !alive(ship)) continue
    g.hands.click([ship], cellOf(ship) + g.dice.below(7) - 3 + 128 * (g.dice.below(7) - 3))
    yield* g.wait(100)
  }
}

/**
 * Takes these over the water, five to a craft. A craft speaks with one of them at a time, and another one in the way keeps both waiting: so they come
 * one by one, the nearest first.
 */
function* convoy(g: General, craft: readonly Foot[], men: readonly Foot[], berths: readonly number[]): Script {
  for (const ship of craft) g.led.add(ship)
  const land = ways(men[0]!)
  const waiting = new Set(men)
  const quays: number[] = []
  yield* together(craft.map(function* (ship) {
    const quay = shore(ways(ship), zoneOf(men[0]!), (cell) => 2 * land.cost[cell]!, quays)
    quays.push(quay)
    yield* steer(g, ship, quay)
    const way = steps([quay])
    const late = ra.Frame + 3000
    while (alive(ship) && ship.Cargo.How_Many() < 5 && ra.Frame < late) {
      const [man] = [...waiting].filter(alive).sort((a, b) => way[cellOf(a)]! - way[cellOf(b)]!)
      if (man === undefined) break
      waiting.delete(man)
      const until = ra.Frame + 900
      g.hands.click([man], ship)
      yield* g.press([man], ship, () => ra.Frame > until)
      if (!alive(man)) continue
      g.hands.click([man], cellOf(man))
      waiting.add(man)
    }
  }))
  yield* together(craft.map(function* (ship, i) {
    if (alive(ship) && ship.Cargo.How_Many() > 0) yield* steer(g, ship, berths[i]!)
    while (alive(ship) && ship.Cargo.How_Many() > 0) {
      if (ra.Frame % 60 === 0) g.hands.click([ship], ship)
      yield
    }
  }))
}

/**
 * Three laboratories stand around a chronosphere. When one is taken the others have to follow within five minutes, and none may be shot to pieces. So when the
 * mainland is empty, submarines clear the sea and one large landing clears the island. Then an engineer waits at the door of each laboratory, a tank shoots
 * it nearly to pieces, and all three go in at once.
 */
function* chronosphere(g: General): Script {
  const goals = [at(95, 45), at(89, 52), at(95, 58)].map((cell) => g.foes.find((foe) => nameOf(foe) === 'ATEK' && apart(cellOf(foe), cell) < 2)!)
  const doors = [at(95, 43), at(86, 52), at(95, 62)]
  const berths = [at(89, 40), at(87, 41), at(91, 40)]
  const meeting = at(63, 43)
  const sea = (o: Mine) => o.What_Am_I() === ra.RTTI_VESSEL
  const far = (o: Mine) => !sea(o) && ra.Cell_X(cellOf(o)) > 78 && ra.Cell_Y(cellOf(o)) < 67
  const named = (names: RegExp) => g.men.filter((o) => names.test(nameOf(o))) as Foot[]
  const near = () => named(/^(E6|[34]TNK)$/).filter((o) => !far(o))
  // This base holds, whatever his seed
  Object.assign(g.plan, { wave: 14, guns: 4, infantry: 20, refineries: 3, harvesters: 5, heal: true, inland: 2, haste: 1 })
  // Who comes near the chronosphere, inside its walls, has lost
  g.plan.spare = (foe) => goals.includes(foe) || (Math.abs(ra.Cell_X(cellOf(foe)) - 96) < 4 && Math.abs(ra.Cell_Y(cellOf(foe)) - 52) < 4 && !/^HBOX$/.test(nameOf(foe)))
  while (g.foes.some((foe) => isBuilding(foe) && !far(foe) && !HARMLESS.test(nameOf(foe)) && nameOf(foe) !== 'SYRD')) yield
  Object.assign(g.plan, { ships: true, army: 6, artillery: 0, infantry: 0, escort: 4 })
  const gather = function* (): Script {
    for (;; yield) {
      for (const man of named(/./)) {
        if (far(man)) g.led.delete(man)
        else if (!sea(man) && nameOf(man) !== 'HARV') g.led.add(man)
      }
      if (ra.Frame % 60 !== 0) continue
      for (const man of near()) {
        if (apart(cellOf(man), meeting) > 4 && !man.IsDriving && man.NavCom >>> 24 !== ra.RTTI_VESSEL && g.hands.room > 10) g.hands.click([man], meeting)
      }
    }
  }
  const landing = function* (): Script {
    while (named(/^LST$/).length < 3) yield
    g.plan.army = 16
    while (named(/^E6$/).length < 5) {
      if (g.house.Fetch_Factory(ra.RTTI_INFANTRYTYPE) === null) g.hands.give('PRODUCE', ra.RTTI_INFANTRYTYPE, ra.INFANTRY_RENOVATOR)
      yield* g.wait(20)
    }
    while (named(/^[34]TNK$/).length < 12 || g.foes.some(sea)) yield
    Object.assign(g.plan, { wave: 1, landed: 1 })
    g.plan.goal = (foe) => far(foe) && foe.Is_Weapon_Equipped() && !g.plan.spare(foe)
    yield* convoy(g, named(/^LST$/).slice(0, 3), near().filter((o) => nameOf(o) !== 'E6').slice(0, 15), berths)
    yield* convoy(g, named(/^LST$/).slice(0, 1), named(/^E6$/), berths)
  }
  yield* meanwhile(landing(), gather())
  while (g.foes.some(g.plan.goal)) yield
  const busy = new Set<Mine>()
  const free = (names: RegExp, to: Mine) => named(names).filter((o) => far(o) && !busy.has(o)).sort((a, b) => a.Distance_Abstract(to) - b.Distance_Abstract(to))[0]
  const ready = new Set<Mine>()
  yield* together(goals.map(function* (goal, i) {
    while (!g.mine(goal)) {
      yield
      const man = free(/^E6$/, goal)
      if (man === undefined) continue
      busy.add(man)
      yield* g.walk([man], doors[i]!, { shoot: false })
      ready.add(goal)
      while (alive(man) && ready.size < goals.length) yield
      const tank = goal.Strength > 100 ? free(/TNK$/, goal) : undefined
      if (tank !== undefined) {
        busy.add(tank)
        g.led.add(tank)
        yield* g.press([tank], goal, () => goal.Strength <= 100)
        g.hands.click([tank], cellOf(tank))
      }
      yield* g.press([man], goal)
    }
  }))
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
  SCU11EA: crossing,
  SCU11EB: crossing,
  SCU13EA: spare,
  SCG05EA: (g) => prison(g),
  SCG05EB: (g) => prison(g, [at(24, 87), at(25, 91)]),
  SCG05EC: (g) => prison(g),
  // The command post has to be taken: whoever destroys it has lost. The army clears the yard around it, one tank shoots it to a quarter, an engineer walks in
  *SCG10EA(g) {
    const post = g.foes.find((foe) => nameOf(foe) === 'FCOM')!
    const middle = cellOf(post)
    const around = (foe: Mine, far: number) => foe !== post && !HARMLESS.test(nameOf(foe)) && apart(cellOf(foe), middle) < far
    const weak = () => post.Strength * 4 <= post.Class_Of().MaxStrength
    g.plan.attack = false
    g.plan.goal = (foe) => around(foe, 14)
    const start = g.dice.pick([9000, 12000, 16000])
    while (ra.Frame < start) yield
    Object.assign(g.plan, { attack: true, wave: 1 })
    while (ra.Frame % 15 !== 0 || g.foes.some((foe) => around(foe, 9) && foe.Is_Weapon_Equipped() && foe.What_Am_I() !== ra.RTTI_AIRCRAFT)) yield
    while (!weak()) {
      const [tank] = (g.men as Foot[]).filter((o) => nameOf(o) === '2TNK').sort((a, b) => a.Distance_Abstract(post) - b.Distance_Abstract(post))
      if (tank !== undefined) {
        g.led.add(tank)
        yield* g.press([tank], post, weak)
        if (alive(tank)) g.hands.click([tank], cellOf(tank) + 256)
      }
      yield
    }
    yield* capture(g, /^FCOM$/)
  },
  // The bomb falls when the command post in the north is hit, unless its silo has gone before. The iron curtain is the last thing that is asked for
  SCG12EA: (g) => laboratories(g, [at(106, 62), at(55, 53)], [18, 32], /^(MSLO|IRON)$/),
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
  SCG09EA: (g) => defector(g, [at(46, 51), at(42, 48), at(40, 45), at(38, 43), at(35, 40)], function* (landing) {
    const men: Foot[] = []
    while (men.length < 5) men.push(yield* train(g, ra.INFANTRY_E1, /^E1$/))
    yield* cross(g, men, landing)
    return men
  }),
  SCG09EB: (g) => defector(g, [at(61, 33), at(70, 34), at(80, 31), at(80, 29)], function* (landing) {
    const ships: Foot[] = []
    while (ships.length < 5) ships.push(yield* train(g, ra.VESSEL_DD, /^DD$/, ra.RTTI_VESSELTYPE))
    for (const ship of ships) g.led.delete(ship)
    const guns = new Set(g.foes.filter((foe) => nameOf(foe) === 'SS' || (nameOf(foe) === 'TSLA' && apart(cellOf(foe), landing) < 3)))
    g.plan.goal = (foe) => guns.has(foe)
    g.plan.attack = true
    for (; guns.size > 0 && ships.some(alive); yield) for (const gun of guns) if (!alive(gun)) guns.delete(gun)
    return g.take(/^DD$/)
  }),
  SCU12EA: chronosphere,
}
