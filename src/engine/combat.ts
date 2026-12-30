/*
**	Command & Conquer Red Alert(tm)
**	Copyright 2025 Electronic Arts Inc.
**
**	This program is free software: you can redistribute it and/or modify
**	it under the terms of the GNU General Public License as published by
**	the Free Software Foundation, either version 3 of the License, or
**	(at your option) any later version.
**
**	This program is distributed in the hope that it will be useful,
**	but WITHOUT ANY WARRANTY; without even the implied warranty of
**	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
**	GNU General Public License for more details.
**
**	You should have received a copy of the GNU General Public License
**	along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

// Translated to TypeScript and changed: COMBAT.CPP.

import {
  ANIM_ART_EXP1, ANIM_ATOM_BLAST, ANIM_FBALL1, ANIM_FLAK, ANIM_FRAG1, ANIM_NAPALM1, ANIM_NAPALM2, ANIM_NAPALM3, ANIM_NONE, ANIM_PIFF, ANIM_PIFFPIFF, ANIM_VEH_HIT1, ANIM_VEH_HIT2, ANIM_VEH_HIT3,
  ANIM_WATER_EXP1, ANIM_WATER_EXP2, ANIM_WATER_EXP3, ARMOR_NONE, CELL_LEPTON_W, Cell_Coord, Cell_X, Cell_Y, Coord_Cell, Distance, FACING_COUNT, FACING_NONE, ICON_LEPTON_W, Int_Times_Fixed, Inverse,
  LAND_NONE, LAND_WATER, MAP_CELL_H, MAP_CELL_TOTAL, MAP_CELL_W, Map, OVERLAY_NONE, ObjectClass, OverlayTypeClass, PIXEL_LEPTON_W, RTTI_BUILDING, Random_Pick, Rule, SMUDGE_SCORCH1, SMUDGE_SCORCH6,
  SmudgeClass, Smudges, Special, TEMPLATE_BRIDGE1, TEMPLATE_BRIDGE1H, TEMPLATE_BRIDGE2, TEMPLATE_BRIDGE2H, TEMPLATE_BRIDGE_1A, TEMPLATE_BRIDGE_1B, TEMPLATE_BRIDGE_2A, TEMPLATE_BRIDGE_2B,
  TEMPLATE_BRIDGE_3A, TEMPLATE_BRIDGE_3B, TechnoClass, WARHEAD_AP, WARHEAD_FIRE, WARHEAD_HE, WARHEAD_MECHANICAL, WARHEAD_NONE, WarheadTypeClass, XY_Cell, XY_Coord, fixed,
} from './all.ts'

/** The damage points to inflict on a target, from its armor and its distance in leptons to the impact. */
export function Modify_Damage(damage: number, warhead: number, armor: number, distance: number): number {
  if (!damage) return damage

  /*
  **	If there is no raw damage value to start with, then
  **	there can be no modified damage either.
  */
  if (Special.IsInert || !damage || warhead === WARHEAD_NONE) return 0

  /*
  **	Negative damage (i.e., heal) is always applied full strength, but only if the heal
  **	effect is close enough.
  */
  if (damage < 0) {
    if (distance < 0x008) {
      if (warhead !== WARHEAD_MECHANICAL && armor === ARMOR_NONE) return damage
      if (warhead === WARHEAD_MECHANICAL && armor !== ARMOR_NONE) return damage
    }
    return 0
  }

  const whead = WarheadTypeClass.As_Pointer(warhead)!

  damage = Int_Times_Fixed(damage, whead.Modifier[armor]!)

  /*
  **	Reduce damage according to the distance from the impact point.
  */
  if (damage) {
    if (!whead.SpreadFactor) {
      distance = Math.trunc(distance / Math.trunc(PIXEL_LEPTON_W / 4))
    } else {
      distance = Math.trunc(distance / (whead.SpreadFactor * (PIXEL_LEPTON_W / 2)))
    }
    distance = Math.max(0, Math.min(distance, 16))
    if (distance) {
      damage = Math.trunc(damage / distance)
    }

    /*
    **	Allow damage to drop to zero only if the distance would have
    **	reduced damage to less than 1/4 full damage. Otherwise, ensure
    **	that at least one damage point is done.
    */
    if (distance < 4) {
      damage = Math.max(damage, Rule.MinDamage)
    }
  }

  return Math.min(damage, Rule.MaxDamage)
}

/** The most objects that one explosion can damage. */
const MAX_OBJECTS = 32

const DESTRUCTIBLE_BRIDGES: readonly number[] = [
  TEMPLATE_BRIDGE1, TEMPLATE_BRIDGE2, TEMPLATE_BRIDGE1H, TEMPLATE_BRIDGE2H,
  TEMPLATE_BRIDGE_1A, TEMPLATE_BRIDGE_1B, TEMPLATE_BRIDGE_2A, TEMPLATE_BRIDGE_2B, TEMPLATE_BRIDGE_3A, TEMPLATE_BRIDGE_3B,
]

/** Damages what is in the cell of an explosion and in the eight around it. A negative strength heals. */
export function Explosion_Damage(coord: number, strength: number, source: TechnoClass | null, warhead: number): void {
  if (!strength || Special.IsInert || warhead === WARHEAD_NONE) return

  const whead = WarheadTypeClass.As_Pointer(warhead)!
  const range = ICON_LEPTON_W + (ICON_LEPTON_W >> 1)
  const cell = Coord_Cell(coord)
  if (cell >>> 0 >= MAP_CELL_TOTAL) return

  let cellptr = Map.Array[cell]!
  const impacto = cellptr.Cell_Occupier()

  /*
  **	Fill the list of unit IDs that will have damage
  **	assessed upon them. The units can be lifted from
  **	the cell data directly.
  */
  const objects: ObjectClass[] = []
  for (let i = FACING_NONE; i < FACING_COUNT; i++) {
    /*
    **	Fetch a pointer to the cell to examine. This is either
    **	an adjacent cell or the center cell. Damage never spills
    **	further than one cell away.
    */
    if (i !== FACING_NONE) {
      cellptr = Map.Array[cell]!.Adjacent_Cell(i)
    }

    /*
    **	Add all objects in this cell to the list of objects to possibly apply
    ** damage to. The list stops building when the object pointer list becomes
    ** full.  Do not include overlapping objects; selection state can affect
    ** the overlappers, and this causes multiplayer games to go out of sync.
    */
    let object = cellptr.Cell_Occupier()
    while (object !== null) {
      if (!object.IsToDamage && object !== source) {
        object.IsToDamage = true
        objects.push(object)
        if (objects.length >= MAX_OBJECTS) break
      }
      object = object.Next
    }
    if (objects.length >= MAX_OBJECTS) break
  }

  /*
  **	Sweep through the units to be damaged and damage them. When damaging
  **	buildings, consider a hit on any cell the building occupies as if it
  **	were a direct hit on the building's center.
  */
  for (const object of objects) {
    object.IsToDamage = false
    // A grenadier who blows up here can bring down the bridge under the one who shot at him. The original goes on with the dead one, and crashes.
    if (source !== null && !source.IsActive) source = null
    if (object.IsActive) {
      const distance = object.What_Am_I() === RTTI_BUILDING && impacto === object ? 0 : Distance(coord, object.Center_Coord())
      if (object.IsDown && !object.IsInLimbo && distance < range) {
        object.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: strength }, distance, warhead, source)
      }
    }
  }

  /*
  **	If there is a wall present at this location, it may be destroyed. Check to
  **	make sure that the warhead is of the kind that can destroy walls.
  */
  cellptr = Map.Array[cell]!
  if (cellptr.Overlay !== OVERLAY_NONE) {
    const optr = OverlayTypeClass.As_Reference(cellptr.Overlay)

    if (optr.IsTiberium && whead.IsTiberiumDestroyer) {
      cellptr.Reduce_Tiberium(Math.trunc(strength / 10))
    }
    if (optr.IsWall) {
      if (whead.IsWallDestroyer || (whead.IsWoodDestroyer && optr.IsWooden)) {
        Map.Array[cell]!.Reduce_Wall(strength)
      }
    }
  }

  /*
  **	If there is a bridge at this location, then it may be destroyed by the
  **	combat damage.
  */
  if (DESTRUCTIBLE_BRIDGES.includes(cellptr.TType)) {
    if ((warhead === WARHEAD_AP || warhead === WARHEAD_HE) && Random_Pick(1, Rule.BridgeStrength) < strength) {
      Map.Destroy_Bridge_At(cell)
    }
  }
}

const _aplist: readonly number[] = [
  ANIM_VEH_HIT3, // Small fragment throwing explosion -- burn/exp mix.
  ANIM_VEH_HIT2, // Small fragment throwing explosion -- pop & sparkles.
  ANIM_FRAG1, // Medium fragment throwing explosion -- short decay.
  ANIM_FBALL1, // Large fireball explosion (bulges rightward).
]

const _helist: readonly number[] = [
  ANIM_VEH_HIT1, // Small fireball explosion (bulges rightward).
  ANIM_VEH_HIT2, // Small fragment throwing explosion -- pop & sparkles.
  ANIM_ART_EXP1, // Large fragment throwing explosion -- many sparkles.
  ANIM_FBALL1, // Large fireball explosion (bulges rightward).
]

const _firelist: readonly number[] = [
  ANIM_NAPALM1, // Small napalm burn.
  ANIM_NAPALM2, // Medium napalm burn.
  ANIM_NAPALM3, // Large napalm burn.
]

const _waterlist: readonly number[] = [
  ANIM_WATER_EXP3,
  ANIM_WATER_EXP2,
  ANIM_WATER_EXP1,
]

/** The entry of a list that belongs to the damage: the last one from `most` on. */
const By_Damage = (list: readonly number[], damage: number, most: number): number =>
  list[Int_Times_Fixed(list.length - 1, fixed(Math.min(damage, most), most))]!

/** Which explosion to show, or ANIM_NONE. `land` is LAND_NONE for a target in the air. */
export function Combat_Anim(damage: number, warhead: number, land: number): number {
  /*
  **	For cases of no damage or invalid warhead, don't have any
  **	animation effect at all.
  */
  if (damage === 0 || warhead === WARHEAD_NONE) {
    return ANIM_NONE
  }

  const wptr = WarheadTypeClass.As_Pointer(warhead)!
  switch (wptr.ExplosionSet) {
    case 6:
      return ANIM_ATOM_BLAST

    case 2:
      if (damage > 15) {
        return ANIM_PIFFPIFF
      }
      return ANIM_PIFF

    case 4:
      if (land === LAND_NONE) return ANIM_FLAK
      if (land === LAND_WATER) return By_Damage(_waterlist, damage, 90)
      return By_Damage(_aplist, damage, 90)

    case 5:
      if (land === LAND_NONE) return ANIM_FLAK
      if (land === LAND_WATER) return By_Damage(_waterlist, damage, 130)
      return By_Damage(_helist, damage, 130)

    case 3:
      if (land === LAND_NONE) return ANIM_FLAK
      if (land === LAND_WATER) return By_Damage(_waterlist, damage, 150)
      return By_Damage(_firelist, damage, 150)

    case 1:
      return ANIM_PIFF

    default:
      break
  }
  return ANIM_NONE
}

/** Damages everything within `radius` leptons, less the farther it is from the center. */
export function Wide_Area_Damage(coord: number, radius: number, rawdamage: number, source: TechnoClass | null, warhead: number): void {
  const cell_radius = Math.trunc(((radius & 0xFFFF) + CELL_LEPTON_W - 1) / CELL_LEPTON_W)
  const cell = Coord_Cell(coord)

  for (let x = -cell_radius; x <= cell_radius; x++) {
    for (let y = -cell_radius; y <= cell_radius; y++) {
      const xpos = Cell_X(cell) + x
      const ypos = Cell_Y(cell) + y

      /*
      **	If the potential damage cell is outside of the map bounds,
      **	then don't process it. This unusual check method ensures that
      **	damage won't wrap from one side of the map to the other.
      **	It lets 128 through, which does wrap, as in the original.
      */
      if (xpos >>> 0 > MAP_CELL_W) {
        continue
      }
      if (ypos >>> 0 > MAP_CELL_H) {
        continue
      }
      const tcell = XY_Cell(xpos, ypos)
      if (!Map.In_Radar(tcell)) continue

      const dist_from_center = Distance(XY_Coord(x + cell_radius, y + cell_radius), XY_Coord(cell_radius, cell_radius))
      const damage = Int_Times_Fixed(rawdamage, Inverse(fixed(cell_radius, dist_from_center)))
      Explosion_Damage(Cell_Coord(tcell), damage, source, warhead)
      if (warhead === WARHEAD_FIRE && damage > 100) {
        if (Smudges.Avail() > 0) {
          SmudgeClass.New(Random_Pick(SMUDGE_SCORCH1, SMUDGE_SCORCH6), Cell_Coord(tcell))
        }
      }
    }
  }
}
