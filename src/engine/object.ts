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

// Translated to TypeScript and changed: OBJECT.CPP and its header. ObjectTypeClass of OBJECT.CPP is in type.ts.

import {
  AbstractClass, ACTION_NONE, Adjacent_Coord, ANIM_PARA_BOMB, ANIM_PARACHUTE, AnimClass, As_Object, Coord_Add, Coord_Cell, Coord_Move, CurrentObject, Detach_This_From_All, DIR_N, DIR_S, FACING_NONE, fixed, FLIGHT_LEVEL, G, GAME_NORMAL, HOUSE_NONE, HouseClass, HOUSEF_ALLIES, HOUSEF_OTHERS, HOUSEF_SOVIET, Houses, HouseTypes, InfantryTypes, Is_Target_Trigger, LAYER_GROUND, LAYER_NONE, LAYER_TOP, Logic, Map, MARK_CHANGE, MARK_CHANGE_REDRAW, MARK_DOWN, MARK_OVERLAP_DOWN, MARK_OVERLAP_UP, MARK_UP, MISSION_NONE, Modify_Damage, MOVE_OK, PCP_END, RADIO_REDRAW, RADIO_ROGER, RADIO_STATIC, RESULT_DESTROYED, RESULT_HALF, RESULT_LIGHT, RESULT_MAJOR, RESULT_NONE, RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_BULLET, RTTI_INFANTRY, RTTI_UNIT, RTTI_VESSEL, Rule, Session, Shorten_Attached_Anims, TEVENT_ATTACKED, Triggers, Unselect_All, WINDOW_TACTICAL, XY_Coord,
  type BuildingClass, type CCPtr, type InfantryClass, type LayerClass, type ObjectTypeClass, type RadioClass, type Ref, type TechnoClass, type TechnoTypeClass, type TriggerClass,
} from './all.ts'

/** LogicClass is a LayerClass in C++. Once logic.ts says so too, this can be plain Logic. */
const Logic_Layer = (): LayerClass<ObjectClass> => Logic as unknown as LayerClass<ObjectClass>

/** Every object that can be on the map. */
export class ObjectClass extends AbstractClass {
  /** Placed down on the map. */
  IsDown: boolean = false
  /** On the list of objects that an explosion is about to damage, so that it comes on it only once. */
  IsToDamage: boolean = false
  /** To be drawn. */
  IsToDisplay: boolean = false
  /** Not in the game at the moment, such as a passenger. */
  IsInLimbo: boolean = false
  IsSelected: boolean = false
  IsAnimAttached: boolean = false
  IsFalling: boolean = false
  /** What a falling object adds to its height in each tick. */
  Riser: number = 0
  /** The next object in the same cell. */
  Next: ObjectClass | null = null
  Trigger: CCPtr = -1
  /** 16 bits with a sign. */
  Strength: number = 0

  static Init(): void {
    CurrentObject.length = 0
  }

  Is_Players_Army(): boolean {
    return false
  }

  Get_Image_Data(): unknown {
    return this.Class_Of().Get_Image_Data()
  }

  What_Action_Object(_object: ObjectClass | null): number {
    return ACTION_NONE
  }

  What_Action_Cell(_cell: number): number {
    return ACTION_NONE
  }

  In_Which_Layer(): number {
    if (this.Height < FLIGHT_LEVEL - ((FLIGHT_LEVEL / 3) | 0)) {
      return LAYER_GROUND
    }
    return LAYER_TOP
  }

  Is_Infantry(): boolean {
    return this.RTTI === RTTI_INFANTRY
  }

  Is_Foot(): boolean {
    return this.RTTI === RTTI_INFANTRY || this.RTTI === RTTI_UNIT || this.RTTI === RTTI_VESSEL || this.RTTI === RTTI_AIRCRAFT
  }

  Is_Techno(): boolean {
    return this.RTTI === RTTI_BUILDING || this.RTTI === RTTI_UNIT || this.RTTI === RTTI_INFANTRY || this.RTTI === RTTI_VESSEL || this.RTTI === RTTI_AIRCRAFT
  }

  Get_Ownable(): number {
    return HOUSEF_ALLIES | HOUSEF_SOVIET | HOUSEF_OTHERS
  }

  Class_Of(): ObjectTypeClass {
    throw new Error('ObjectClass::Class_Of is pure virtual')
  }

  override Name(): string {
    return this.Class_Of().Name()
  }

  Full_Name(): number {
    return this.Class_Of().Full_Name()
  }

  Can_Repair(): boolean {
    return false
  }

  Can_Demolish(): boolean {
    return false
  }

  Can_Player_Fire(): boolean {
    return false
  }

  Can_Player_Move(): boolean {
    return false
  }

  Docking_Coord(): number {
    return this.Center_Coord()
  }

  override Target_Coord(): number {
    return Coord_Add(XY_Coord(0, -this.Height), this.Center_Coord())
  }

  override Center_Coord(): number {
    return this.Coord
  }

  Render_Coord(): number {
    return this.Center_Coord()
  }

  Sort_Y(): number {
    return this.Coord
  }

  Fire_Coord(_which: number): number {
    return this.Coord
  }

  Exit_Coord(): number {
    return this.Center_Coord()
  }

  Limbo(): boolean {
    if (G.GameActive && !this.IsInLimbo) {
      this.Unselect()
      this.Detach_All()
      this.Mark(MARK_UP)

      /*
      **	Remove the object from the appropriate display list.
      */
      Map.Remove(this, this.In_Which_Layer())

      /*
      **	Remove the object from the logic processing list.
      */
      if (this.Class_Of().IsSentient) {
        Logic_Layer().Delete(this)
      }

      this.Hidden()
      this.IsInLimbo = true
      this.IsToDisplay = false
      return true
    }
    return false
  }

  Unlimbo(coord: number, _facing: number = DIR_N): boolean {
    if (G.GameActive && this.IsInLimbo && !this.IsDown) {
      if (G.ScenarioInit || this.Can_Enter_Cell(Coord_Cell(coord), FACING_NONE) === MOVE_OK) {
        this.IsInLimbo = false
        this.IsToDisplay = false
        this.Coord = this.Class_Of().Coord_Fixup(coord)

        if (this.Mark(MARK_DOWN)) {
          if (this.IsActive) {
            /*
            **	Add the object to the appropriate map layer. This layer is used
            **	for rendering purposes.
            */
            if (this.In_Which_Layer() !== LAYER_NONE) {
              Map.Submit(this, this.In_Which_Layer())
            }

            if (this.Class_Of().IsSentient) {
              Logic_Layer().Submit(this)
            }
          }
          return true
        }
      }
    }
    return false
  }

  Detach_Target_Bool(target: number, _all: boolean = true): void {
    if (this.Trigger !== -1 && Is_Target_Trigger(target) && Triggers.Deref(this.Trigger)!.As_Target() === target) {
      this.Attach_Trigger(null)
    }
  }

  Detach_All(all: boolean = true): void {
    /*
    **	Unselect this object if it was selected.
    */
    if (all || this.Owner() !== HouseTypes.Deref(G.PlayerPtr!.Class)!.House) {
      this.Unselect()
    }

    Map.Detach_Object(this)

    /*
    **	Remove from targeting computers.
    */
    Detach_This_From_All(this.As_Target(), all)
  }

  Record_The_Kill(_source: TechnoClass | null): void {}

  Paradrop(coord: number): boolean {
    this.Height = FLIGHT_LEVEL
    this.IsFalling = true
    if (this.Unlimbo(coord, DIR_S)) {
      let anim: AnimClass | null = null

      if (this.What_Am_I() === RTTI_BULLET) {
        anim = AnimClass.New(ANIM_PARA_BOMB, Coord_Move(this.Center_Coord(), DIR_N, 0x0030 + this.Height))
      } else {
        anim = AnimClass.New(ANIM_PARACHUTE, Coord_Move(this.Center_Coord(), DIR_N, 0x0030 + this.Height))
      }

      /*
      **	If the animation was created, then attach it to this object.
      */
      if (anim !== null) {
        anim.Attach_To(this)
      }
      return true
    }
    return false
  }

  Attach_Trigger(trigger: TriggerClass | null): boolean {
    if (this.Trigger !== -1) {
      const tptr = Triggers.Deref(this.Trigger)!
      tptr.AttachCount--
      this.Trigger = -1
    }

    if (trigger) {
      this.Trigger = Triggers.ID(trigger)
      trigger.AttachCount++
      return true
    }
    return false
  }

  Do_Shimmer(): void {}

  Exit_Object(_object: TechnoClass | null): number {
    return 0
  }

  Render(forced: boolean): boolean {
    const x = { Value: 0 }
    const y = { Value: 0 }
    const coord = this.Render_Coord()

    if (G.Debug_Map || G.Debug_Unshroud || ((forced || this.IsToDisplay) && this.IsDown && !this.IsInLimbo)) {
      this.IsToDisplay = false

      if (Map.Coord_To_Pixel(coord, x, y)) {
        /*
        **	Draw the object itself
        */
        this.Draw_It(x.Value, y.Value, WINDOW_TACTICAL)

        return true
      }
    }
    return false
  }

  Occupy_List(placement: boolean = false): readonly number[] {
    return this.Class_Of().Occupy_List(placement)
  }

  Overlap_List_Bool(_redraw: boolean = false): readonly number[] {
    return this.Class_Of().Overlap_List_Void()
  }

  Health_Ratio(): fixed {
    return fixed(this.Strength, this.Class_Of().MaxStrength)
  }

  Draw_It(_x: number, _y: number, _window: number): void {
    throw new Error('ObjectClass::Draw_It is pure virtual')
  }

  Hidden(): void {}

  Look(_incremental: boolean = false): void {}

  Mark(mark: number = MARK_CHANGE): boolean {
    if (!this.IsInLimbo && this.IsActive) {
      /*
      **	A mark for change is always successful UNLESS the object
      **	is not placed down or has already been flagged as changed
      **	this game frame.
      */
      if (mark === MARK_CHANGE || mark === MARK_CHANGE_REDRAW) {
        if (this.IsToDisplay && mark !== MARK_CHANGE_REDRAW) return false
        if (this.IsDown) {
          this.Mark_For_Redraw()
          return true
        }
        return false
      }

      /*
      ** Handle adding or removing the object in the cells' overlap lists
      */
      if (mark === MARK_OVERLAP_UP) {
        if (this.IsDown) {
          if (this.Class_Of().IsFootprint) {
            Map.Overlap_Up(Coord_Cell(this.Coord), this)
          }
          this.Mark_For_Redraw()
          return true
        }
      }
      if (mark === MARK_OVERLAP_DOWN) {
        if (this.IsDown) {
          if (this.Class_Of().IsFootprint) {
            Map.Overlap_Down(Coord_Cell(this.Coord), this)
          }
          this.Mark_For_Redraw()
          return true
        }
      }

      /*
      ** It is important to know whether the object is a techno class
      ** or not to see if we have to adjust the regional threat ratings
      */
      let threat = 0
      let house: number = HOUSE_NONE
      let cell = 0
      let tech: TechnoClass | null
      if (this.Is_Techno()) {
        tech = this as unknown as TechnoClass
        threat = tech.Risk()
        house = tech.Owner()
        cell = Coord_Cell(this.Coord)
      } else {
        tech = null
      }

      /*
      **	Marking down is only successful if the object isn't already
      **	placed down.
      */
      if (mark === MARK_DOWN && !this.IsDown) {
        if (tech && Session.Type === GAME_NORMAL && this.In_Which_Layer() === LAYER_GROUND) {
          Map.Array[cell]!.Adjust_Threat(house, threat)
        }
        this.IsDown = true
        this.Mark_For_Redraw()
        return true
      }

      /*
      **	Lifting up is only successful if the object isn't already
      **	lifted up from the map.
      */
      if (mark === MARK_UP && this.IsDown) {
        if (tech && Session.Type === GAME_NORMAL && this.In_Which_Layer() === LAYER_GROUND) {
          Map.Array[cell]!.Adjust_Threat(house, -threat)
        }
        this.IsDown = false
        return true
      }
    }
    return false
  }

  Mark_For_Redraw(): void {
    if (!this.IsToDisplay) {
      this.IsToDisplay = true

      /*
      **	This tells the map rendering logic to "go through the motions" and call the
      **	rendering function. In the rendering function, it will sort out what gets
      **	rendered and what doesn't.
      */
      Map.Flag_To_Redraw(false)
    }
  }

  Active_Click_With_Actiontype_Object(_action: number, _object: ObjectClass | null): void {}

  Active_Click_With_Actiontype_Cell(_action: number, _cell: number): void {}

  Clicked_As_Target(_count: number = 7): void {}

  Select(): boolean {
    if (!G.Debug_Map && (this.IsSelected || !this.Class_Of().IsSelectable)) {
      return false
    }

    if (!G.Debug_Map && this.Can_Player_Move() && this.Is_Techno() && (this as unknown as TechnoClass).IsALoaner) {
      return false
    }

    /*
    **	Don't allow selection if the object is still in the air.
    */
    if (this.Height > 0 && (this.What_Am_I() === RTTI_UNIT || this.What_Am_I() === RTTI_VESSEL || this.What_Am_I() === RTTI_INFANTRY)) {
      return false
    }

    /*
    **	Don't allow selection of object when in building placement mode.
    */
    if (Map.PendingObject) {
      return false
    }

    /*
    **	If selecting an object of a different house than the player's, make sure that
    **	the entire selection list is cleared.
    */
    if (CurrentObject.length > 0) {
      const tryhptr = HouseClass.As_Pointer(this.Owner())!
      const oldhptr = HouseClass.As_Pointer(CurrentObject[0]!.Owner())!
      if (oldhptr.IsPlayerControl !== tryhptr.IsPlayerControl || !oldhptr.IsPlayerControl) {
        Unselect_All()
      }
    }
    if ((this.Class_Of() as TechnoTypeClass).IsLeader) {
      CurrentObject.unshift(this)
    } else {
      CurrentObject.push(this)
    }

    if (this.In_Which_Layer() === LAYER_GROUND) this.Mark(MARK_OVERLAP_UP)
    this.IsSelected = true
    if (this.In_Which_Layer() === LAYER_GROUND) this.Mark(MARK_OVERLAP_DOWN)
    return true
  }

  Unselect(): void {
    if (this.IsSelected) {
      const index = CurrentObject.indexOf(this)
      if (index !== -1) CurrentObject.splice(index, 1)
      if (this.In_Which_Layer() === LAYER_GROUND) this.Mark(MARK_OVERLAP_UP)
      this.IsSelected = false
      if (this.In_Which_Layer() === LAYER_GROUND) this.Mark(MARK_OVERLAP_DOWN)
    }
  }

  In_Range_Coordinate_Int(_coord: number, _which: number = 0): boolean {
    return false
  }

  Weapon_Range(_which: number = 0): number {
    return 0
  }

  Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced: boolean = false): number {
    let result = RESULT_NONE
    const oldstrength = this.Strength

    if (oldstrength && damage.Value !== 0 && (forced || !this.Class_Of().IsImmune)) {
      const maxstrength = this.Class_Of().MaxStrength

      /*
      **	Modify damage based on the warhead type and the armor of the object. This results
      **	in a reduced damage value, but never below 1 damage point.  Unless
      ** it's forced damage, in which case we want full damage.
      */
      if (!forced) {
        damage.Value = Modify_Damage(damage.Value, warhead, this.Class_Of().Armor, distance)

        /*
        **	Special hack to ensure that dogs only do damage to intended victim and no
        **	damage to others.
        */
        if (source && source.What_Am_I() === RTTI_INFANTRY && InfantryTypes.Deref((source as unknown as InfantryClass).Class)!.IsDog) {
          if (source.TarCom === this.As_Target()) {
            damage.Value = this.Strength
          } else {
            damage.Value = 0
          }
        }
      }
      if (damage.Value === 0) return RESULT_NONE

      /*
      ** Are we healing/repairing?  If so, add strength, but in
      ** any case, return that no damage was done.
      */
      if (damage.Value < 0) {
        if (this.What_Am_I() === RTTI_INFANTRY || this.What_Am_I() === RTTI_UNIT || this.What_Am_I() === RTTI_AIRCRAFT) {
          this.Clicked_As_Target(7)
          this.Strength = ((this.Strength - damage.Value) << 16) >> 16
          if (this.Strength > maxstrength) {
            this.Strength = (maxstrength << 16) >> 16
          }
        }
        return RESULT_NONE
      }

      /*
      **	At this point, we KNOW that at least light damage has occurred.
      */
      result = RESULT_LIGHT

      /*
      **	A non-fatal blow has occurred. Check to see if the object transitioned to below
      **	half strength or if it is now down to one hit point.
      */
      if (oldstrength > damage.Value) {
        if (oldstrength >= maxstrength >> 1 && oldstrength - damage.Value < maxstrength >> 1) {
          result = RESULT_HALF
        }
      } else {
        /*
        **	When an object is damaged to destruction, it will instead stop at one
        **	damage point. This will prolong the damage state as well as
        **	give greater satisfaction when it is finally destroyed.
        */
        damage.Value = oldstrength
      }

      /*
      **	Apply the damage to the object.
      */
      this.Strength = oldstrength - damage.Value

      /*
      **	Check to see if the object is majorly damaged or destroyed.
      */
      switch (this.Strength) {
        case 0:
          this.Record_The_Kill(source)
          result = RESULT_DESTROYED
          if (this.Is_Techno()) {
            const house = Houses.Deref((this as unknown as TechnoClass).House)!
            if (this === As_Object(house.UnitToTeleport)) house.UnitToTeleport = 0
          }
          this.Detach_All()
          break

        case 1:
          result = RESULT_MAJOR
          break

        default:
          break
      }

      /*
      **	Handle any trigger event associated with this object.
      */
      if (source && this.Trigger !== -1 && result !== RESULT_DESTROYED) {
        Triggers.Deref(this.Trigger)!.Spring(TEVENT_ATTACKED, this)
      }

      /*
      **	If any damage was assessed and this object is selected, then flag
      **	the object to be redrawn so that the health bar will be updated.
      */
      if (result !== RESULT_NONE && this.IsSelected) {
        this.Mark(MARK_CHANGE)
      }
    }

    /*
    **	Return with the result of the damage taken.
    */
    return result
  }

  Scatter(_threat: number, _forced: boolean = false, _nokidding: boolean = false): void {}

  Catch_Fire(): boolean {
    return false
  }

  Fire_Out(): void {}

  Value(): number {
    return 0
  }

  Get_Mission(): number {
    return MISSION_NONE
  }

  Per_Cell_Process(_why: number): void {}

  Who_Can_Build_Me(intheory: boolean, legal: boolean): BuildingClass | null {
    return this.Class_Of().Who_Can_Build_Me(intheory, legal, this.Owner())
  }

  Receive_Message(_from: RadioClass | null, message: number, _param: Ref<number>): number {
    switch (message) {
      /*
      **	This message serves as a rendering convenience. It lets the system
      **	know that there might be a visual conflict and the unit in radio
      **	contact should be redrawn. This typically occurs when a vehicle
      **	is being unloaded from a hover lander.
      */
      case RADIO_REDRAW:
        this.Mark(MARK_CHANGE)
        return RADIO_ROGER

      default:
        break
    }
    return RADIO_STATIC
  }

  Revealed(house: HouseClass | null): boolean {
    return house !== null
  }

  Repair(_control: number): void {}

  Sell_Back(_control: number): void {}

  override AI(): void {
    /*
    **	Falling logic is handled here.
    */
    if (this.IsFalling) {
      const layer = this.In_Which_Layer()

      this.Height += this.Riser
      if (this.Height <= 0) {
        this.Height = 0
        this.IsFalling = false
        this.Per_Cell_Process(PCP_END)

        Shorten_Attached_Anims(this)
      }
      if (this.IsAnimAttached) {
        this.Riser -= 1
        this.Riser = Math.max(this.Riser, -3)
      } else {
        this.Riser -= Rule.Gravity
        this.Riser = Math.max(this.Riser, -100)
      }

      if (layer !== this.In_Which_Layer()) {
        Map.Remove(this, layer)
        Map.Submit(this, this.In_Which_Layer())

        if (this.Class_Of().IsFootprint) {
          if (this.In_Which_Layer() === LAYER_GROUND) {
            Map.Place_Down(Coord_Cell(this.Center_Coord()), this)
          } else {
            Map.Pick_Up(Coord_Cell(this.Center_Coord()), this)
          }
        }
      }
    }
  }

  /** Moves the object by force into the cell beside it, if it can enter that. */
  Move(facing: number): void {
    this.Mark(MARK_UP)
    const coord = Adjacent_Coord(this.Coord, facing)
    if (this.Can_Enter_Cell(Coord_Cell(coord)) === MOVE_OK) {
      this.Coord = coord
    }
    this.Mark(MARK_DOWN)
  }

  Construct_Object(rtti: number, id: number): void {
    this.Construct_Abstract(rtti, id)
    this.IsDown = false
    this.IsToDamage = false
    this.IsToDisplay = false
    this.IsInLimbo = true
    this.IsSelected = false
    this.IsAnimAttached = false
    this.IsFalling = false
    this.Riser = 0
    this.Next = null
    this.Trigger = -1
    this.Strength = 255
  }

  Destruct_Object(): void {
    this.Next = null
    this.Destruct_Abstract()
  }
}
