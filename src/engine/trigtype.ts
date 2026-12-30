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

// Translated to TypeScript and changed: TRIGTYPE.CPP and its header.

import {
  AbstractTypeClass, CCINIClass, TActionClass, TEventClass, TriggerTokens, G, TriggerTypes, Attaches_To,
  HOUSE_SPAIN, MULTI_ONLY, RTTI_TRIGGERTYPE, TARGET_MANTISSA, TriggerTypeClass_VOLATILE, TXT_NONE,
} from './all.ts'

export class TriggerTypeClass extends AbstractTypeClass {
  IsActive: boolean = false

  /*
  **	This flag controls whether the trigger destroys itself after it goes
  **	off.
  **	0 = trigger destroys itself immediately after going off, and removes
  **	    itself from all objects it's attached to
  **	1 = trigger is "Semi-Persistent"; it maintains a count of all objects
  **	    it's attached to, and only actually "springs" after its been
  **		 triggered from all the objects; then, it removes itself.
  **	2 = trigger is Fully Persistent; it just won't go away.
  */
  IsPersistant: number = 0

  /*
  **	For house-specific events, this is the house for that event.
  */
  House: number = 0

  /*
  **	Each trigger must have an event which activates it. This is the event that is
  **	used to activate this trigger.
  */
  Event1: TEventClass = new TEventClass()
  Event2: TEventClass = new TEventClass()
  EventControl: number = 0

  /*
  **	This is the action to perform when the trigger event occurs.
  */
  Action1: TActionClass = new TActionClass()
  Action2: TActionClass = new TActionClass()
  ActionControl: number = 0

  /** C++ new: null when the heap is full. */
  static New(): TriggerTypeClass | null {
    const object = TriggerTypes.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_TriggerType()
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_TriggerType()
    this.IsActive = false
    TriggerTypes.Free(this)
  }

  /** The events and actions are new already: Allocate made them. */
  Construct_TriggerType(): void {
    this.Construct_AbstractType(RTTI_TRIGGERTYPE, TriggerTypes.ID(this), TXT_NONE, 'x')
    this.IsPersistant = TriggerTypeClass_VOLATILE
    this.House = HOUSE_SPAIN
    this.EventControl = MULTI_ONLY
    this.ActionControl = MULTI_ONLY
  }

  Destruct_TriggerType(): void {
    this.Destruct_AbstractType()
  }

  /** Build_Target of DEFINES.H, written out. */
  override As_Target(): number {
    return (RTTI_TRIGGERTYPE << TARGET_MANTISSA) | (this.ID & 0xFFFFFF)
  }

  Detach_Target_Bool(target: number, _all: boolean = true): void {
    this.Action1.Detach_Target(target)
    this.Action2.Detach_Target(target)
  }

  /** What a trigger of this type can be attached to: ATTACH_ bits. */
  Attaches_To(): number {
    let attach = Attaches_To(this.Event1.Event)

    if (this.EventControl !== MULTI_ONLY) {
      attach = attach | Attaches_To(this.Event2.Event)
    }
    return attach
  }

  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(TriggerTypeClass.INI_Name())
    for (let index = 0; index < len; index++) {
      const entry = ini.Get_Entry(TriggerTypeClass.INI_Name(), index)!

      /*
      **	Create a new trigger.
      */
      const trigger = TriggerTypeClass.New()!

      /*
      **	Get the trigger entry.
      */
      const buf = ini.Get_String(TriggerTypeClass.INI_Name(), entry, null, 128)

      /*
      **	Fill in the trigger.
      */
      trigger.Fill_In(entry, buf)
    }

    if (G.NewINIFormat < 2) {
      /*
      **	Fix up the self-referential trigger pointers.
      */
      for (let trig_index = 0; trig_index < TriggerTypes.Count(); trig_index++) {
        const trigger = TriggerTypes.Ptr(trig_index)

        for (const action of [trigger.Action1, trigger.Action2]) {
          if (action.TriggerName !== null) {
            action.Trigger = TriggerTypeClass.From_Name(action.TriggerName)?.ID ?? -1
            action.TriggerName = null
          }
        }
      }
    }
  }

  /** Takes its name and values from an entry of the INI file. */
  Fill_In(name: string, entry: string): void {
    /*
    **	Set its name.
    */
    this.Set_Name(name)

    const tokens = new TriggerTokens(entry)
    this.IsPersistant = tokens.Int()
    this.House = (tokens.Int() << 24) >> 24
    this.EventControl = tokens.Int()
    this.ActionControl = tokens.Int()

    this.Event1.Read_INI(tokens)
    this.Event2.Read_INI(tokens)
    this.Action1.Read_INI(tokens)
    this.Action2.Read_INI(tokens)
  }

  /** Its entry for the INI file. The C++ writes it into a buffer. */
  Build_INI_Entry(): string {
    /*
    **	Build the root portion of the trigger event.
    */
    const root = `${this.IsPersistant},${this.House},${this.EventControl},${this.ActionControl}`

    /*
    **	Append the event and action values.
    */
    return [root, this.Event1.Build_INI_Entry(), this.Event2.Build_INI_Entry(), this.Action1.Build_INI_Entry(), this.Action2.Build_INI_Entry()].join(',')
  }

  static INI_Name(): string {
    return 'Trigs'
  }

  static Init(): void {
    TriggerTypes.Free_All()
  }

  static From_Name(name: string | null): TriggerTypeClass | null {
    if (name !== null) {
      for (let index = 0; index < TriggerTypes.Count(); index++) {
        if (TriggerTypes.Ptr(index).Name().toLowerCase() === name.toLowerCase()) {
          return TriggerTypes.Ptr(index)
        }
      }
    }
    return null
  }
}
