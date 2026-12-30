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

// Translated to TypeScript and changed: MISSION.CPP and its header.

import { CCINIClass, CDTimerClass, ObjectClass, Untranslated, type fixed } from './all.ts'

export class MissionClass extends ObjectClass {
  Mission: number = 0
  SuspendedMission: number = 0
  MissionQueue: number = 0
  Status: number = 0
  Timer: CDTimerClass = new CDTimerClass()

  Shorten_Mission_Timer(): void {
    throw new Untranslated('MissionClass::Shorten_Mission_Timer')
  }

  override Get_Mission(): number {
    throw new Untranslated('MissionClass::Get_Mission')
  }

  Assign_Mission(_mission: number): void {
    throw new Untranslated('MissionClass::Assign_Mission')
  }

  Commence(): boolean {
    throw new Untranslated('MissionClass::Commence')
  }

  override AI(): void {
    throw new Untranslated('MissionClass::AI')
  }

  Mission_Sleep(): number {
    throw new Untranslated('MissionClass::Mission_Sleep')
  }

  Mission_Ambush(): number {
    throw new Untranslated('MissionClass::Mission_Ambush')
  }

  Mission_Attack(): number {
    throw new Untranslated('MissionClass::Mission_Attack')
  }

  Mission_Capture(): number {
    throw new Untranslated('MissionClass::Mission_Capture')
  }

  Mission_Guard(): number {
    throw new Untranslated('MissionClass::Mission_Guard')
  }

  Mission_Guard_Area(): number {
    throw new Untranslated('MissionClass::Mission_Guard_Area')
  }

  Mission_Harvest(): number {
    throw new Untranslated('MissionClass::Mission_Harvest')
  }

  Mission_Hunt(): number {
    throw new Untranslated('MissionClass::Mission_Hunt')
  }

  Mission_Move(): number {
    throw new Untranslated('MissionClass::Mission_Move')
  }

  Mission_Retreat(): number {
    throw new Untranslated('MissionClass::Mission_Retreat')
  }

  Mission_Return(): number {
    throw new Untranslated('MissionClass::Mission_Return')
  }

  Mission_Stop(): number {
    throw new Untranslated('MissionClass::Mission_Stop')
  }

  Mission_Unload(): number {
    throw new Untranslated('MissionClass::Mission_Unload')
  }

  Mission_Enter(): number {
    throw new Untranslated('MissionClass::Mission_Enter')
  }

  Mission_Construction(): number {
    throw new Untranslated('MissionClass::Mission_Construction')
  }

  Mission_Deconstruction(): number {
    throw new Untranslated('MissionClass::Mission_Deconstruction')
  }

  Mission_Repair(): number {
    throw new Untranslated('MissionClass::Mission_Repair')
  }

  Mission_Missile(): number {
    throw new Untranslated('MissionClass::Mission_Missile')
  }

  Set_Mission(_mission: number): void {
    throw new Untranslated('MissionClass::Set_Mission')
  }

  static Is_Recruitable_Mission(_mission: number): boolean {
    throw new Untranslated('MissionClass::Is_Recruitable_Mission')
  }

  static Mission_Name(_order: number): string {
    throw new Untranslated('MissionClass::Mission_Name')
  }

  static Mission_From_Name(_name: string): number {
    throw new Untranslated('MissionClass::Mission_From_Name')
  }

  Override_Mission(_mission: number, _arg1: number, _arg2: number): void {
    throw new Untranslated('MissionClass::Override_Mission')
  }

  Restore_Mission(): boolean {
    throw new Untranslated('MissionClass::Restore_Mission')
  }

  Construct_Mission(_rtti: number, _id: number): void {
    throw new Untranslated('MissionClass::MissionClass')
  }

  Destruct_Mission(): void {
    throw new Untranslated('MissionClass::~MissionClass')
  }
}

export class MissionControlClass {
  Mission: number = 0
  IsNoThreat: boolean = false
  IsZombie: boolean = false
  IsRecruitable: boolean = false
  IsParalyzed: boolean = false
  IsRetaliate: boolean = false
  IsScatter: boolean = false
  Rate: fixed = 0
  AARate: fixed = 0

  Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('MissionControlClass::Read_INI')
  }

  Normal_Delay(): number {
    throw new Untranslated('MissionControlClass::Normal_Delay')
  }

  AA_Delay(): number {
    throw new Untranslated('MissionControlClass::AA_Delay')
  }

  Name(): string {
    throw new Untranslated('MissionControlClass::Name')
  }
}
