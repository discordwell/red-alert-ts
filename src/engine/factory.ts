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

// Translated to TypeScript and changed: FACTORY.CPP and its header.

import {
  BuildingClass, HouseClass, Int_Over_Fixed, Int_Times_Fixed, Inverse, RTTI_BUILDING, RTTI_FACTORY, SPC_NONE, StageClass, TechnoClass,
  TechnoTypeClass, fixed, Factories, G, Houses, Rule,
} from './all.ts'

export class FactoryClass {
  /** Number of steps to break production down into. */
  static readonly STEP_COUNT = 54

  Stage = new StageClass()
  RTTI = 0
  ID = 0
  IsActive = false

  /**
   * A factory is suspended when production has completed, and when explicitly instructed to Suspend() production. Suspended production is not
   * abandoned. It may be resumed with a call to Start().
   */
  IsSuspended = false

  /** Production has advanced far enough that the picture on the sidebar changes. Has_Changed asks for it and clears it. */
  IsDifferent = false

  /** What is still to be paid for the current item. It reaches zero the moment production has finished. */
  Balance = 0
  OriginalBalance = 0

  /** The object that is being produced. It is held in a state of limbo while undergoing production. */
  Object: TechnoClass | null = null

  /** The original never sets this to anything but SPC_NONE. That is -1, so where the C++ takes it as a condition, it holds. */
  SpecialItem = 0

  House: HouseClass | null = null

  /** C++ new: null when the heap is full. */
  static New(): FactoryClass | null {
    const object = Factories.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Factory()
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_Factory()
    this.IsActive = false
    Factories.Free(this)
  }

  Construct_Factory(): void {
    this.RTTI = RTTI_FACTORY
    this.ID = Factories.ID(this)
    this.IsSuspended = false
    this.IsDifferent = false
    this.Balance = 0
    this.OriginalBalance = 0
    this.Object = null
    this.SpecialItem = SPC_NONE
    this.House = null
    this.Stage.Set_Rate(0)
    this.Stage.Set_Stage(0)
  }

  Destruct_Factory(): void {
    if (G.GameActive) {
      this.Abandon()
    }
  }

  static Init(): void {
    Factories.Free_All()
  }

  AI(): void {
    if (!this.IsSuspended && (this.Object !== null || this.SpecialItem)) {
      if (!this.Has_Completed() && this.Stage.Graphic_Logic()) {
        this.IsDifferent = true

        const house = this.House!
        let cost = this.Cost_Per_Tick()

        cost = Math.min(cost, this.Balance)

        /*
        **	Enough time has expired so that another production step can occur.
        **	If there is insufficient funds, then go back one production step and
        **	continue the countdown. The idea being that by the time the next
        **	production step occurs, there may be sufficient funds available.
        */
        if (cost > house.Available_Money()) {
          this.Stage.Set_Stage(this.Stage.Fetch_Stage() - 1)
        } else {
          house.Spend_Money(cost)
          this.Balance -= cost
        }

        /*
        **	If the production has completed, then suspend further production.
        */
        if (this.Stage.Fetch_Stage() === FactoryClass.STEP_COUNT) {
          this.IsSuspended = true
          this.Stage.Set_Rate(0)
          house.Spend_Money(this.Balance)
          this.Balance = 0
        }
      }
    }
  }

  Has_Changed(): boolean {
    const changed = this.IsDifferent
    this.IsDifferent = false
    return changed
  }

  Set_Technotype_House(object: TechnoTypeClass, house: HouseClass): boolean {
    /*
    **	If there is any production currently in progress, abandon it.
    */
    this.Abandon()

    /*
    **	Set up the factory for the new production process.
    */
    this.IsDifferent = true
    this.IsSuspended = true
    this.Stage.Set_Rate(0)
    this.Stage.Set_Stage(0)

    /*
    **	Create an object of the type requested.
    */
    this.Object = object.Create_One_Of(house) as TechnoClass | null

    /*
    **	Buildings that are constructed, will default to rebuilding on so that
    **	repair can commence and base rebuilding can occur.
    */
    if (!house.IsHuman && this.Object !== null && this.Object.What_Am_I() === RTTI_BUILDING) {
      ;(this.Object as BuildingClass).IsToRebuild = true
    }

    if (this.Object !== null) {
      this.House = Houses.Deref(this.Object.House)
      this.Balance = Int_Times_Fixed(object.Cost_Of(), house.CostBias)
      this.Object.PurchasePrice = this.Balance
    }

    /*
    **	If all was set up successfully, then return true.
    */
    return this.Object !== null
  }

  /** Fills the factory with an object that is already complete. */
  Set_Techno(object: TechnoClass): void {
    this.Abandon()
    this.Object = object
    this.House = Houses.Deref(this.Object.House)
    this.Balance = 0
    this.Stage.Set_Rate(0)
    this.Stage.Set_Stage(FactoryClass.STEP_COUNT)
    this.IsDifferent = true
    this.IsSuspended = true
  }

  Suspend(): boolean {
    if (!this.IsSuspended) {
      this.IsSuspended = true
      this.Stage.Set_Rate(0)
      return true
    }
    return false
  }

  Start(): boolean {
    if ((this.Object !== null || this.SpecialItem) && this.IsSuspended && !this.Has_Completed()) {
      const house = this.House!
      if (house.Available_Money() >= this.Cost_Per_Tick()) {
        let time = 0 // Without an object the C++ leaves it open. Nobody starts such a factory.

        if (this.Object !== null) {
          time = this.Object.Time_To_Build()
        }

        /*
        **	Adjust time according to IQ setting of computer controlled house. The
        **	build time will range from double normal time at the slowest to
        **	just normal time at the fastest.
        */
        if (!house.IsHuman && Rule.Diff[house.Difficulty]!.IsBuildSlowdown) {
          time = Int_Times_Fixed(time, Inverse(fixed(house.IQ + Rule.MaxIQ, Rule.MaxIQ * 2)))
        }

        let rate = Int_Over_Fixed(time, Bound(house.Power_Fraction(), fixed(1, 16), fixed(1)))
        rate = (rate / FactoryClass.STEP_COUNT) | 0
        rate = Bound(rate, 1, 255)

        this.Stage.Set_Rate(rate)
        this.IsSuspended = false
        return true
      }
    }
    return false
  }

  Abandon(): boolean {
    if (this.Object !== null) {
      /*
      **	Refund all money expended so far, back to the owner of the object under construction.
      */
      const money = Int_Times_Fixed(this.Object.Class_Of().Cost_Of(), Houses.Raw_Ptr(this.Object.House).CostBias)
      this.House!.Refund_Money(money - this.Balance)
      this.Balance = 0

      /*
      **	Delete the object under construction.
      */
      G.ScenarioInit++
      this.Object.Delete()
      this.Object = null
      G.ScenarioInit--

      if (this.SpecialItem) {
        this.SpecialItem = SPC_NONE
      }

      /*
      **	Set the factory back to the idle and empty state.
      */
      this.Stage.Set_Rate(0)
      this.Stage.Set_Stage(0)
      this.IsSuspended = true
      this.IsDifferent = true

      return true
    }
    return false
  }

  Completion(): number {
    return this.Stage.Fetch_Stage()
  }

  Has_Completed(): boolean {
    if (this.Object !== null && this.Stage.Fetch_Stage() === FactoryClass.STEP_COUNT) {
      return true
    }
    if (this.SpecialItem && this.Stage.Fetch_Stage() === FactoryClass.STEP_COUNT) {
      return true
    }
    return false
  }

  Is_Building(): boolean {
    return this.Stage.Fetch_Rate() !== 0
  }

  Get_Object(): TechnoClass | null {
    return this.Object
  }

  Get_Special_Item(): number {
    return this.SpecialItem
  }

  /** What each step costs from here on. */
  Cost_Per_Tick(): number {
    if (this.Object !== null) {
      const steps = FactoryClass.STEP_COUNT - this.Stage.Fetch_Stage()
      if (steps) {
        return (this.Balance / steps) | 0
      }
      return this.Balance
    }
    return 0
  }

  /** Lets go of what is finished. Whoever calls this has put the object on the map. */
  Completed(): boolean {
    if (this.Object !== null && this.Stage.Fetch_Stage() === FactoryClass.STEP_COUNT) {
      this.Object = null
      this.IsSuspended = true
      this.IsDifferent = true
      this.Stage.Set_Stage(0)
      this.Stage.Set_Rate(0)
      return true
    }

    if (this.SpecialItem && this.Stage.Fetch_Stage() === FactoryClass.STEP_COUNT) {
      this.SpecialItem = SPC_NONE
      this.IsSuspended = true
      this.IsDifferent = true
      this.Stage.Set_Stage(0)
      this.Stage.Set_Rate(0)
      return true
    }
    return false
  }

  Get_House(): HouseClass | null {
    return this.House
  }

  Name(): string {
    return 'Factory'
  }
}

/** Of jshell.h. */
function Bound<T extends number | fixed>(original: T, minval: T, maxval: T): T {
  if (original < minval) return minval
  if (original > maxval) return maxval
  return original
}
