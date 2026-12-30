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

// Translated to TypeScript and changed: VESSEL.CPP and its header.

import {
  ACTION_ATTACK, ACTION_ENTER, ACTION_MOVE, ACTION_NOMOVE, ACTION_NONE, ACTION_SELECT, ACTION_SELF, ANIM_NONE, ANIM_SMOKE_M, CLOAKED,
  DIR_N, DIR_NE, DIR_NW, DIR_S, DIR_SE, DIR_SW, FACING_COUNT, FACING_N, FIRE_CANT, FIRE_CLOAKED, FIRE_FACING, FIRE_MOVING, FIRE_OK, FIRE_RANGE, FIRE_REARM, FIRE_ROTATING,
  GAME_NORMAL, HOUSE_NONE, LAND_BEACH, LAND_WATER, MAP_CELL_TOTAL, MARK_CHANGE, MARK_CHANGE_REDRAW, MARK_DOWN, MARK_OVERLAP_DOWN, MARK_OVERLAP_UP, MARK_UP,
  MISSION_ATTACK, MISSION_GUARD, MISSION_GUARD_AREA, MISSION_HUNT, MISSION_MOVE, MISSION_NONE, MISSION_RETREAT, MISSION_RETURN, MISSION_UNLOAD,
  MOVE_CLOAK, MOVE_MOVING_BLOCK, MOVE_NO, MOVE_OK, MZONE_WATER, PCP_END,
  RADIO_ATTACH, RADIO_CAN_LOAD, RADIO_DOCKING, RADIO_HELLO, RADIO_IM_IN, RADIO_MOVE_HERE, RADIO_NEED_TO_MOVE, RADIO_NEGATIVE, RADIO_OVER_OUT, RADIO_RELOAD, RADIO_ROGER, RADIO_STATIC, RADIO_TETHER, RADIO_TRYING_TO_LOAD, RADIO_YEA_NOW_WHAT,
  RESULT_DESTROYED, RESULT_NONE, RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_UNIT, RTTI_VESSEL, RTTI_VESSELTYPE, SPEED_FLOAT, SPEED_FOOT, SPEED_TRACK, STRUCT_SHIP_YARD, STRUCT_SUB_PEN, TARGET_NONE,
  THREAT_AREA, THREAT_BASE_DEFENSE, THREAT_BOATS, THREAT_BUILDINGS, THREAT_FACTORIES, THREAT_GROUND, THREAT_INFANTRY, THREAT_POWER, THREAT_RANGE, THREAT_TIBERIUM, TICKS_PER_MINUTE, TICKS_PER_SECOND,
  VESSEL_CA, VESSEL_CARRIER, VESSEL_MISSILESUB, VESSEL_NONE, VESSEL_PT, VESSEL_SS, VESSEL_TRANSPORT, VISUAL_HIDDEN, VISUAL_NORMAL, VOX_REPAIRING, VOX_UNIT_REPAIRED,
  Adjacent_Cell, Adjacent_Coord, AnimClass, As_Building, As_Object, As_Target_Cell, As_Vessel, BuildingClass, BuildingTypes, BulletClass, CCINIClass, CDTimerClass, CELL_LEPTON_W,
  Cell_Coord, Coord_Add, Coord_Cell, Coord_Move, Coord_Spillage_List, Coord_Spillage_List_Rect, Dir_Facing, Dir_To_16, Distance, DriveClass, FacingClass, Facing_Dir, Find_Or_Make, Frame, G, Ground, HouseTypeClass, Houses,
  Int_Times_Fixed, Is_Target_Cell, Is_Target_Object, Is_Target_Vessel, Map, MissionClass, MissionControl, ObjectClass, ObjectTypeClass, RadioClass, Rule, Session, Shake_The_Screen, Shape_Dimensions, Speak,
  Target_Legal, TeamTypes, Teams, TechnoClass, TriggerTypeClass, UnitClass, Untranslated, VesselTypeClass, VesselTypes, Vessels, XYP_Coord, fixed,
  type CCPtr, type Ref,
} from './all.ts'

// CellClass::Flag.Occupy, as bits of Flag.Composite.
const OCCUPY_VEHICLE = 0x20
const OCCUPY_MONOLITH = 0x40
const OCCUPY_BUILDING = 0x80

/** Status of Mission_Unload. */
const INITIAL_CHECK = 0
const MANEUVERING = 1
const OPENING_DOOR = 2
const UNLOADING = 3
const CLOSING_DOOR = 4

/** Status of Mission_Retreat. */
const PICK_RETREAT_POINT = 0
const TRAVEL = 1

/** By the facing of the best cell to load from: how the transport turns. */
const _desired_to_actual = [DIR_S, DIR_SW, DIR_NW, DIR_NW, DIR_NE, DIR_NE, DIR_NE, DIR_SE]

interface Rect {
  X: number
  Y: number
  Width: number
  Height: number
}

const Is_Valid = (rect: Rect): boolean => rect.Width > 0 && rect.Height > 0

/** C++ `Union(Rect const &, Rect const &)`. Where it grows to the right or down, it is one too large. */
function Union(rect1: Rect, rect2: Rect): Rect {
  if (!Is_Valid(rect1)) return rect2
  if (!Is_Valid(rect2)) return rect1
  const result = { ...rect1 }
  if (result.X > rect2.X) {
    result.Width += result.X - rect2.X
    result.X = rect2.X
  }
  if (result.Y > rect2.Y) {
    result.Height += result.Y - rect2.Y
    result.Y = rect2.Y
  }
  if (result.X + result.Width < rect2.X + rect2.Width) {
    result.Width = rect2.X + rect2.Width - result.X + 1
  }
  if (result.Y + result.Height < rect2.Y + rect2.Height) {
    result.Height = rect2.Y + rect2.Height - result.Y + 1
  }
  return result
}

/** C++ `strtok` over one text: each call takes the next piece up to one of `delimiters`. '' when none is left. */
function Tokens(text: string): (delimiters: string) => string {
  let at = 0
  return (delimiters) => {
    while (at < text.length && delimiters.includes(text[at]!)) at++
    const start = at
    while (at < text.length && !delimiters.includes(text[at]!)) at++
    return text.slice(start, at++)
  }
}

const atoi = (text: string): number => parseInt(text, 10) | 0

export class VesselClass extends DriveClass {
  Class: CCPtr = -1
  IsToSelfRepair: boolean = false
  IsSelfRepairing: boolean = false
  DoorShutCountDown: CDTimerClass = new CDTimerClass()
  PulseCountDown: CDTimerClass = new CDTimerClass()
  SecondaryFacing: FacingClass = new FacingClass()

  /** C++ `*Class`. */
  private Type_Class(): VesselTypeClass {
    return VesselTypes.Raw_Ptr(this.Class)
  }

  /** C++ `operator VesselType`. */
  Vessel_Type(): number {
    return this.Type_Class().Type
  }

  static override Init(): void {
    Vessels.Free_All()
  }

  override Class_Of(): ObjectTypeClass {
    return this.Type_Class()
  }

  Zone_Check_Type(): number {
    return MZONE_WATER
  }

  Shape_Number(): number {
    let shapenum = TechnoClass.BodyShape[Dir_To_16(this.PrimaryFacing.Current()) * 2]! >> 1

    /*
    **	Special case code for transport. The north/south facing is in frame
    **	0. The east/west facing is in frame 3.
    */
    if (this.Vessel_Type() === VESSEL_TRANSPORT) {
      shapenum = 0
    }
    if (this.Vessel_Type() === VESSEL_CARRIER) {
      shapenum = 0
    }

    /*
    **	Door opening and closing animation stage check.
    */
    if (!this.Door.Is_Door_Closed()) {
      shapenum = this.Door.Door_Stage()
    }

    return shapenum
  }

  Rotation_AI(): void {
    if (Target_Legal(this.TarCom) && !this.IsRotating) {
      const dir = this.Direction_Target(this.TarCom)

      if (this.Type_Class().IsTurretEquipped) {
        this.SecondaryFacing.Set_Desired(dir)
      }
    }

    this.IsRotating = false
    if (this.Type_Class().IsTurretEquipped) {
      if (this.SecondaryFacing.Is_Rotating()) {
        this.Mark(MARK_CHANGE_REDRAW)
        if (this.SecondaryFacing.Rotation_Adjust(Int_Times_Fixed(this.Type_Class().ROT, Houses.Raw_Ptr(this.House).GroundspeedBias) + 1)) {
          this.Mark(MARK_CHANGE_REDRAW)
        }

        /*
        **	If no further rotation is necessary, flag that the rotation
        **	has stopped.
        */
        this.IsRotating = this.SecondaryFacing.Is_Rotating()
      }
    }
  }

  Combat_AI(): void {
    if (Target_Legal(this.TarCom) && this.Is_Weapon_Equipped()) {
      /*
      **	Determine which weapon can fire. First check for the primary weapon. If that weapon
      **	cannot fire, then check any secondary weapon. If neither weapon can fire, then the
      **	failure code returned is that from the primary weapon.
      */
      const primary = this.What_Weapon_Should_I_Use(this.TarCom)
      const ok = this.Can_Fire(this.TarCom, primary)

      switch (ok) {
        case FIRE_OK:
          this.Fire_At(this.TarCom, primary)
          break

        case FIRE_FACING:
          if (this.Type_Class().IsTurretEquipped) {
            this.SecondaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
          } else {
            if (!this.PrimaryFacing.Is_Rotating()) {
              this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
            }
          }
          break

        case FIRE_CLOAKED:
          this.Mark(MARK_OVERLAP_UP)
          this.IsFiring = false
          this.Mark(MARK_OVERLAP_DOWN)
          this.Do_Uncloak()
          break
      }
    }
  }

  /** Returns whether the vessel was deleted. */
  Edge_Of_World_AI(): boolean {
    if (!this.IsDriving && !Map.In_Radar(Coord_Cell(this.Coord)) && this.IsLocked) {
      if (this.Team !== -1) Teams.Raw_Ptr(this.Team).IsLeaveMap = true
      this.Stun()
      this.Delete()
      return true
    }
    return false
  }

  Repair_AI(): void {
    if (this.IsSelfRepairing) {
      if (Frame % Int_Times_Fixed(TICKS_PER_MINUTE, Rule.RepairRate) === 0) {
        this.Mark(MARK_CHANGE)
        const cost = this.Type_Class().Repair_Cost()
        const step = this.Type_Class().Repair_Step()

        const house = Houses.Raw_Ptr(this.House)
        if (house.Available_Money() >= cost) {
          house.Spend_Money(cost)
          this.Strength = ((this.Strength + step) << 16) >> 16
          if (this.Strength >= this.Type_Class().MaxStrength) {
            this.Strength = (this.Type_Class().MaxStrength << 16) >> 16
            this.IsSelfRepairing = this.IsToSelfRepair = false
            if (this.IsOwnedByPlayer) Speak(VOX_UNIT_REPAIRED)
          }
        }
      }
    }
  }

  override Turret_Facing(): number {
    if (this.Type_Class().IsTurretEquipped) return this.SecondaryFacing.Current()
    return this.PrimaryFacing.Current()
  }

  override Start_Driver(headto: Ref<number>): boolean {
    // IsActive can be cleared by Start_Driver.
    if (super.Start_Driver(headto) && this.IsActive) {
      this.Mark_Track(headto.Value, MARK_DOWN)
      return true
    }
    return false
  }

  override Mission_Retreat(): number {
    switch (this.Status) {
      case PICK_RETREAT_POINT:
        this.IsALoaner = true
        if (!Target_Legal(this.NavCom)) {
          const cell = Map.Calculated_Cell(
            Houses.Raw_Ptr(this.House).Control.Edge,
            this.Team !== -1 ? TeamTypes.Raw_Ptr(Teams.Raw_Ptr(this.Team).Class).Origin : -1,
            Coord_Cell(this.Center_Coord()),
            this.Type_Class().Speed,
          )
          if (this.Team !== -1) {
            Teams.Raw_Ptr(this.Team).Remove(this)
          }
          this.Assign_Destination(As_Target_Cell(cell))
        }
        this.Status = TRAVEL
        return 1

      case TRAVEL:
        if (!Target_Legal(this.NavCom)) {
          this.Status = PICK_RETREAT_POINT
        }
        break

      default:
        break
    }
    return MissionControl[this.Mission]!.Normal_Delay()
  }

  override Mission_Unload(): number {
    switch (this.Vessel_Type()) {
      case VESSEL_TRANSPORT:
        switch (this.Status) {
          case INITIAL_CHECK: {
            const cell = { Value: 0 }
            const dir = this.Desired_Load_Dir(null, cell)
            if (this.Cargo.How_Many() > 0 && cell.Value !== 0) {
              this.Do_Turn(dir)
              this.Status = MANEUVERING
              return 1
            } else {
              if (!this.Cargo.How_Many()) { // don't break out if still carrying passengers
                this.Assign_Mission(MISSION_GUARD)
              }
            }
            break
          }

          case MANEUVERING:
            if (!this.IsRotating) {
              this.LST_Open_Door()
              if (this.Door.Is_Door_Opening()) {
                this.Status = OPENING_DOOR
                return 1
              }
            }
            break

          case OPENING_DOOR:
            if (this.Door.Is_Door_Open()) {
              this.Status = UNLOADING
              return 1
            } else {
              if (!this.Door.Is_Door_Opening()) {
                this.Status = INITIAL_CHECK
              }
            }
            break

          case UNLOADING:
            if (this.Cargo.How_Many()) {
              /*
              **	Don't do anything if still in radio contact.
              */
              if (this.In_Radio_Contact()) return TICKS_PER_SECOND

              const passenger = this.Cargo.Detach_Object()

              if (passenger !== null) {
                const toface = (DIR_S + this.PrimaryFacing.Current()) & 0xFF
                let placed = false

                for (let face = FACING_N; face < FACING_COUNT; face++) {
                  const newface = (toface + Facing_Dir(face)) & 0xFF
                  const newcell = Adjacent_Cell(Coord_Cell(this.Coord), Dir_Facing(newface))

                  if (passenger.Can_Enter_Cell(newcell) === MOVE_OK) {
                    G.ScenarioInit++
                    passenger.Unlimbo(Coord_Move(this.Coord, newface, CELL_LEPTON_W / 2), newface)
                    G.ScenarioInit--
                    passenger.Assign_Mission(MISSION_MOVE)
                    passenger.Assign_Destination(As_Target_Cell(newcell))
                    passenger.Commence()
                    this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, passenger)
                    this.Transmit_Message_Radiomessagetype_Radio(RADIO_TETHER, passenger)
                    if (passenger.What_Am_I() === RTTI_UNIT) {
                      ;(passenger as UnitClass).IsToScatter = true
                    }
                    placed = true
                    break
                  }
                }

                /*
                ** If the attached unit could NOT be deployed, then re-attach
                **	it and then bail out of this deploy process.
                */
                if (!placed) {
                  this.Cargo.Attach(passenger)

                  /*
                  **	Tell everyone around the transport to scatter.
                  */
                  for (let face = FACING_N; face < FACING_COUNT; face++) {
                    const cellptr = Map.Array[Coord_Cell(this.Coord)]!.Adjacent_Cell(face)
                    if (cellptr.Is_Clear_To_Move(SPEED_TRACK, true, true)) {
                      cellptr.Incoming(0, true)
                    }
                  }
                }
              }
            } else {
              this.Status = CLOSING_DOOR
            }
            break

          /*
          **	Close LST door in preparation for normal operation.
          */
          case CLOSING_DOOR:
            if (this.Door.Is_Door_Open()) {
              this.LST_Close_Door()
            }
            if (this.Door.Is_Door_Closed()) {
              if (this.IsALoaner) {
                this.Assign_Mission(MISSION_RETREAT)
              } else {
                this.Assign_Mission(MISSION_GUARD)
              }
            }
            break
        }
        break

      default:
        break
    }
    return MissionControl[this.Mission]!.Normal_Delay()
  }

  LST_Open_Door(): void {
    if (!this.IsDriving && !this.IsRotating) {
      this.Door.Open_Door(5, 6)
    }
  }

  LST_Close_Door(): void {
    this.Door.Close_Door(5, 6)
  }

  override Fire_Coord(which: number): number {
    let coord = this.Center_Coord()

    if (this.Vessel_Type() === VESSEL_CA) {
      if (this.IsSecondShot) {
        coord = Coord_Move(coord, this.PrimaryFacing.Current() + DIR_S, 0x0100)
      } else {
        coord = Coord_Move(coord, this.PrimaryFacing.Current(), 0x0100)
      }
      coord = Coord_Move(coord, DIR_N, 0x0030)
      coord = Coord_Move(coord, this.Turret_Facing(), 0x0040)
      return coord
    }

    if (this.Vessel_Type() === VESSEL_PT) {
      coord = Coord_Move(coord, this.PrimaryFacing.Current(), 0x0080)
      coord = Coord_Move(coord, DIR_N, 0x0020)
      coord = Coord_Move(coord, this.Turret_Facing(), 0x0010)
      return coord
    }

    return super.Fire_Coord(which)
  }

  override Can_Enter_Cell(cell: number, _from?: number): number {
    if (cell < 0 || cell >= MAP_CELL_TOTAL) return MOVE_NO

    const cellptr = Map.Array[cell]!

    /*
    **	Moving off the edge of the map is not allowed unless
    **	this is a loaner vehicle.
    */
    if (!G.ScenarioInit && !Map.In_Radar(cell) && !this.Is_Allowed_To_Leave_Map()) {
      return MOVE_NO
    }

    let retval = MOVE_OK

    /*
    **	If there is blocking terrain (such as ice), then the vessel
    **	can't move there.
    */
    if (cellptr.Cell_Terrain() !== null) {
      return MOVE_NO
    }

    /*
    **	If the cell is out and out impassable because of underlying terrain, then
    **	return this immutable fact.
    */
    if (Ground[cellptr.Land_Type()]!.Cost[this.Type_Class().Speed] === 0) {
      return MOVE_NO
    }

    /*
    **	If some allied object has reserved the cell, then consider the cell
    **	as blocked by a moving object.
    */
    if (cellptr.Flag) {
      if (cellptr.Flag & OCCUPY_BUILDING) {
        return MOVE_NO
      }

      const techno = cellptr.Cell_Techno()
      if (techno !== null && techno.Cloak === CLOAKED && !Houses.Raw_Ptr(this.House).Is_Ally_Object(techno)) {
        return MOVE_CLOAK
      }

      /*
      **	If reserved by a vehicle, then consider this blocked terrain.
      */
      if (cellptr.Flag & OCCUPY_VEHICLE) {
        retval = MOVE_MOVING_BLOCK
      }
    }

    /*
    **	Return with the most severe reason why this cell would be impassable.
    */
    return retval
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('VesselClass::Draw_It')
  }

  /** With `redraw` it is what the picture covers, and only decides what is drawn again. */
  override Overlap_List_Bool(redraw = false): readonly number[] {
    const dimensions = this.Type_Class().DimensionData as Rect[] | null
    if (this.Height === 0 && redraw && dimensions !== null) {
      const shapenum = this.Shape_Number()
      let rect: Rect
      if (Is_Valid(dimensions[shapenum]!)) {
        rect = dimensions[shapenum]!
      } else {
        rect = dimensions[shapenum] = Shape_Dimensions(this.Get_Image_Data(), shapenum) as Rect
      }

      if (this.IsSelected) {
        rect = Union(rect, { X: -32, Y: 32, Width: 64, Height: 64 })
      }

      return Coord_Spillage_List_Rect(this.Coord, rect, true)
    }

    // The C++ skips the first entry as if it were the object's own cell. In the list for this size it is the upper right corner instead.
    return Coord_Spillage_List(this.Coord, 56).slice(1)
  }

  override Desired_Load_Dir(passenger: ObjectClass | null, moveto: Ref<number>): number {
    // Here the C++ works out the direction of the passenger, and does not use it.

    /*
    **	Sweep through the adjacent cells in order to find the best candidate.
    */
    let bestdir = FACING_N
    let bestval = -1
    for (let face = FACING_N; face < FACING_COUNT; face++) {
      let value = 0
      const cellnum = Adjacent_Cell(Coord_Cell(this.Coord), face)

      /*
      **	Base the initial value of the potential cell according to whether the passenger is
      **	allowed to enter the cell. If it can't, then give such a negative value to the
      **	cell so that it is prevented from ever choosing that cell for load/unload.
      */
      if (passenger !== null) {
        value = passenger.Can_Enter_Cell(cellnum) === MOVE_OK || Coord_Cell(passenger.Coord) === cellnum ? 128 : -128
      } else {
        const cell = Map.Array[cellnum]!
        if (Ground[cell.Land_Type()]!.Cost[SPEED_FOOT] === 0 || cell.Flag & OCCUPY_BUILDING || cell.Flag & OCCUPY_VEHICLE || cell.Flag & OCCUPY_MONOLITH || (cell.Flag & 0x01F) === 0x01F) {
          value = -128
        } else {
          if (cell.Cell_Techno() && !Houses.Raw_Ptr(this.House).Is_Ally_Object(cell.Cell_Techno())) {
            value = -128
          } else {
            value = 128
          }
        }
      }

      /*
      **	If the value for the potential cell is greater than the last recorded potential
      **	value, then record this cell as the best candidate.
      */
      if (bestval === -1 || value > bestval) {
        bestval = value
        bestdir = face
      }
    }

    /*
    **	If a suitable direction was found, then return with the direction value.
    */
    moveto.Value = 0
    if (bestval > 0) {
      moveto.Value = Adjacent_Cell(Coord_Cell(this.Coord), bestdir)
      return _desired_to_actual[bestdir]!
    }
    return DIR_N
  }

  override Receive_Message(from: RadioClass | null, message: number, param: Ref<number>): number {
    const Class = this.Type_Class()

    switch (message) {
      /*
      **	Asks if the passenger can load on this transport.
      */
      case RADIO_CAN_LOAD:
        if (Class.Max_Passengers() === 0 || from === null || !Houses.Raw_Ptr(this.House).Is_Ally_Housestype(from.Owner())) return RADIO_STATIC
        if (this.Cargo.How_Many() < Class.Max_Passengers()) {
          if (this.Vessel_Type() === VESSEL_CARRIER && from.What_Am_I() === RTTI_AIRCRAFT) {
            return RADIO_ROGER
          }
          /*
          ** Before saying "Sure, come on board", make sure we're adjacent to
          ** the shore.
          */
          const cell = { Value: 0 }
          this.Desired_Load_Dir(from, cell)
          if (cell.Value) {
            return RADIO_ROGER
          }
        }
        return RADIO_NEGATIVE

      /*
      **	This message is sent by the passenger when it determines that it has
      **	entered the transport.
      */
      case RADIO_IM_IN:
        if (this.Vessel_Type() !== VESSEL_CARRIER) {
          if (this.Cargo.How_Many() === Class.Max_Passengers()) {
            this.LST_Close_Door()
          } else {
            this.DoorShutCountDown.Set(TICKS_PER_SECOND)
          }
        }
        return RADIO_ATTACH

      /*
      **	Docking maintenance message received. Check to see if new orders should be given
      **	to the impatient unit.
      */
      case RADIO_DOCKING:
        /*
        **	If this transport is moving, then always abort the docking request.
        */
        if (this.IsDriving || Target_Legal(this.NavCom)) {
          return RADIO_NEGATIVE
        }

        /*
        **	Check for the case of a docking message arriving from a unit that does not
        **	have formal radio contact established. This might be a unit that is standing
        **	by. If this transport is free to proceed with normal docking operation, then
        **	establish formal contact now. If the transport is completely full, then break
        **	off contact. In all other cases, just tell the pending unit to stand by.
        */
        if (this.Contact_With_Whom() !== from) {
          /*
          **	Can't ever load up so tell the passenger to bug off.
          */
          if (this.Cargo.How_Many() >= Class.Max_Passengers()) {
            return RADIO_NEGATIVE
          }

          /*
          **	Establish contact and let the loading process proceed normally.
          */
          if (!this.In_Radio_Contact()) {
            param.Value = TARGET_NONE
            this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, from)
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param)
            return RADIO_ROGER
          } else {
            /*
            **	This causes the potential passenger to think that all is ok and to
            **	hold on for a bit.
            */
            return RADIO_ROGER
          }
        }

        if (Class.Max_Passengers() > 0 && this.Vessel_Type() === VESSEL_TRANSPORT && this.Cargo.How_Many() < Class.Max_Passengers()) {
          super.Receive_Message(from, message, param)

          if (!this.IsDriving && !this.IsRotating) {
            /*
            **	If the potential passenger needs someplace to go, then figure out a good
            **	spot and tell it to go.
            */
            if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_NEED_TO_MOVE, from) === RADIO_ROGER) {
              const cell = { Value: 0 }
              this.Desired_Load_Dir(from as ObjectClass, cell)

              /*
              **	If no adjacent free cells are detected, then passenger loading
              **	cannot occur. Break radio contact.
              */
              if (cell.Value === 0) {
                this.Transmit_Message_Radiomessagetype_Radio(RADIO_OVER_OUT, from)
              } else {
                param.Value = As_Target_Cell(cell.Value)

                /*
                **	If it is now facing the correct direction, then open the
                **	transport doors. Close the doors if the transport is full or needs
                **	to rotate.
                */
                if (!this.Door.Is_Door_Open()) {
                  this.LST_Open_Door()
                }

                /*
                **	Tell the potential passenger where it should go. If the passenger is
                **	already at the staging location, then tell it to move onto the transport
                **	directly.
                */
                if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param, from) === RADIO_YEA_NOW_WHAT) {
                  if (this.Door.Is_Door_Open()) {
                    param.Value = this.As_Target()
                    this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
                    if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param, from) !== RADIO_ROGER) {
                      this.Transmit_Message_Radiomessagetype_Radio(RADIO_OVER_OUT, from)
                    } else {
                      this.Contact_With_Whom()!.Unselect()
                    }
                  }
                }
              }
            }
          }
          return RADIO_ROGER
        }
        if (Class.Max_Passengers() > 0 && this.Vessel_Type() === VESSEL_CARRIER && this.Cargo.How_Many() < Class.Max_Passengers()) {
          TechnoClass.prototype.Receive_Message.call(this, from, message, param)
          /*
          **	Establish contact with the object if this building isn't already in contact
          **	with another.
          */
          if (!this.In_Radio_Contact()) {
            this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, from)
          }
          if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER) {
            param.Value = this.As_Target()
            if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param) === RADIO_YEA_NOW_WHAT) {
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
            }
          }
          return RADIO_ROGER
        }
        break

      /*
      **	When this message is received, it means that the other object
      **	has already turned its radio off. Turn this radio off as well.
      */
      case RADIO_OVER_OUT:
        if (this.Mission === MISSION_RETURN) {
          this.Assign_Mission(MISSION_GUARD)
        }
        super.Receive_Message(from, message, param)
        return RADIO_ROGER
    }
    return super.Receive_Message(from, message, param)
  }

  override AI(): void {
    if (this.Mission === MISSION_NONE && this.MissionQueue === MISSION_NONE) {
      this.Enter_Idle_Mode()
    }

    /*
    **	HACK ALERT:
    **	If the ship finds itself in a hunt order but it has no weapons, then tell it
    **	to sail off the map instead.
    */
    if (this.Mission === MISSION_HUNT && !this.Is_Weapon_Equipped()) {
      this.Assign_Mission(MISSION_RETREAT)
    }

    /*
    **	Act on new orders if the unit is at a good position to do so.
    */
    if (!this.IsDriving && this.Door.Is_Door_Closed()) {
      this.Commence()
    }

    if (Map.In_View(Coord_Cell(this.Center_Coord())) && this.Visual_Character() !== VISUAL_HIDDEN && this.Visual_Character() !== VISUAL_NORMAL) {
      this.Mark(MARK_CHANGE)
    }

    // Re-stock the ammo of any on-board helicopters on an aircraft carrier.
    if (this.Vessel_Type() === VESSEL_CARRIER && this.Cargo.How_Many()) {
      if (this.MoebiusCountDown.Value() === 0) {
        this.MoebiusCountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.ReloadRate))
        let obj: ObjectClass | null = this.Cargo.Attached_Object()
        while (obj) {
          const bogus = { Value: 0 }
          obj.Receive_Message(this, RADIO_RELOAD, bogus)
          obj = obj.Next
        }
      }
    }

    /*
    **	Process base class AI routine. If as a result of this, the vessel gets
    **	destroyed, then detect this fact and bail early.
    */
    super.AI()
    if (!this.IsActive) {
      return
    }

    /*
    **	Handle body and turret rotation.
    */
    this.Rotation_AI()

    /*
    **	Handle any combat processing required.
    */
    this.Combat_AI()

    /*
    **	Delete this unit if it finds itself off the edge of the map and it is in
    **	guard or other static mission mode.
    */
    if (this.Edge_Of_World_AI()) {
      return
    }

    if (this.Type_Class().Max_Passengers() > 0) {
      /*
      **	Double check that there is a passenger that is trying to load or unload.
      **	If not, then close the door.
      */
      if (!this.Door.Is_Door_Closed() && this.Mission !== MISSION_UNLOAD && this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TRYING_TO_LOAD) !== RADIO_ROGER && this.DoorShutCountDown.Value() === 0) {
        this.LST_Close_Door()
      }
    }

    /*
    **	Don't start a new mission unless the vehicle is in the center of
    **	a cell (not driving) and the door (if any) is closed.
    */
    if (!this.IsDriving && this.Door.Is_Door_Closed()) {
      this.Commence()
    }

    /*
    ** Do a step of repair here, if appropriate.
    */
    this.Repair_AI()
  }

  override Per_Cell_Process(why: number): void {
    if (why === PCP_END) {
      /*
      **	The unit performs looking around at this time. If the
      **	unit moved further than one square during the last track
      **	move, don't do an incremental look. Do a full look around
      **	instead.
      */
      this.Look(!this.IsPlanningToLook)
      this.IsPlanningToLook = false

      if (this.IsToSelfRepair) {
        for (let face = FACING_N; face < FACING_COUNT; face++) {
          const cell = Coord_Cell(Adjacent_Coord(this.Center_Coord(), face))
          const whom = Map.Array[cell]!.Cell_Building()
          if (whom !== null && (BuildingTypes.Raw_Ptr(whom.Class).Type === STRUCT_SHIP_YARD || BuildingTypes.Raw_Ptr(whom.Class).Type === STRUCT_SUB_PEN)) {
            if (this.IsOwnedByPlayer) Speak(VOX_REPAIRING)
            this.IsSelfRepairing = true
            this.IsToSelfRepair = false
            break
          }
        }
      }

      /*
      **	If this is a loaner unit and is is off the edge of the
      **	map, then it gets eliminated.
      */
      if (this.Edge_Of_World_AI()) {
        return
      }
    }

    if (this.IsActive) {
      super.Per_Cell_Process(why)
    }
  }

  override Assign_Destination(target: number): void {
    /*
    **	Abort early if there is anything wrong with the parameters
    **	or the unit already is assigned the specified destination.
    */
    if (target === this.NavCom) return

    /*
    **	Transport vehicles must tell all passengers that are about to load, that they
    **	cannot proceed. This is accomplished with a radio message to this effect.
    */
    if (this.In_Radio_Contact() && this.Type_Class().Max_Passengers() > 0 && (this.Contact_With_Whom()!.Is_Infantry() || this.Contact_With_Whom()!.What_Am_I() === RTTI_UNIT)) {
      const param = { Value: TARGET_NONE }
      this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param) // should stop objects heading toward this transport.
      this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
      if (!this.Door.Is_Door_Closed()) {
        this.LST_Close_Door()
      }
    }

    if (!this.Door.Is_Door_Closed()) {
      this.LST_Close_Door()
    }

    super.Assign_Destination(target)
  }

  /**
   * VESSEL.H gives `forced` the type int and the base classes bool. In Electronic Arts' release that is the same type (`typedef int bool`
   * in FUNCTION.H), so this overrides the function of the base classes. With a compiler that has a bool of its own it does not, and ships never die.
   */
  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced = false): number {
    let res = RESULT_NONE

    /*
    **	In order for a this to be damaged, it must either be a unit
    **	with a crew or a sandworm.
    */
    res = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)

    if (res === RESULT_DESTROYED) {
      this.Death_Announcement(source)
      if (this.Type_Class().Explosion !== ANIM_NONE) {
        const anim = this.Type_Class().Explosion

        AnimClass.New(anim, this.Coord)

        /*
        **	Very strong units that have an explosion will also rock the
        **	screen when they are destroyed.
        */
        if (this.Type_Class().MaxStrength > 400) {
          Shake_The_Screen((this.Type_Class().MaxStrength / 150) | 0)
        }
      }

      /*
      **	Possibly have the crew member run away.
      */
      this.Mark(MARK_UP)
      while (this.Cargo.Is_Something_Attached()) {
        const object = this.Cargo.Detach_Object()!

        /*
        **	Only infantry can run from a destroyed vehicle. Even then, it is not a sure
        **	thing.
        */
        object.Record_The_Kill(source)
        object.Delete()
      }

      /*
      **	Finally, delete the vehicle.
      */
      this.Delete()
    } else {
      /*
      **	When damaged and below half strength, start smoking if
      **	it isn't already smoking (and it's not a submarine).
      */
      if (this.Health_Ratio() <= Rule.ConditionYellow && !this.IsAnimAttached && this.Vessel_Type() !== VESSEL_SS && this.Vessel_Type() !== VESSEL_MISSILESUB) {
        const anim = AnimClass.New(ANIM_SMOKE_M, Coord_Add(this.Coord, XYP_Coord(0, -8)))
        if (anim !== null) anim.Attach_To(this)
      }
    }
    return res
  }

  override Can_Fire(target: number, which = 0): number {
    if (this.Vessel_Type() === VESSEL_CARRIER) {
      if (!this.Cargo.How_Many() || this.Arm.Value() !== 0) {
        return FIRE_REARM
      } else {
        return FIRE_OK
      }
    }
    const fire = super.Can_Fire(target, which)
    if (fire === FIRE_OK || fire === FIRE_CLOAKED) {
      const Class = this.Type_Class()
      const weapon = which === 0 ? Class.PrimaryWeapon! : Class.SecondaryWeapon!
      const bullet = weapon.Bullet!

      /*
      **	Ensure that a torpedo will never be fired upon a non naval target.
      ** Unless that non-naval target is a naval building (sub pen/ship yard)
      */
      let isseatarget = Is_Target_Vessel(target)
      let isbridgetarget = false
      if (bullet.IsSubSurface) {
        isbridgetarget = Is_Target_Cell(target) // enable shooting at bridges
        isseatarget ||= isbridgetarget
      }
      const bldg = As_Building(target)
      if (bldg !== null && BuildingTypes.Raw_Ptr(bldg.Class).Speed === SPEED_FLOAT) {
        isseatarget = true
      }

      const dir = this.Direction_Target(target) // The facing to impart upon the projectile.

      if (bullet.IsSubSurface) {
        if (!isseatarget && Is_Target_Object(target)) {
          return FIRE_CANT
        }

        /*
        ** If it's a torpedo, let's check line-of-sight to make sure that
        ** there's only water squares between us and the target.
        */
        const obj = As_Object(target)
        let coord = this.Center_Coord()
        if (obj !== null) {
          let totaldist = Distance(coord, obj.Center_Coord())
          while (totaldist > CELL_LEPTON_W) {
            coord = Coord_Move(coord, dir, CELL_LEPTON_W)
            if (Map.Array[Coord_Cell(coord)]!.Land_Type() !== LAND_WATER) {
              if (!isbridgetarget) {
                return FIRE_RANGE
              }
            }

            /*
            ** Check for friendly boats in the way.
            */
            const tech = Map.Array[Coord_Cell(coord)]!.Cell_Techno()
            if (tech !== null && tech !== this && Houses.Raw_Ptr(this.House).Is_Ally_Object(tech)) {
              return FIRE_RANGE
            }
            totaldist -= CELL_LEPTON_W
          }
        }
      }

      /*
      **	Depth charges are only good against submarines.
      */
      if (bullet.IsAntiSub) {
        if (!isseatarget) {
          return FIRE_CANT
        } else {
          if (Is_Target_Vessel(target) && As_Vessel(target)!.Vessel_Type() !== VESSEL_SS && As_Vessel(target)!.Vessel_Type() !== VESSEL_MISSILESUB) {
            if (!Is_Target_Vessel(target) || !bullet.IsSubSurface) {
              return FIRE_CANT
            }
          }
        }
      } else {
        if (Is_Target_Vessel(target) && (As_Vessel(target)!.Vessel_Type() === VESSEL_SS || As_Vessel(target)!.Vessel_Type() === VESSEL_MISSILESUB)) {
          return FIRE_CANT
        }
      }

      /*
      **	If this unit cannot fire while moving, then bail.
      */
      if (!Class.IsTurretEquipped && Target_Legal(this.NavCom)) {
        return FIRE_MOVING
      }

      /*
      **	If the turret is rotating and the projectile isn't a homing type, then
      **	firing must be delayed until the rotation stops.
      */
      if (!this.IsFiring && this.IsRotating && bullet.ROT === 0) {
        return FIRE_ROTATING
      }

      /*
      **	Determine if the turret facing isn't too far off of facing the target.
      */
      let diff
      if (Class.IsTurretEquipped) {
        diff = this.SecondaryFacing.Difference(dir)
      } else {
        diff = this.PrimaryFacing.Difference(dir)
      }
      diff = Math.abs(diff)

      if (bullet.ROT !== 0) {
        diff >>= 2
      }
      if (diff > 8) {
        return FIRE_FACING
      }
    }
    return fire
  }

  override Enter_Idle_Mode(_initial = false): void {
    let order = MISSION_GUARD

    /*
    **	A movement mission without a NavCom would be pointless to have a radio contact since
    **	no radio coordination occurs on a just a simple movement mission.
    */
    if (this.Mission === MISSION_MOVE && !Target_Legal(this.NavCom)) {
      this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
    }

    this.Handle_Navigation_List()
    if (Target_Legal(this.NavCom)) {
      order = MISSION_MOVE
    } else {
      if (this.Type_Class().PrimaryWeapon === null) {
        if (this.IsALoaner && this.Type_Class().Max_Passengers() > 0 && this.Cargo.Is_Something_Attached() && this.Team === -1) {
          order = MISSION_UNLOAD
        } else {
          order = MISSION_GUARD
          this.Assign_Target(TARGET_NONE)
          this.Assign_Destination(TARGET_NONE)
        }
      } else {
        if (this.Mission === MISSION_GUARD || this.Mission === MISSION_GUARD_AREA || (this.Mission !== MISSION_NONE && (MissionControl[this.Mission]!.IsParalyzed || MissionControl[this.Mission]!.IsZombie))) {
          return
        }

        if (Houses.Raw_Ptr(this.House).IsHuman || this.Team !== -1) {
          order = MISSION_GUARD
        } else {
          if (Houses.Raw_Ptr(this.House).IQ < Rule.IQGuardArea) {
            order = MISSION_GUARD
          } else {
            order = MISSION_GUARD_AREA
          }
        }
      }
    }
    this.Assign_Mission(order)
  }

  override What_Action_Object(object: ObjectClass | null): number {
    let action = super.What_Action_Object(object)

    if (action === ACTION_SELF) {
      if (this.Type_Class().Max_Passengers() === 0 || !this.Cargo.How_Many()) {
        action = ACTION_NONE
      } else {
        // check to see if the transporter can unload.
        let found = false
        if (this.Vessel_Type() !== VESSEL_CARRIER) {
          for (let face = FACING_N; face < FACING_COUNT && !found; face++) {
            const cellnum = Adjacent_Cell(Coord_Cell(this.Coord), face)
            const cell = Map.Array[cellnum]!
            if ((Map.In_Radar(cellnum) && Ground[cell.Land_Type()]!.Cost[SPEED_FOOT] === 0) || cell.Flag & OCCUPY_BUILDING || cell.Flag & OCCUPY_VEHICLE || cell.Flag & OCCUPY_MONOLITH || (cell.Flag & 0x01F) === 0x01F) {
              continue
            } else {
              found = true
            }
          }
        }
        if (!found) {
          action = ACTION_NONE
        }
      }
    }

    /*
    **	Special return to friendly repair factory action.
    */
    if (Houses.Raw_Ptr(this.House).IsPlayerControl && action === ACTION_SELECT && object!.What_Am_I() === RTTI_BUILDING) {
      const building = object as BuildingClass

      if (BuildingTypes.Raw_Ptr(building.Class).ToBuild === RTTI_VESSELTYPE && Houses.Raw_Ptr(building.House).Is_Ally_Object(this)) {
        action = ACTION_ENTER
      }
    }
    if (action === ACTION_ATTACK && object!.What_Am_I() === RTTI_VESSEL && (this.Vessel_Type() === VESSEL_MISSILESUB || this.Vessel_Type() === VESSEL_CA)) {
      action = ACTION_NOMOVE
    }
    /*
    **	If it doesn't know what to do with the object, then just
    **	say it can't move there.
    */
    if (action === ACTION_NONE) action = ACTION_NOMOVE

    return action
  }

  override What_Action_Cell(cell: number): number {
    const action = super.What_Action_Cell(cell)
    if (action === ACTION_NOMOVE && Map.Array[cell]!.Land_Type() === LAND_BEACH) {
      return ACTION_MOVE
    }

    const weapon = this.Type_Class().PrimaryWeapon
    if (action === ACTION_NOMOVE && weapon !== null && weapon.Bullet!.IsSubSurface && Map.Array[cell]!.Is_Bridge_Here()) {
      return ACTION_ATTACK
    }
    return action
  }

  override Active_Click_With_Actiontype_Cell(action: number, cell: number): void {
    super.Active_Click_With_Actiontype_Cell(action, cell)
  }

  /** The order given is not looked at: it is worked out anew. */
  override Active_Click_With_Actiontype_Object(action: number, object: ObjectClass | null): void {
    action = this.What_Action_Object(object)
    switch (action) {
      case ACTION_ENTER:
        action = ACTION_MOVE
        break

      default:
        break
    }

    super.Active_Click_With_Actiontype_Object(action, object)
  }

  override Greatest_Threat(threat: number): number {
    const Class = this.Type_Class()
    if (this.Vessel_Type() === VESSEL_SS) {
      threat = threat & (THREAT_RANGE | THREAT_AREA)
      threat = threat | THREAT_BOATS

      //BG: get subs to attack buildings also.
      threat = threat | THREAT_BUILDINGS
      threat = threat | THREAT_FACTORIES
    } else {
      if ((threat & (THREAT_GROUND | THREAT_POWER | THREAT_FACTORIES | THREAT_TIBERIUM | THREAT_BASE_DEFENSE | THREAT_BOATS)) === 0) {
        if (Class.PrimaryWeapon !== null) {
          threat = threat | Class.PrimaryWeapon.Allowed_Threats()
        }

        if (Class.SecondaryWeapon !== null) {
          threat = threat | Class.SecondaryWeapon.Allowed_Threats()
        }
      }

      // Cruisers can never hit infantry anyway, so take 'em out of the list
      // of possible targets.
      if (this.Vessel_Type() === VESSEL_CA) {
        threat = threat & ~THREAT_INFANTRY
      }
    }
    if (this.Vessel_Type() === VESSEL_CARRIER) {
      return TARGET_NONE
    }
    return super.Greatest_Threat(threat)
  }

  override Is_Allowed_To_Recloak(): boolean {
    return this.PulseCountDown.Value() === 0
  }

  override Fire_At(target: number, which = 0): BulletClass | null {
    if (this.Vessel_Type() === VESSEL_CARRIER) {
      this.Arm.Set(G.CarrierLaunchDelay)
      const passenger = this.Cargo.Detach_Object()
      if (passenger !== null) {
        G.ScenarioInit++
        passenger.Unlimbo(this.Center_Coord())
        G.ScenarioInit--
        passenger.Assign_Mission(MISSION_ATTACK)
        passenger.Assign_Target(this.TarCom)
        passenger.Commence()
        // If we've launched our last aircraft, discontinue attacking.
        if (!this.Cargo.How_Many()) this.Assign_Target(TARGET_NONE)
      }
    } else {
      return super.Fire_At(target, which)
    }
    return null
  }

  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(VesselClass.INI_Name())
    for (let index = 0; index < len; index++) {
      const entry = ini.Get_Entry(VesselClass.INI_Name(), index)

      const strtok = Tokens(ini.Get_String(VesselClass.INI_Name(), entry, null, 128))
      const inhouse = HouseTypeClass.From_Name(strtok(','))
      if (inhouse !== HOUSE_NONE) {
        const classid = VesselTypeClass.From_Name(strtok(','))

        if (classid !== VESSEL_NONE) {
          const vessel = VesselClass.New(classid, inhouse)
          if (vessel !== null) {
            /*
            **	Read the raw data.
            */
            const strength = atoi(strtok(',\r\n'))

            const cell = (atoi(strtok(',\r\n')) << 16) >> 16

            const coord = Cell_Coord(cell)

            const dir = atoi(strtok(',\r\n')) & 0xFF
            const mission = MissionClass.Mission_From_Name(strtok(',\n\r'))

            vessel.Trigger = -1
            const tp = TriggerTypeClass.From_Name(strtok(',\r\n'))
            if (tp !== null) {
              const tt = Find_Or_Make(tp)
              if (tt !== null) {
                tt.AttachCount++
                vessel.Trigger = tt.ID
              }
            }

            const maxstrength = vessel.Type_Class().MaxStrength
            if (vessel.Unlimbo(coord, dir)) {
              vessel.Strength = (Int_Times_Fixed(maxstrength, fixed(strength, 256)) << 16) >> 16
              if (vessel.Strength > maxstrength - 3) vessel.Strength = (maxstrength << 16) >> 16
              if (Session.Type === GAME_NORMAL || Houses.Raw_Ptr(vessel.House).IsHuman) {
                vessel.Assign_Mission(mission)
                vessel.Commence()
              } else {
                vessel.Enter_Idle_Mode()
              }
            } else {
              /*
              **	If the vessel could not be unlimboed, then this is a catastrophic error
              **	condition. Delete the vessel.
              */
              vessel.Delete()
            }
          }
        }
      }
    }
  }

  static INI_Name(): string {
    return 'SHIPS'
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Vessels.Avail() first. */
  static New(classid: number, house: number): VesselClass | null {
    const object = Vessels.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Vessel(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Vessel()
    this.IsActive = false
    Vessels.Free(this)
  }

  Construct_Vessel(classid: number, house: number): void {
    this.Construct_Drive(RTTI_VESSEL, Vessels.ID(this), house)
    this.Class = VesselTypes.Ptr(classid).ID
    this.IsToSelfRepair = false
    this.IsSelfRepairing = false
    this.DoorShutCountDown.Set(0)
    this.PulseCountDown.Set(0)
    this.SecondaryFacing.CurrentFacing = this.PrimaryFacing.CurrentFacing
    this.SecondaryFacing.DesiredFacing = this.PrimaryFacing.DesiredFacing

    const Class = this.Type_Class()
    Houses.Raw_Ptr(this.House).Tracking_Add(this)

    /*
    **	The ammo member is actually part of the techno class, but must be initialized
    **	manually here because this is where we first have access to the class pointer.
    */
    this.Ammo = Class.MaxAmmo

    /*
    **	For two shooters, clear out the second shot flag -- it will be set the first time
    **	the object fires. For non two shooters, set the flag since it will never be cleared
    **	and the second shot flag tells the system that normal rearm times apply -- this is
    **	what is desired for non two shooters.
    */
    this.IsSecondShot = !Class.Is_Two_Shooter()
    this.Strength = (Class.MaxStrength << 16) >> 16

    /*
    **	The techno class cloakabilty flag is set according to the type
    **	class cloakability flag.
    */
    this.IsCloakable = Class.IsCloakable
  }

  Destruct_Vessel(): void {
    if (G.GameActive && this.Class !== -1) {
      /*
      **	Remove this member from any team it may be associated with. This must occur at the
      **	top most level of the inheritance hierarchy because it may call virtual functions.
      */
      if (this.Team !== -1) {
        Teams.Raw_Ptr(this.Team).Remove(this)
        this.Team = -1
      }

      Houses.Raw_Ptr(this.House).Tracking_Remove(this)

      /*
      **	If there are any cargo members, delete them.
      */
      while (this.Cargo.Is_Something_Attached()) {
        this.Cargo.Detach_Object()!.Delete()
      }

      this.Limbo()
    }
    this.ID = -1
    this.Destruct_Drive()
  }
}
