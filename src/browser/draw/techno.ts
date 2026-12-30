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

// Translated to TypeScript and changed, December 2026: what RA/techno.cpp draws.

import {
  BLACK, INFANTRY_SPY, LTGREEN, PCOLOR_GOLD, PIP_COMMANDO, PIP_DECOY, PIP_EMPTY, PIP_ENGINEER, PIP_FULL, PIP_LETTERF, PIP_MEDIC, PIP_NUMBERS, PIP_PRI,
  PIP_PRIMARY, RED, RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_INFANTRY, RTTI_UNIT, RTTI_VESSEL, SDLG_NONE, STRUCT_ADVANCED_POWER, STRUCT_BARRACKS, STRUCT_KENNEL,
  STRUCT_POWER, UNIT_CHRONOTANK, UNIT_HARVESTER, VESSEL_CARRIER, VISUAL_DARKEN, VISUAL_HIDDEN, VISUAL_INDISTINCT, VISUAL_NORMAL, VISUAL_RIPPLE,
  VISUAL_SHADOWY, WHITE, WINDOW_TACTICAL, YELLOW,
  AircraftTypes, As_Coord, BuildingTypes, Buildings, Desired_Facing8, Dir_Facing, Distance_XY, G, HouseTypes, Houses, InfantryTypes, Int_Times_Fixed,
  Lepton_To_Pixel, LightningShapes, Map, ObjectTypeClass, Rule, Sim_Random_Pick, TechnoClass, UnitTypes, VesselTypes, fixed,
  type AircraftClass, type BuildingClass, type FootClass, type InfantryClass, type ObjectClass, type UnitClass, type VesselClass,
} from '../../engine/all.ts'
import { Get_Build_Frame_Count } from '../../formats/keyframe.ts'
import {
  CC_Draw_Shape, ColorRemaps, FadingRed, FadingShade, GraphicViewPortClass, LogicPage, SHAPE_CENTER, SHAPE_FADING, SHAPE_GHOST, SHAPE_PREDATOR,
  SHAPE_WIN_REL, SeenBuff, Set_Logic_Page, UnitShadow, UnitShadowAir, WindowList,
} from './shared.ts'

const CENTER = SHAPE_CENTER | SHAPE_WIN_REL

/** The bit of the player's house in SpiedBy. */
const Players_Bit = () => 1 << HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House

/** The health bar and the frame around what is selected. The object itself is drawn by then. */
TechnoClass.prototype.Draw_It = function (this: TechnoClass, x, y, window) {
  /*
  **	Tells the door logic that it has been drawn.
  */
  this.Door.Clear_Redraw_Flag()

  if (!this.IsSelected) return

  const [wx, wy, ww, wh] = WindowList[window]!
  const draw_window = new GraphicViewPortClass(LogicPage.Get_Graphic_Buffer(), wx + LogicPage.Get_XPos(), wy + LogicPage.Get_YPos(), ww, wh)

  /*
  **	The infantry select box should be a bit higher than normal.
  */
  if (this.What_Am_I() === RTTI_INFANTRY) {
    y -= 6
  }

  if (this.What_Am_I() === RTTI_BUILDING && BuildingTypes.Raw_Ptr((this as unknown as BuildingClass).Class).Type === STRUCT_BARRACKS) {
    y -= 5
  }

  /*
  **	Fetch the dimensions of the object. These dimensions will be used to draw
  **	the selection box and the health bar.
  */
  const dimension = [{ Value: 0 }, { Value: 0 }] as const
  this.Class_Of().Dimensions(...dimension)
  const [width, height] = [dimension[0].Value, dimension[1].Value]

  const isally = Houses.Raw_Ptr(this.House).Is_Ally_House(G.PlayerPtr)
  const lx = width >> 1
  const ly = height >> 1

  if (this.Strength && (isally || Rule.IsHealthBar)) {
    const ratio = this.Health_Ratio()
    const xx = x - lx
    const yy = y - ly

    /*
    **	Draw the outline of the bargraph.
    */
    draw_window.Remap(xx + 1, yy + 1, width - 1, 3 - 1, FadingShade)
    draw_window.Draw_Rect(xx, yy, xx + width - 1, yy + 3, BLACK)

    /*
    **	Determine the width of the interior strength
    **	graph.
    */
    const pwidth = Math.max(1, Math.min(Int_Times_Fixed(width - 2, ratio), width - 2))

    let color = LTGREEN
    if (ratio <= Rule.ConditionYellow) {
      color = YELLOW
    }
    if (ratio <= Rule.ConditionRed) {
      color = RED
    }
    draw_window.Fill_Rect(xx + 1, yy + 1, xx + pwidth, yy + (3 - 1), color)
  }

  /*
  **	Draw the selected object graphic.
  */
  const dx = Math.trunc(width / 5)
  const dy = Math.trunc(height / 5)
  const top = (isally || Rule.IsHealthBar ? 4 : 0) + y - ly

  // Upper left corner.
  draw_window.Draw_Line(x - lx, top, x - lx + dx, top, WHITE)
  draw_window.Draw_Line(x - lx, top, x - lx, top + dy, WHITE)

  // Upper right corner.
  draw_window.Draw_Line(x + lx, top, x + lx - dx, top, WHITE)
  draw_window.Draw_Line(x + lx, top, x + lx, top + dy, WHITE)

  // Lower right corner.
  draw_window.Draw_Line(x + lx, y + ly, x + lx - dx, y + ly, WHITE)
  draw_window.Draw_Line(x + lx, y + ly, x + lx, y + ly - dy, WHITE)

  // Lower left corner.
  draw_window.Draw_Line(x - lx, y + ly, x - lx + dx, y + ly, WHITE)
  draw_window.Draw_Line(x - lx, y + ly, x - lx, y + ly - dy, WHITE)

  if (isally || this.SpiedBy & Players_Bit()) {
    this.Draw_Pips(x - lx + 5, y + ly - 3, window)
  }
}

/** By facing: the frame of the bolt, and by the facing of the piece before how far the next one lies. */
const _shape = [2, 3, 1, 0, 2, 3, 1, 0]
const _xadd = [
  [0, 8, 8, 8, 0, 0, 0, 0],
  [0, 8, 8, 8, 0, 0, 0, 0],
  [0, 8, 8, 8, 0, 0, 0, 0],
  [0, 8, 8, 8, 0, 0, 0, 0],
  [0, 8, 8, 8, 0, 0, 0, 0],
  [-8, 0, 0, 0, -8, -8, -8, -8],
  [-8, 0, 0, 0, -8, -8, -8, -8],
  [-8, 0, 0, 0, -8, -8, -8, -8],
]
const _yadd = [
  [-8, -8, -8, 0, 0, 0, -8, -8],
  [-8, -8, -8, 0, 0, 0, -8, -8],
  [0, 0, 0, 8, 8, 8, 0, 0],
  [0, 0, 0, 8, 8, 8, 0, 0],
  [0, 0, 0, 8, 8, 8, 0, 0],
  [0, 0, 0, 8, 8, 8, 0, 0],
  [0, 0, 0, 8, 8, 8, 0, 0],
  [-8, -8, -8, 0, 0, 0, -8, -8],
]

/**
 * A bolt of lightning, drawn in the middle of a tick straight onto the page that is seen. The original then waits a sixtieth of a second, so that it can
 * be seen before the field is drawn over it. Returns whether the field has to be drawn again.
 */
TechnoClass.prototype.Electric_Zap = function (this: TechnoClass, target, which, source_coord = 0, remap = null) {
  const source = { Value: source_coord !== 0 ? source_coord : this.Fire_Coord(which) }
  const dest = { Value: As_Coord(target) }
  if (this.What_Am_I() === RTTI_BUILDING) {
    ;(this as unknown as BuildingClass).IsCharging = false
  }

  if (!Map.Push_Onto_TacMap(source, dest) || G.SpecialDialog !== SDLG_NONE) return false

  const from = [{ Value: 0 }, { Value: 0 }] as const
  const to = [{ Value: 0 }, { Value: 0 }] as const
  Map.Coord_To_Pixel(source.Value, ...from)
  Map.Coord_To_Pixel(dest.Value, ...to)
  const x1 = to[0].Value + Map.TacPixelX
  const y1 = to[1].Value + Map.TacPixelY
  Set_Logic_Page(SeenBuff)

  for (let shots = 0; shots < 3; shots++) {
    let x = from[0].Value + Map.TacPixelX
    let y = from[1].Value + Map.TacPixelY
    let lastfacing = 0
    while (Distance_XY(x, y, x1, y1) > 8) {
      /*
      **	Determine true (0..7) facing from current position to
      **	destination (actually the source coordinate of the zap).
      */
      let facing = Dir_Facing(Desired_Facing8(x, y, x1, y1))

      /*
      ** If there's quite a bit of distance to go,
      ** we may vary the desired facing to give the
      ** bolt some randomness.
      */
      if (Distance_XY(x, y, x1, y1) > 40) {
        switch (Sim_Random_Pick(1, 3 + (shots === 0 ? 3 : 0))) {
          case 1:
            facing++
            break

          case 2:
            facing--
            break

          default:
            break
        }
        facing &= 7
      }

      /*
      ** Now that we have the direction of the bolt,
      ** draw it and move the x & y coords in the right
      ** direction for the next piece.
      */
      x += _xadd[facing]![lastfacing]!
      y += _yadd[facing]![lastfacing]!
      const shapenum = _shape[facing]! + (shots ? 4 : 0)
      CC_Draw_Shape(LightningShapes, shapenum, x, y, WINDOW_TACTICAL, remap ? SHAPE_FADING | CENTER : CENTER, remap as Uint8Array | null)
      lastfacing = facing
    }
  }
  return true
}

/** Draws one shape of the object, in the colours of its house and as far as it is not cloaked. */
TechnoClass.prototype.Techno_Draw_Object = function (this: TechnoClass, shapefile, shapenum, x, y, window, rotation, scale) {
  if (shapefile === null) return

  let remap = this.Remap_Table() as Uint8Array | null
  let shadow = UnitShadow

  /*
  **	Create a minimum shape rectangle if one hasn't already been
  **	calculated and the shape file matches the one that the
  **	class thinks it should be using. This check is necessary because
  **	the dimension rectangle pointer is referenced from the type class
  **	object on the presumption that the shapefile pointer passed to this
  **	routine matches. If it doesn't match, then the wrong rectangle information
  **	will be stored into the type class object.
  */
  const ttype = this.Techno_Type_Class()
  if (shapefile === ttype.Get_Image_Data() && shapenum < Get_Build_Frame_Count(shapefile as Uint8Array) - 1) {
    ttype.DimensionData ??= []
    ttype.Frame_Dimensions(shapefile, shapenum)
  }

  if (this.Height > 0) {
    shadow = UnitShadowAir
  }

  y -= Lepton_To_Pixel(this.Height)

  /*
  ** If they're viewing a spy, and the spy belongs to some other house,
  ** make it look like an infantryman from our house
  */
  if (this.What_Am_I() === RTTI_INFANTRY) {
    const Class = InfantryTypes.Raw_Ptr((this as unknown as InfantryClass).Class)
    if (!this.IsOwnedByPlayer) {
      if (Class.Type === INFANTRY_SPY) remap = G.PlayerPtr!.Remap_Table() as Uint8Array
    }
    if (Class.IsRemapOverride) {
      remap = Class.OverrideRemap as Uint8Array
    }
  }

  /*
  ** Check for the special visual effect for the iron curtain
  */
  if (this.IronCurtainCountDown.Value() > 0) {
    remap = FadingRed
  }

  switch (this.Visual_Character()) {
    case VISUAL_NORMAL:
      CC_Draw_Shape(shapefile, shapenum, x, y, window, CENTER | SHAPE_FADING | SHAPE_GHOST, remap, shadow, rotation, scale)
      break

    case VISUAL_INDISTINCT:
    case VISUAL_DARKEN:
      CC_Draw_Shape(shapefile, shapenum, x, y, window, SHAPE_FADING | CENTER, remap, FadingShade, rotation, scale)
      break

    case VISUAL_SHADOWY:
    case VISUAL_RIPPLE:
      CC_Draw_Shape(shapefile, shapenum, x, y, window, SHAPE_PREDATOR | SHAPE_FADING | CENTER, null, FadingShade, rotation, scale)
      break

    case VISUAL_HIDDEN:
      break
  }
}

/**
 * The colours to draw the object in. It holds for buildings too: BuildingClass::Remap_Table of the C++ lacks the const, so it does not override this one,
 * and nothing calls it.
 */
TechnoClass.prototype.Remap_Table = function (this: TechnoClass) {
  const ttype = this.Techno_Type_Class()
  if (ttype.IsRemappable) {
    return Houses.Raw_Ptr(this.House).Remap_Table(this.Flasher.IsBlushing, ttype.Remap)
  }
  return ColorRemaps[PCOLOR_GOLD]!.RemapTable
}

/** The small marks at the bottom of the frame: what is on board, the load, the group, the primary building, and what a spy has found out. */
TechnoClass.prototype.Draw_Pips = function (this: TechnoClass, x, y, window) {
  const rtti = this.What_Am_I()
  const Class = this.Class_Of()
  const House = Houses.Raw_Ptr(this.House)
  const Draw_Pip = (pip: number, x: number, y: number, flags = CENTER) => CC_Draw_Shape(ObjectTypeClass.PipShapes, pip, x, y, window, flags)

  /*
  **	Transporter type objects have a different graphic representation for the pips. The
  **	pip color represents the type of occupant.
  */
  if (this.Techno_Type_Class().Max_Passengers() > 0) {
    let object: ObjectClass | null = this.Cargo.Attached_Object()
    for (let index = 0; index < Class.Max_Pips(); index++) {
      let pip = PIP_EMPTY

      if (object !== null) {
        pip = PIP_FULL
        if (object.What_Am_I() === RTTI_INFANTRY) {
          pip = InfantryTypes.Raw_Ptr((object as unknown as InfantryClass).Class).Pip
        }
        if (rtti === RTTI_VESSEL && VesselTypes.Raw_Ptr((this as unknown as VesselClass).Class).Type === VESSEL_CARRIER) {
          if (object.What_Am_I() === RTTI_AIRCRAFT) {
            const heli = object as unknown as AircraftClass
            if (heli.Ammo !== AircraftTypes.Raw_Ptr(heli.Class).MaxAmmo) {
              pip = PIP_ENGINEER
              if (!heli.Ammo) {
                pip = PIP_COMMANDO
              }
            }
          }
        }
        object = object.Next
      }
      Draw_Pip(pip, x + index * 3, y)
    }
  } else {
    /*
    **	Display number of how many attached objects there are. This is also used
    **	to display the fullness rating for a harvester.
    */
    const pips = this.Pip_Count()
    const unittype = rtti === RTTI_UNIT ? UnitTypes.Raw_Ptr((this as unknown as UnitClass).Class).Type : -1

    /*
    ** Check if it's a harvester, to show the right type of pips for the
    ** various minerals it could have harvested.
    */
    if (unittype === UNIT_HARVESTER) {
      const harv = this as unknown as UnitClass

      const iron = harv.Gems
      const nickel = harv.Gold
      let graypips = Int_Times_Fixed(pips, fixed(iron, Rule.BailCount))
      let greenpips = Int_Times_Fixed(pips, fixed(nickel, Rule.BailCount))

      while (greenpips + graypips < pips) {
        if (iron > nickel) {
          graypips++
        } else {
          greenpips++
        }
      }

      for (let index = 0; index < Class.Max_Pips(); index++) {
        let shape = PIP_EMPTY
        if (index < pips) {
          if (greenpips) {
            shape = PIP_FULL
            greenpips--
          } else {
            shape = PIP_COMMANDO
          }
        }
        Draw_Pip(shape, x + index * 3, y)
      }
    } else if (unittype === UNIT_CHRONOTANK) {
      /*
      ** Check if it's a Chrono tank, to show the recharge gauge.
      */
      const gauge = [PIP_COMMANDO, PIP_COMMANDO, PIP_ENGINEER, PIP_ENGINEER, PIP_FULL]
      for (let index = 0; index < 5; index++) {
        Draw_Pip(index < pips ? gauge[index]! : PIP_EMPTY, x + index * 3, y)
      }
    } else {
      const type = rtti === RTTI_BUILDING ? BuildingTypes.Raw_Ptr((this as unknown as BuildingClass).Class).Type : -1
      if (!this.IsOwnedByPlayer && (type === STRUCT_POWER || type === STRUCT_ADVANCED_POWER)) {
        let pip = PIP_FULL // green
        if (House.Power_Fraction() < fixed(1)) {
          pip = PIP_ENGINEER // gold
          if (House.Drain > House.Power * 2) {
            pip = PIP_COMMANDO
          }
        }
        for (let index = 0; index < 5; index++) {
          Draw_Pip(pip, x, y - index * 3)
        }
      } else {
        for (let index = 0; index < Class.Max_Pips(); index++) {
          Draw_Pip(index < pips ? PIP_FULL : PIP_EMPTY, x + index * 3, y)
        }
      }
    }
  }

  /*
  **	Special hack to display a red pip on the medic.
  */
  if (rtti === RTTI_INFANTRY && this.Combat_Damage() < 0) {
    Draw_Pip(PIP_MEDIC, x + 8, y)
  }

  /*
  **	Display whether this unit is a leader unit or not.
  */
  if (this.IsLeader) {
    const kennel = rtti === RTTI_BUILDING && BuildingTypes.Raw_Ptr((this as unknown as BuildingClass).Class).Type === STRUCT_KENNEL
    Draw_Pip(kennel ? PIP_PRI : PIP_PRIMARY, x - 2, y - 3, SHAPE_WIN_REL)
  }

  /*
  **	Display what group this unit belongs to. This corresponds to the team
  **	number assigned with the <CTRL> key.
  */
  if (this.Is_Foot() && (this as unknown as FootClass).Group < 10) {
    const foot = this as unknown as FootClass
    const yval = Class.Max_Pips() ? -5 : -1

    Draw_Pip(PIP_NUMBERS + ((foot.Group + 1) % 10), x + 2, y + yval)

    /*
    ** If this unit is part of a formation, draw an 'F' after the group
    ** number.
    */
    if (foot.XFormOffset !== (0x80000000 | 0)) {
      Draw_Pip(PIP_LETTERF, x + 8, y + yval)
    }
  }

  /*
  ** If this building is being spied on by the player, draw the money or
  ** factory-producing item or whatever.
  */
  if (rtti === RTTI_BUILDING) {
    const type = BuildingTypes.Raw_Ptr((this as unknown as BuildingClass).Class)
    let spiedby = this.SpiedBy & Players_Bit()

    /*
    ** If it's an ore refinery or other such storage-capable building,
    ** loop thru all of their buildings to see if ANY of them are spied
    ** upon, 'cause once you spy any money, you've spied all of it.
    */
    if (type.Capacity) {
      for (let index = 0; index < Buildings.Count(); index++) {
        const building = Buildings.Ptr(index)
        if (building.House === this.House && BuildingTypes.Raw_Ptr(building.Class).Capacity) {
          spiedby |= building.SpiedBy & Players_Bit()
        }
      }
    }

    /*
    ** Print word "Decoy" above buildings that are spied upon or fake
    */
    if (type.IsFake) {
      if (spiedby || this.IsOwnedByPlayer) {
        Draw_Pip(PIP_DECOY, x, y - 16, SHAPE_WIN_REL)
      }
    }

    /*
    ** If it's a refinery/silo, print the enemy's money. Nothing is printed for none.
    */
    if (spiedby && type.Capacity) {
      const money = House.Available_Money()
      const digits = money ? `${money}` : ''
      for (let index = digits.length - 1; index >= 0; index--) {
        Draw_Pip(PIP_NUMBERS + Number(digits[index]), x + 6 * index + 3, y - 6)
      }
    }
  }
}
