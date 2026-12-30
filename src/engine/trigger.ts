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

// Translated to TypeScript and changed: TRIGGER.CPP and its header.

import {
  ObjectClass, TDEventClass, TriggerTypeClass, G, Houses, LogicTriggers, Map, MapTriggers, Triggers, TriggerTypes, Detach_This_From_All, type CCPtr,
  ATTACH_GENERAL, ATTACH_MAP, HOUSE_NONE, MULTI_AND, MULTI_LINKED, MULTI_ONLY, MULTI_OR, RTTI_TRIGGER, TARGET_MANTISSA, TACTION_ALLOWWIN, TEVENT_ANY, TICKS_PER_SECOND,
  TriggerTypeClass_SEMIPERSISTANT, TriggerTypeClass_VOLATILE,
} from './all.ts'

/** The triggers that sprang, as `<ID> <IniName>`. The judge reads and empties it; the game does not use it. */
export const Sprung: string[] = []

export class TriggerClass {
  RTTI: number = 0
  ID: number = 0
  Class: CCPtr = -1

  /*
  **	Record of the "already sprung" flag for the events.
  */
  Event1: TDEventClass = new TDEventClass()
  Event2: TDEventClass = new TDEventClass()

  /*
  **	If this trigger object is active, then this flag will be true. Trigger
  **	objects that are not active are either not yet created or have been
  **	deleted after fulfilling their action.
  */
  IsActive: boolean = false

  /*
  **	This value tells how many objects or cells this trigger is attached
  **	to.  The Read_INI routine for all classes that point to a trigger must
  **	increment this value!
  */
  AttachCount: number = 0

  /*
  **	This value is used for triggers that can only exist in one cell. It is
  **	needed for such triggers that the exact location of the trigger is needed
  **	during processing but its location cannot be inferred from other data.
  **	For all other triggers, this value is ignored.
  */
  Cell: number = 0

  /** C++ new: null when the heap is full. */
  static New(trigtype: TriggerTypeClass | null = null): TriggerClass | null {
    const object = Triggers.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Trigger(trigtype)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_Trigger()
    this.IsActive = false
    Triggers.Free(this)
  }

  /** The two events are new already: Allocate made them. */
  Construct_Trigger(trigtype: TriggerTypeClass | null = null): void {
    this.RTTI = RTTI_TRIGGER
    this.ID = Triggers.ID(this)
    this.Class = trigtype?.ID ?? -1
    this.AttachCount = 0
    this.Cell = 0

    const Class = TriggerTypes.Raw_Ptr(this.Class)
    Class.Event1.Reset(this.Event1)
    Class.Event2.Reset(this.Event2)
  }

  /**
   * Updates the house blockage value, and the places that the loops over the logic and the map triggers have reached. When
   * Detach_This_From_All has taken the trigger off a list before, its ID there is -1 and the place always goes back by one, as in the original.
   */
  Destruct_Trigger(): void {
    const Class = TriggerTypes.Deref(this.Class)

    if (G.GameActive && Class !== null && (Class.Attaches_To() & ATTACH_GENERAL) !== 0) {
      if (G.LogicTriggerID >= LogicTriggers.indexOf(this)) {
        G.LogicTriggerID--
        if (G.LogicTriggerID < 0 && LogicTriggers.length === 0) {
          G.LogicTriggerID = 0
        }
        if (G.LogicTriggerID < -1) G.LogicTriggerID = -1 // The loop goes on at the first. The original read what lies before the list.
      }
    }

    if (G.GameActive && Class !== null && (Class.Attaches_To() & ATTACH_MAP) !== 0) {
      if (G.MapTriggerID >= MapTriggers.indexOf(this)) {
        G.MapTriggerID--
        if (G.MapTriggerID < 0 && MapTriggers.length === 0) {
          G.MapTriggerID = 0
        }
        if (G.MapTriggerID < -1) G.MapTriggerID = -1 // The loop goes on at the first. The original read what lies before the list.
      }
    }

    if (G.GameActive && Class!.House !== HOUSE_NONE && Class!.Action1.Action === TACTION_ALLOWWIN) {
      if (Houses.Ptr(Class!.House).Blockage) Houses.Ptr(Class!.House).Blockage--
      Houses.Ptr(Class!.House).BorrowedTime.Set(TICKS_PER_SECOND * 4)
    }
    this.ID = -1
  }

  static Init(): void {
    Triggers.Free_All()
  }

  /**
   * Called when something has happened that may spring the trigger: performs its action if the event is the one it waits for.
   * `object` or `cell` is what the trigger is attached to, if anything. `forced` springs it whatever the event is.
   * Returns true only when the trigger is gone afterwards.
   */
  Spring(event: number = TEVENT_ANY, obj: ObjectClass | null = null, cell: number = 0, forced: boolean = false): boolean {
    // Looked up at each use, as in the C++: an action can delete this trigger, and a later one can take its place in the heap.
    const Class = () => TriggerTypes.Raw_Ptr(this.Class)

    const e1 = Class().Event1.Is_Satisfied(this.Event1, event, Class().House, obj, forced)
    let e2 = false
    let execute = false

    /*
    **	Forced triggers must presume that the cell parameter is invalid. It then
    **	uses the embedded cell value in the trigger as the official location where
    **	the trigger will detonate at.
    */
    if (forced) {
      cell = this.Cell
    } else {

      /*
      **	Determine if the trigger event is considered to have been sprung according to the
      **	event control value. This might require that both events be triggered, one event
      **	triggered, or either event triggered to activate the trigger action.
      */
      switch (Class().EventControl) {
        case MULTI_ONLY:
          execute = e1
          break

        case MULTI_AND:
          e2 = Class().Event2.Is_Satisfied(this.Event2, event, Class().House, obj, forced)
          execute = e1 && e2
          break

        case MULTI_LINKED:
        case MULTI_OR:
          e2 = Class().Event2.Is_Satisfied(this.Event2, event, Class().House, obj, forced)
          execute = e1 || e2
          break
      }
    }

    /*
    **	See if the trigger is sprung with a qualifying event.
    */
    if (execute || forced) {

      /*
      **	Verify that the trigger event should really be sprung. Exceptions
      **	would include semi-persistent triggers that don't actually
      **	spring until all triggers have sprung.
      */
      if (Class().IsPersistant === TriggerTypeClass_SEMIPERSISTANT) {

        /*
        ** Detach ourselves from the object and record that there
        **	is one less attachment to keep track of.
        */
        if (obj !== null) {
          obj.Trigger = -1
        }
        if (cell !== 0) {
          Map.Array[cell]!.Trigger = -1
        }

        /*
        ** If we're attached to more objects, don't spring; otherwise, spring.
        ** And, mark ourselves as volatile so we'll completely remove ourselves
        ** from the game after we go off.
        */
        this.AttachCount--
        if (this.AttachCount > 0) {
          return false
        }
      }

      Sprung.push(`${this.ID} ${Class().IniName}`)

      /*
      **	For linked trigger events, perform the action associated with the matching
      **	trigger event. Otherwise perform the action for both events. The first action
      **	can delete this trigger: the second one then gets -1 as its ID.
      */
      let ok = false
      const hh = Class().House
      if (Class().EventControl === MULTI_LINKED) {
        if (e1 || forced) ok = Class().Action1.Perform(hh, obj, this.ID, cell) || ok
        if (e2 && !forced) ok = Class().Action2.Perform(hh, obj, this.ID, cell) || ok
      } else {

        switch (Class().ActionControl) {
          case MULTI_ONLY:
            ok = Class().Action1.Perform(hh, obj, this.ID, cell) || ok
            break

          default:
          case MULTI_AND:
            ok = Class().Action1.Perform(hh, obj, this.ID, cell) || ok
            ok = Class().Action2.Perform(hh, obj, this.ID, cell) || ok
            break
        }
      }
      if (!this.IsActive) return true

      /*
      **	If at least one action was performed, then consider this
      **	trigger to have completed and thus will be deleted if
      **	necessary.
      */
      if (ok) {
        if (Class().IsPersistant === TriggerTypeClass_VOLATILE || (Class().IsPersistant === TriggerTypeClass_SEMIPERSISTANT && this.AttachCount <= 1)) {
          Detach_This_From_All(this.As_Target(), true)
          this.Delete()
          return true
        } else {

          /*
          **	Reset event data so that the event will
          **	repeat as necessary.
          */
          Class().Event1.Reset(this.Event1)
          Class().Event2.Reset(this.Event2)
        }
      }
    }

    return false
  }

  /** Build_Target of DEFINES.H, written out. */
  As_Target(): number {
    return (RTTI_TRIGGER << TARGET_MANTISSA) | (this.ID & 0xFFFFFF)
  }

  /** The only thing a trigger holds is its type, and that is never taken from it. */
  Detach_Target_Bool(_target: number, _all: boolean = true): void {}

  Name(): string {
    return TriggerTypes.Raw_Ptr(this.Class).Name()
  }
}

/** The first trigger of a type, or a new one if there is none. Null when the heap is full. */
export function Find_Or_Make(trigtype: TriggerTypeClass | null): TriggerClass | null {
  if (trigtype === null) return null

  for (let index = 0; index < Triggers.Count(); index++) {
    if (trigtype === TriggerTypes.Deref(Triggers.Ptr(index).Class)) {
      return Triggers.Ptr(index)
    }
  }

  /*
  **	No trigger was found, so make one.
  */
  return TriggerClass.New(trigtype)
}
