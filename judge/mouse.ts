// What a person can do with the mouse in the original: whom he can select, and what a click on the field (TacticalClass::Action) or on the radar map
// (RTacticalClass::Action) finds. The players in plays/ click with it, and possible.ts asks it about the orders of a file.

import * as ra from '../src/engine/all.ts'

const { CurrentObject, G, Map: map } = ra

export interface Click {
  readonly cell: number
  /** What lies under the pointer, or null for the ground. */
  readonly object: ra.ObjectClass | null
  /** On the radar map, which knows fewer actions but finds a cloaked ship. */
  readonly radar: boolean
}

/** The pixels of a cell in leptons from its corner: its middle, its corners, and then outward from the middle. */
const PIXELS = (() => {
  const row = Array.from({ length: 24 }, (_, i) => Math.floor((i * 256) / 24))
  const all = row.flatMap((y) => row.map((x) => ({ at: (y << 16) | x, far: Math.max(Math.abs(x - 128), Math.abs(y - 128)), corner: x % 245 === 0 && y % 245 === 0 })))
  return all.sort((a, b) => Number(b.far === 0) - Number(a.far === 0) || Number(b.corner) - Number(a.corner) || a.far - b.far).map(({ at }) => at)
})()

/** A cell and those around it. */
const BESIDE = [0, -1, 1, -128, 128, -129, -127, 127, 129]

/** What the pointer finds on the field, outside the shroud. */
function under(coord: number): ra.ObjectClass | null {
  const object = map.Close_Object(coord)
  if (object === null || !object.Is_Techno()) return object
  const techno = object as ra.TechnoClass
  return !techno.IsOwnedByPlayer && (techno.Cloak === ra.CLOAKED || techno.Techno_Type_Class().IsInvisible) ? null : object
}

/** Every different click that a cell offers. */
export function* clicks(cell: number): Generator<Click, undefined> {
  if (!map.In_Radar(cell)) return
  const { IsMapped } = map.Array[cell]!
  const corner = ra.Cell_Coord(cell) & 0xff00ff00
  const found = new Set<ra.ObjectClass | null>()
  const somebody = BESIDE.some((offset) => map.Array[cell + offset]?.Cell_Occupier())
  for (const at of IsMapped && somebody ? PIXELS : [0]) {
    const object = IsMapped ? under(corner | at) : null
    if (!found.has(object)) yield { cell, object, radar: false }
    found.add(object)
  }
  if (map.IsRadarActive) yield { cell, object: IsMapped ? map.Array[cell]!.Cell_Object(12, 12) : null, radar: true }
}

/** The cells in which the pointer may find an object: those where it stands, and those around them, since a little beside it is near enough. */
function around(o: ra.ObjectClass): Iterable<number> {
  if (o.What_Am_I() === ra.RTTI_BUILDING) {
    const own = o.Occupy_List().filter((offset) => offset !== ra.REFRESH_EOL).map((offset) => ra.Coord_Cell(o.Coord) + offset)
    return new Set([...own, ...own.flatMap((cell) => BESIDE.map((offset) => cell + offset))])
  }
  // MapClass::Close_Object looks for what stands in a cell. So nobody can click on a plane in the air, or on a man who hangs on his parachute
  const stands = (cell: number) => {
    for (let one = map.In_Radar(cell) ? map.Array[cell]!.Cell_Occupier() : null; one !== null; one = one.Next) if (one === o) return true
    return false
  }
  const near = BESIDE.map((offset) => ra.Coord_Cell(o.Center_Coord()) + offset)
  return near.some(stands) ? near : []
}

/** The clicks on an object. There is none while the pointer cannot find it. */
export function* clicksOn(o: ra.ObjectClass): Generator<Click, undefined> {
  if (o.IsActive && !o.IsInLimbo) for (const cell of around(o)) for (const click of clicks(cell)) if (click.object === o) yield click
}

/** Whether the pointer finds it on the field. */
export function inReach(o: ra.ObjectClass): boolean {
  for (const { radar } of clicksOn(o)) if (!radar) return true
  return false
}

/** Whether the player can get hold of it: by a click, in a frame that he draws (Select_These), with the key N (Next_Object), or with the number of its group. */
export function selectable(o: ra.ObjectClass): boolean {
  if (!o.IsActive || o.IsInLimbo || !o.Is_Techno() || !ra.Houses.Raw_Ptr((o as ra.TechnoClass).House).IsPlayerControl) return false
  const grounded = ra.DisplayClass.Layer[ra.LAYER_GROUND]!.Objects.includes(o)
  const framed = o.Is_Foot() && map.In_Radar(ra.Coord_Cell(o.Center_Coord())) && (grounded || o.What_Am_I() === ra.RTTI_AIRCRAFT)
  if (!framed && !(grounded && o.Is_Players_Army()) && !(o.Is_Foot() && (o as ra.FootClass).Group < 10) && !inReach(o)) return false
  ra.Unselect_All()
  o.Select()
  const picked = CurrentObject.length > 0
  ra.Unselect_All()
  return picked
}

const RADAR = [ra.ACTION_MOVE, ra.ACTION_NOMOVE, ra.ACTION_ATTACK, ra.ACTION_ENTER, ra.ACTION_CAPTURE, ra.ACTION_SABOTAGE]

/** Clicks with what is selected. The orders that come of it are in OutList. */
export function press({ cell, object, radar }: Click): void {
  const first = CurrentObject[0]!
  let action = object ? first.What_Action_Object(object) : first.What_Action_Cell(cell)
  if (radar && !RADAR.includes(action)) [action, object] = [ra.ACTION_NOMOVE, null]
  if (action === ra.ACTION_SELECT || action === ra.ACTION_TOGGLE_SELECT) return
  // These belong to the hand and not to the game, but an order for a formation sets them too, and then they stay
  const before = [G.FormMove, G.FormSpeed, G.FormMaxSpeed] as const
  map.Mouse_Left_Release(cell, 0, 0, object, action, radar)
  ;[G.FormMove, G.FormSpeed, G.FormMaxSpeed] = before
}
