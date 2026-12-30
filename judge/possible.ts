// Whether a person could have given an order at this moment in the original, with the mouse (see mouse.ts), the keys and the sidebar. port.ts asks it before each order of
// a play with -impossible FILE. How fast a hand is does not count: twenty clicks may fall into one tick.

import * as ra from '../src/engine/all.ts'
import type { Order } from './format.ts'
import { clicks, clicksOn, inReach, press, selectable, type Click } from './mouse.ts'

const { CurrentObject, G, Keyboard, Map: map, Options, OutList } = ra

const [CTRL, ALT, SHIFT, QUEUE] = [Options.KeyForceAttack1, Options.KeyForceMove1, Options.KeySelect1, Options.KeyQueueMove1]
const HELD = [[], [CTRL], [ALT], [CTRL, ALT], [QUEUE], [SHIFT], [QUEUE, CTRL], [QUEUE, ALT]]

const nameOf = (o: ra.ObjectClass): string => {
  const cell = ra.Coord_Cell(o.Center_Coord())
  return `${o.Class_Of().IniName} at ${ra.Cell_X(cell)},${ra.Cell_Y(cell)}`
}
const isPlayers = (o: ra.ObjectClass | null): o is ra.BuildingClass => o !== null && o.IsActive && o.Is_Techno() && ra.Houses.Raw_Ptr((o as ra.TechnoClass).House) === G.PlayerPtr

/** The cells of the map around a cell, itself first. */
function* outward(cell: number, far: number): Generator<number> {
  for (let r = 0; r <= far; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x += Math.abs(y) === r ? 1 : 2 * r) if (map.In_Radar(cell + 128 * y + x)) yield cell + 128 * y + x
}

function* all(cells: Iterable<number>): Generator<Click> {
  for (const cell of cells) yield* clicks(cell)
}

/**
 * Whom he is selected with: nobody, his whole group, which goes in formation, or some other man, who makes it no formation and a click on himself more than his own action.
 */
function* groups(whom: ra.ObjectClass): Generator<ra.ObjectClass[]> {
  yield [whom]
  const men = [...ra.Units.ActivePointers, ...ra.Infantry.ActivePointers, ...ra.Vessels.ActivePointers]
  const { Group } = whom as ra.FootClass
  if (Group < 10) yield men.filter((o) => o.Group === Group && selectable(o))
  const other = men.find((o) => o !== whom && o.Group !== Group && selectable(o)) ?? men.find((o) => o !== whom && selectable(o))
  if (other !== undefined) yield [whom, other]
}

/** Whether one of these clicks makes the order, with some of these keys held down. */
function clicked(whom: ra.ObjectClass, where: () => Iterable<Click>, wanted: (event: ra.EventClass) => boolean, held: readonly number[][] = HELD): boolean {
  for (const group of groups(whom)) for (const click of where()) for (const keys of held) {
    for (const object of group) object.Select()
    for (const key of keys) Keyboard.Held.add(key & 0xff)
    const from = OutList.Array.length
    press(click)
    Keyboard.Held.clear()
    ra.Unselect_All()
    if (OutList.Array.splice(from).some(wanted)) return true
  }
  return false
}

function megamission([who, mission, target, destination]: readonly number[], others: readonly number[]): string | null {
  const whom = ra.As_Object(who!)
  if (whom === null || !selectable(whom)) return `nobody can select ${whom?.IsActive ? nameOf(whom) : 'somebody who is gone'}`
  if (mission === ra.MISSION_GUARD_AREA && !target && !destination && whom.Can_Player_Move() && whom.Can_Player_Fire()) return null // the key G
  const wanted = ({ Type, Data: d }: ra.EventClass) => Type === ra.EventClass_MEGAMISSION && d.Whom === who && d.Mission === mission && d.Target >>> 0 === target! >>> 0 && d.Destination >>> 0 === destination! >>> 0
  const at = target || destination || who!
  if (at >>> 24 !== ra.RTTI_CELL) {
    const object = ra.As_Object(at)
    const found = object !== null && !clicksOn(object).next().done
    if (!found) return `the pointer does not find ${object?.IsActive ? nameOf(object) : 'something that is gone'}, for ${nameOf(whom)}`
    return clicked(whom, () => clicksOn(object), wanted) ? null : `no click of ${nameOf(whom)} on ${nameOf(object)} orders mission ${mission}`
  }
  const cell = ra.As_Cell(at)
  // Who is sent where he cannot go gets the nearest place (MapClass::Nearby_Location), which may be far from the click. He gets cell 0 when there is none within 64 cells of
  // the click, or none in the whole of his zone. Then the click was where the others were sent, or somewhere on the map
  const near = cell === 0 ? [...others, ...outward(ra.Coord_Cell(whom.Center_Coord()), 1)] : [...outward(cell, 6)]
  if (clicked(whom, () => all(near), wanted)) return null
  if (mission !== ra.MISSION_MOVE) return `no click of ${nameOf(whom)} orders mission ${mission} at ${ra.Cell_X(cell)},${ra.Cell_Y(cell)}`
  const far = cell === 0 ? map.Array.map(({ ID }) => ID).filter((one) => one % 8 === 0 && ra.Cell_Y(one) % 8 === 0) : [...outward(cell, 63)]
  if (clicked(whom, () => all(far), wanted, [[]])) return null
  return `no click of ${nameOf(whom)} sends him to ${ra.Cell_X(cell)},${ra.Cell_Y(cell)}`
}

/** SelectClass::Action: a click on an icon of the sidebar. */
function sidebar(type: string, [rtti, id]: readonly number[]): string | null {
  const icons = map.Column.flatMap((strip) => strip!.Buildables.slice(0, strip!.BuildableCount)).filter((icon) => icon.BuildableType === rtti)
  const icon = type === 'PRODUCE' ? icons.find((one) => one.BuildableID === id) : (icons.find((one) => one.Factory !== -1) ?? icons[0])
  if (!map.IsSidebarActive || icon === undefined) return 'the sidebar does not offer it'
  const own = G.PlayerPtr!.Fetch_Factory(rtti!)
  const factory = icon.Factory === -1 ? own : ra.Factories.Raw_Ptr(icon.Factory)
  const maker = factory?.Has_Completed() ? factory.Get_Object()?.Who_Can_Build_Me(false, false) : null
  switch (type) {
    case 'PRODUCE':
      if (factory !== null && (icon.Factory === -1 || factory.Is_Building() || factory.Has_Completed())) return 'the factory is busy'
      return G.PlayerPtr!.Is_Hack_Prevented(rtti!, id!) ? 'he may not build it' : null
    case 'SUSPEND': return factory?.Is_Building() ? null : 'nothing is being built'
    case 'ABANDON': return factory !== null && !factory.Is_Building() ? null : 'nothing is on hold or finished'
    default: return !factory?.Has_Completed() ? 'nothing is finished' : maker ? null : 'without a free door the click calls it off instead'
  }
}

function place([rtti, cell]: readonly number[]): string | null {
  if (rtti !== ra.RTTI_BUILDING) return cell === -1 ? sidebar('PLACE', [rtti!]) : 'only a building is put somewhere'
  const no = sidebar('PLACE', [ra.RTTI_BUILDINGTYPE])
  if (no !== null) return no
  // Where the marks are red the click is possible too. The game refuses it then
  const type = ra.BuildingTypes.Raw_Ptr((G.PlayerPtr!.Fetch_Factory(ra.RTTI_BUILDINGTYPE)!.Get_Object() as ra.BuildingClass).Class)
  const cells = type.Occupy_List(true)
  if (cells.some((offset) => offset !== ra.REFRESH_EOL && !map.In_Radar(cell! + offset))) return `${type.IniName} would stand outside the map`
  return map.Passes_Proximity_Check(type, G.PlayerPtr!.Class, cells, cell!) ? null : `${type.IniName} is too far from the base`
}

function special([weapon, cell]: readonly number[]): string | null {
  const { SuperWeapon, UnitToTeleport } = G.PlayerPtr!
  if (weapon === ra.SPC_CHRONO2) {
    const unit = ra.As_Object(UnitToTeleport) as ra.TechnoClass | null
    return unit !== null && map.In_Radar(cell!) && map.Array[cell!]!.IsMapped && unit.Can_Teleport_Here(cell!) ? null : 'nothing can be sent there'
  }
  if (sidebar('PRODUCE', [ra.RTTI_SPECIAL, weapon!]) === 'the sidebar does not offer it') return 'the sidebar does not offer the weapon'
  if (!SuperWeapon[weapon!]!.Is_Ready()) return 'the weapon is not ready'
  return (weapon === ra.SPC_SONAR_PULSE ? cell === 0 : map.In_Radar(cell!)) ? null : 'the target is outside the map'
}

function check(type: string, values: readonly number[], others: readonly number[]): string | null {
  const object = /^(MEGAMISSION_F|IDLE|SCATTER|SELECT|PRIMARY|SELL|REPAIR)$/.test(type) ? ra.As_Object(values[0]!) : null
  switch (type) {
    case 'MEGAMISSION': return megamission(values, others)
    // Where each man of a formation goes is not looked at
    case 'MEGAMISSION_F': return object !== null && selectable(object) && ((object as ra.FootClass).XFormOffset | 0) !== (0x80000000 | 0) ? null : 'he is in no formation'
    case 'SELECT': return object !== null && selectable(object) ? null : 'nobody can select it'
    // The keys S and X
    case 'IDLE': case 'SCATTER':
      if (object === null || !selectable(object)) return 'nobody can select it'
      return object.Can_Player_Move() || (type === 'IDLE' && object.Can_Player_Fire() && object.What_Am_I() !== ra.RTTI_BUILDING) ? null : `the key does nothing for ${nameOf(object)}`
    case 'PRIMARY': return object !== null && selectable(object) && clicked(object, () => clicksOn(object), ({ Type }) => Type === ra.EventClass_PRIMARY) ? null : 'no click makes it the first'
    // The keys T and Y do what the buttons do, and need only a building
    case 'SELL': case 'REPAIR':
      if (!isPlayers(object) || !G.PlayerPtr!.BScan) return 'it is not his'
      if (!(type === 'SELL' ? object.Can_Demolish() : object.Can_Repair())) return `${nameOf(object)} is not for that`
      return inReach(object) ? null : `the pointer does not find ${nameOf(object)}`
    case 'SELLCELL': {
      const { Overlay, Owner, IsMapped } = map.Array[values[0]!]!
      const wall = map.In_Radar(values[0]!) && Overlay !== ra.OVERLAY_NONE && ra.OverlayTypeClass.As_Reference(Overlay).IsWall && Owner === G.PlayerPtr!.Class
      return wall && (!IsMapped || [...clicks(values[0]!)].some(({ object, radar }) => object === null && !radar)) ? null : 'no wall of his'
    }
    case 'PRODUCE': case 'SUSPEND': case 'ABANDON': return sidebar(type, values)
    case 'PLACE': return place(values)
    case 'SPECIAL_PLACE': return special(values)
    // The mark on the ground where somebody was sent. It comes with the order
    case 'ANIMATION': return values[0] === ra.ANIM_MOVE_FLASH && values[1] === G.PlayerPtr!.Class && others.length > 0 ? null : 'no click makes this mark'
    case 'UNSELECT': case 'TEAM': case 'FORMATION': case 'GAMESPEED': return null // keys and menus
    case 'ALLY': case 'DESTRUCT': return ra.Session.Type !== ra.GAME_NORMAL ? null : 'a mission has no key and no menu for it'
    case 'WIN': return 'no player can order to win'
    default: return `${type} is not looked at`
  }
}

/** The cells to which the orders of a tick send somebody. */
export const sentTo = (orders: readonly Order[], tick: number): number[] =>
  orders.filter((order) => order.tick === tick && /^MEGAMISSION/.test(order.type) && order.values[3]! >>> 24 === ra.RTTI_CELL).map((order) => ra.As_Cell(order.values[3]!))

/** Why nobody could give this order now, or null. `others` are the cells to which orders of the same tick send somebody. */
export function impossible(type: string, values: readonly number[], others: readonly number[] = []): string | null {
  const [selected, voice] = [[...CurrentObject], G.AllowVoice]
  G.AllowVoice = false
  ra.Unselect_All()
  const why = check(type, values, others)
  for (const object of selected) object.Select()
  G.AllowVoice = voice
  return why
}
