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

// Translated to TypeScript and changed: EVENT.CPP and EVENT.H.
//
// Orders that only a game of several machines gives have no code here: RESPONSE_TIME, FRAMEINFO, FRAMESYNC, MESSAGE, TIMING, PROCESS_TIME,
// ADDPLAYER, PROPOSE_DRAW and RETRACT_DRAW. EventLength and EventNames serve the network and the debug output.

import {
  EventClass_ABANDON, EventClass_ALLY, EventClass_ANIMATION, EventClass_ARCHIVE, EventClass_DESTRUCT, EventClass_EMPTY, EventClass_EXIT,
  EventClass_GAMESPEED, EventClass_IDLE, EventClass_MEGAMISSION, EventClass_MEGAMISSION_F, EventClass_OPTIONS, EventClass_PLACE,
  EventClass_PRIMARY, EventClass_PRODUCE, EventClass_REPAIR, EventClass_SAVEGAME, EventClass_SCATTER, EventClass_SELL, EventClass_SELLCELL,
  EventClass_SPECIAL, EventClass_SPECIAL_PLACE, EventClass_SUSPEND,
  HOUSE_NONE, MISSION_GUARD_AREA, MISSION_MOVE, MISSION_QMOVE, RADIO_OVER_OUT, RTTI_AIRCRAFT, RTTI_ANIM, RTTI_BUILDING, RTTI_BULLET,
  RTTI_INFANTRY, RTTI_NONE, RTTI_OVERLAY, RTTI_SMUDGE, RTTI_TERRAIN, RTTI_UNIT, RTTI_VESSEL, SDLG_OPTIONS, STRUCT_SHIP_YARD, STRUCT_SUB_PEN,
  TARGET_NONE, THEME_NONE, TPF_6PT_GRAD, TPF_FULLSHADOW, TPF_USE_GRAD_PAL, TXT_SPECIAL_WARNING, VOX_CONTROL_EXIT,
  Aircraft, AnimClass, Anims, BuildingClass, BuildingTypes, Buildings, Bullets, Coord_Cell, FootClass, Frame, G, HouseTypes, Houses, Infantry,
  Map, ObjectClass, Options, Overlays, Session, Smudges, Speak, Special, SpecialClass, Stop_Speaking, Target_Kind, Target_Value, Teams,
  TechnoClass, Terrains, Text_String, Theme, Units, Untranslated, VesselClass, Vessels,
} from './all.ts'

/**
 * The union EventClass::Data as one set of fields. An order uses those of its kind, and all objects and targets are TARGET numbers.
 *
 * Two pairs share one field, since the C++ writes one of a pair and reads the other: `ID` is Specific.ID, and its lower 16 bits are
 * Place.Cell; `Value` is General.Value, and its lower 16 bits are SellCell.Cell.
 */
export class EventDataClass {
  /** Target.Whom, NavCom.Whom, MegaMission.Whom */
  Whom = 0
  /** NavCom.Where */
  Where = 0
  /** MegaMission, and MegaMission_F with the two speeds. */
  Mission = 0
  Target = 0
  Destination = 0
  Speed = 0
  MaxSpeed = 0
  /** Specific.Type and Place.Type, an RTTIType */
  Type = 0
  /** Specific.ID, Special.ID */
  ID = 0
  /** Special.Cell */
  Cell = 0
  Value = 0
  /** Anim.What, Anim.Owner, Anim.Where */
  AnimWhat = 0
  AnimOwner = 0
  AnimWhere = 0
  /** Options.Data */
  Special: SpecialClass | null = null
}

const To_Cell = (value: number): number => (value << 16) >> 16

/** xTargetClass::As_Techno. Unlike As_Techno(TARGET) it also returns an object that is not in use any more. */
function As_Any_Techno(target: number): TechnoClass | null {
  const id = Target_Value(target)
  switch (Target_Kind(target)) {
    case RTTI_UNIT: return Units.Raw_Ptr(id)
    case RTTI_VESSEL: return Vessels.Raw_Ptr(id)
    case RTTI_BUILDING: return Buildings.Raw_Ptr(id)
    case RTTI_INFANTRY: return Infantry.Raw_Ptr(id)
    case RTTI_AIRCRAFT: return Aircraft.Raw_Ptr(id)
    default: return null
  }
}

/** xTargetClass::As_Object. Unlike As_Object(TARGET) it also returns an object that is not in use any more. */
function As_Any_Object(target: number): ObjectClass | null {
  const id = Target_Value(target)
  switch (Target_Kind(target)) {
    case RTTI_TERRAIN: return Terrains.Raw_Ptr(id)
    case RTTI_SMUDGE: return Smudges.Raw_Ptr(id)
    case RTTI_OVERLAY: return Overlays.Raw_Ptr(id)
    case RTTI_BULLET: return Bullets.Raw_Ptr(id)
    case RTTI_ANIM: return Anims.Raw_Ptr(id)
    default: return As_Any_Techno(target)
  }
}

export class EventClass {
  Type: number = EventClass_EMPTY
  /** The tick in which the order is carried out. 26 bits. */
  Frame: number = 0
  /** The place in Houses of the house that gives the order. 5 bits. */
  ID: number = 0
  IsExecuted: boolean = false
  Data = new EventDataClass()

  Execute(): void {
    const data = this.Data
    let formation = false

    switch (this.Type) {

      /*
      **	Update the archive target for this building.
      */
      case EventClass_ARCHIVE: {
        const techno = As_Any_Techno(data.Whom)
        if (techno !== null && techno.IsActive) {
          // An error of the original: the only conversion that xTargetClass has gives the kind of the target, not the target.
          techno.ArchiveTarget = Target_Kind(data.Where)
        }
        break
      }

      /*
      **	Make or break alliance.
      */
      case EventClass_ALLY: {
        const house = Houses.Raw_Ptr(data.Value)
        if (Houses.Raw_Ptr(this.ID).Is_Ally_House(house)) {
          Houses.Raw_Ptr(this.ID).Make_Enemy_Housestype(data.Value)
        } else {
          Houses.Raw_Ptr(this.ID).Make_Ally_Housestype(data.Value)
        }
        break
      }

      /*
      **	Special self destruct action requested. This is active in the multiplayer mode.
      */
      case EventClass_DESTRUCT:
        Houses.Raw_Ptr(this.ID).Flag_To_Die()
        break

      /*
      **	Update the special control flags. This is necessary so that in a multiplay
      **	game, all machines will agree on the rules. If these options change during
      **	game play, then all players are informed that options have changed.
      */
      case EventClass_SPECIAL: {
        Object.assign(Special, data.Special)
        const house = Houses.Raw_Ptr(this.ID)
        const txt = Text_String(TXT_SPECIAL_WARNING).replace('%s', () => house.Name())
        Session.Messages.Add_Message(null, 0, txt, house.RemapColor, TPF_6PT_GRAD | TPF_USE_GRAD_PAL | TPF_FULLSHADOW, 1200)
        Map.Flag_To_Redraw(false)
        break
      }

      /*
      **	Starts or stops repair on the specified object. This event is triggered by the
      **	player clicking the repair wrench on a building.
      */
      case EventClass_REPAIR: {
        const techno = As_Any_Techno(data.Whom)
        if (techno !== null && techno.IsActive) {
          techno.Repair(-1)
        }
        break
      }

      /*
      **	Tells a building/unit to sell. This event is triggered by the player clicking the
      **	sell animating cursor over the building or unit.
      */
      case EventClass_SELL: {
        const techno = As_Any_Techno(data.Whom)
        if (techno !== null && techno.IsActive && Houses.Deref(techno.House) === Houses.Raw_Ptr(this.ID)) {
          if (techno.What_Am_I() === RTTI_BUILDING || (techno.What_Am_I() === RTTI_UNIT && Map.Array[Coord_Cell(techno.Center_Coord())]!.Cell_Building() !== null)) {
            techno.Sell_Back(-1)
          }
        }
        break
      }

      /*
      **	Tells the wall at the specified location to sell off.
      */
      case EventClass_SELLCELL:
        Houses.Raw_Ptr(this.ID).Sell_Wall(To_Cell(data.Value))
        break

      /*
      **	This even is used to trigger an animation that is generated as a direct
      **	result of player intervention.
      */
      case EventClass_ANIMATION: {
        const anim = AnimClass.New(data.AnimWhat, data.AnimWhere)
        if (anim !== null) {
          if (data.AnimOwner !== HOUSE_NONE && HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House !== data.AnimOwner) {
            anim.Make_Invisible()
          }
        }
        break
      }

      /*
      **	This event will place the specified object at the specified location.
      **	The event is used to place newly constructed buildings down on the map. The
      **	object type is specified. From this object type, the house can determine the
      **	exact factory and real object pointer to use.
      */
      case EventClass_PLACE:
        Houses.Raw_Ptr(this.ID).Place_Object(data.Type, To_Cell(data.ID))
        break

      /*
      **	This event starts production of the specified object type. The house can
      **	determine from the type and ID value, what object to begin production on and
      **	what factory to use.
      */
      case EventClass_PRODUCE:
        Houses.Raw_Ptr(this.ID).Begin_Production_Rttitype_Int(data.Type, data.ID)
        break

      /*
      **	This event is generated when the player puts production on hold. From the
      **	object type, the factory can be inferred.
      */
      case EventClass_SUSPEND:
        Houses.Raw_Ptr(this.ID).Suspend_Production(data.Type)
        break

      /*
      **	This event is generated when the player cancels production of the specified
      **	object type. From the object type, the exact factory can be inferred.
      */
      case EventClass_ABANDON:
        Houses.Raw_Ptr(this.ID).Abandon_Production(data.Type)
        break

      /*
      **	Toggles the primary factory state of the specified building.
      */
      case EventClass_PRIMARY: {
        const building = Target_Kind(data.Whom) === RTTI_BUILDING ? (As_Any_Techno(data.Whom) as BuildingClass) : null
        if (building !== null && building.IsActive) {
          building.Toggle_Primary()
        }
        break
      }

      /*
      **	This is the general purpose mission control event. Most player
      **	action routes through this event. It sets a unit's mission, TarCom,
      **	and NavCom to the values specified.
      */
      case EventClass_MEGAMISSION_F: {
        const techno = As_Any_Techno(data.Whom)
        if (techno !== null && techno.IsActive && techno.Is_Foot()) {
          const foot = techno as FootClass
          foot.IsFormationMove = true
          foot.FormationSpeed = data.Speed
          foot.FormationMaxSpeed = data.MaxSpeed
          G.FormMove = true
          G.FormSpeed = data.Speed
          G.FormMaxSpeed = data.MaxSpeed
          formation = true
        }
      }
      // Fall thru to next case...

      case EventClass_MEGAMISSION: {
        const techno = As_Any_Techno(data.Whom)
        if (techno !== null && techno.IsActive && techno.Strength > 0 && !techno.IsInLimbo) {

          /*
          **	Fetch a pointer to the object of the mission. If there is an error with
          **	this object, such as it is dead, then bail.
          */
          let object: ObjectClass | null = null
          if (Target_Kind(data.Target) !== RTTI_NONE) {
            object = As_Any_Object(data.Target)
            if (object !== null && (!object.IsActive || object.Strength === 0 || object.IsInLimbo)) {
              break
            }
          }

          /*
          **	If the destination target is invalid because the object is dead, then
          **	bail from processing this mega mission.
          */
          if (Target_Kind(data.Destination) !== RTTI_NONE) {
            object = As_Any_Object(data.Destination)
            if (object !== null && (!object.IsActive || object.Strength === 0 || object.IsInLimbo)) {
              break
            }
          }

          /*
          **	Break any existing tether or team contact, since it is now invalid.
          */
          if (!techno.IsTethered) {
            techno.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
          }
          if (techno.Is_Foot()) {
            const foot = techno as FootClass
            if (!formation) foot.IsFormationMove = false
            Teams.Deref(foot.Team)?.Remove(foot)
          }

          if (object !== null) {
            if (G.PlayerPtr!.Is_Ally_Object(techno)) {
              object.Clicked_As_Target(7)
            }
          }

          /*
          **	Test to see if the navigation target should really be queued rather
          **	than assigned to the object. This would be the case if this is a
          **	special queued move mission and there is already a valid navigation
          **	target for this unit.
          */
          const q = data.Mission === MISSION_QMOVE

          techno.Assign_Mission(data.Mission)

          if (techno.Is_Foot()) {
            (techno as FootClass).SuspendedNavCom = TARGET_NONE
          }
          techno.SuspendedTarCom = TARGET_NONE

          /*
          **	Guard area mode is handled with care. The specified target is actually
          **	assigned as the location that should be guarded. In addition, the
          **	movement destination is immediately set to this new location.
          */
          if (data.Mission === MISSION_GUARD_AREA && techno.Is_Foot()) {
            techno.Assign_Target(TARGET_NONE)
            techno.Assign_Destination(data.Target)
            techno.ArchiveTarget = data.Target
          } else {
            if (q && techno.Is_Foot()) {
              (techno as FootClass).Queue_Navigation_List(data.Destination)
            } else {
              if (techno.Is_Foot()) {
                (techno as FootClass).Clear_Navigation_List()
              }
              techno.Assign_Target(data.Target)
              techno.Assign_Destination(data.Destination)
            }
          }

          //
          // Special case for ship repairing: If the assigned mission is to
          // move, and 'techno' is a Vessel:
          //   If the destination is a shipyard or sub pen, set the IsToSelfRepair flag
          //   Otherwise, clear both IsToSelfRepair and IsSelfRepairing
          //
          if (techno.What_Am_I() === RTTI_VESSEL && data.Mission === MISSION_MOVE) {
            const ship = techno as VesselClass
            if (object !== null) {
              const type = object.What_Am_I() === RTTI_BUILDING ? BuildingTypes.Raw_Ptr((object as BuildingClass).Class).Type : -1
              if (type === STRUCT_SHIP_YARD || type === STRUCT_SUB_PEN) {
                ship.IsToSelfRepair = true
              } else {
                ship.IsToSelfRepair = false
                ship.IsSelfRepairing = false
              }
            } else {
              ship.IsToSelfRepair = false
              ship.IsSelfRepairing = false
            }
          }
        }
        break
      }

      /*
      **	Request that the unit/infantry/aircraft go into idle mode.
      */
      case EventClass_IDLE: {
        const techno = As_Any_Techno(data.Whom)
        if (techno !== null && techno.IsActive && !techno.IsInLimbo && !techno.IsTethered && techno.What_Am_I() !== RTTI_BUILDING) {
          techno.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
          techno.Assign_Destination(TARGET_NONE)
          techno.Assign_Target(TARGET_NONE)
          techno.Enter_Idle_Mode(false)
          if (techno.Is_Foot()) {
            (techno as FootClass).Clear_Navigation_List()
          }
        }
        break
      }

      /*
      **	Request that the unit/infantry/aircraft scatter from its current location.
      */
      case EventClass_SCATTER: {
        const techno = As_Any_Techno(data.Whom)
        if (techno !== null && techno.Is_Foot() && techno.IsActive && !techno.IsInLimbo && !techno.IsTethered) {
          (techno as FootClass).IsScattering = true
          techno.Scatter(0, true, false)
        }
        break
      }

      /*
      **	If we are placing down the ion cannon blast then lets take
      ** care of it.
      */
      case EventClass_SPECIAL_PLACE:
        Houses.Raw_Ptr(this.ID).Place_Special_Blast(data.ID, data.Cell)
        break

      /*
      **	Exit the game.
      ** The original waits here until the parting message is spoken.
      */
      case EventClass_EXIT:
        Theme.Queue_Song(THEME_NONE)
        Stop_Speaking()
        Speak(VOX_CONTROL_EXIT)
        G.GameActive = false
        break

      /*
      **	Process the options menu, unless we're playing back a recording.
      */
      case EventClass_OPTIONS:
        if (!Session.Play) {
          G.SpecialDialog = SDLG_OPTIONS
        }
        break

      /*
      **	Process the options Game Speed
      */
      case EventClass_GAMESPEED:
        Options.GameSpeed = data.Value
        break

      /*
      **	Save a multiplayer game (this event is only generated in multiplayer mode)
      */
      case EventClass_SAVEGAME:
        throw new Untranslated('Save_Game')

      /*
      **	Default: do nothing.
      */
      default:
        break
    }
  }
}

/** What all constructors begin with: an order of the player for the current tick. */
function New_Event(type: number): EventClass {
  const event = new EventClass()
  event.ID = G.PlayerPtr!.ID & 0x1F
  event.Type = type
  event.Frame = Frame & 0x3FFFFFF
  return event
}

export function EventClass_Type(type: number): EventClass {
  return New_Event(type)
}

export function EventClass_Target(type: number, target: number): EventClass {
  const event = New_Event(type)
  event.Data.Whom = target
  return event
}

export function EventClass_Int(type: number, value: number): EventClass {
  const event = New_Event(type)
  event.Data.Value = value | 0
  return event
}

export function EventClass_Cell(type: number, cell: number): EventClass {
  const event = New_Event(type)
  event.Data.Value = To_Cell(cell)
  return event
}

export function EventClass_Target_Target(type: number, src: number, dest: number): EventClass {
  const event = New_Event(type)
  event.Data.Whom = src
  event.Data.Where = dest
  return event
}

/** An animation that the player's click starts, such as the flash where a unit is sent. */
export function EventClass_Anim(anim: number, owner: number, coord: number): EventClass {
  const event = New_Event(EventClass_ANIMATION)
  event.Data.AnimWhat = anim
  event.Data.AnimOwner = owner
  event.Data.AnimWhere = coord
  return event
}

export function EventClass_Mission(src: number, mission: number, target = TARGET_NONE, destination = TARGET_NONE): EventClass {
  const event = New_Event(EventClass_MEGAMISSION)
  event.Data.Whom = src
  event.Data.Mission = mission
  event.Data.Target = target
  event.Data.Destination = destination
  return event
}

/** A mission for a unit in a formation, which moves at the speed of the formation. */
export function EventClass_Mission_Speed(src: number, mission: number, target: number, destination: number, speed: number, maxspeed: number): EventClass {
  const event = New_Event(EventClass_MEGAMISSION_F)
  event.Data.Whom = src
  event.Data.Mission = mission
  event.Data.Target = target
  event.Data.Destination = destination
  event.Data.Speed = speed
  event.Data.MaxSpeed = maxspeed
  return event
}

export function EventClass_Rtti_Int(type: number, rtti: number, id: number): EventClass {
  const event = New_Event(type)
  event.Data.Type = rtti
  event.Data.ID = id | 0
  return event
}

export function EventClass_Rtti_Cell(type: number, rtti: number, cell: number): EventClass {
  const event = New_Event(type)
  event.Data.Type = rtti
  event.Data.ID = To_Cell(cell)
  return event
}

export function EventClass_Int_Cell(type: number, id: number, cell: number): EventClass {
  const event = New_Event(type)
  event.Data.ID = id | 0
  event.Data.Cell = To_Cell(cell)
  return event
}

export function EventClass_Special(special: SpecialClass): EventClass {
  const event = New_Event(EventClass_SPECIAL)
  event.Data.Special = Object.assign(new SpecialClass(), special)
  return event
}
