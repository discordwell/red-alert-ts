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

// Translated to TypeScript and changed: RADIO.CPP and its header.

import { MissionClass, TechnoClass, Untranslated, type Ref } from './all.ts'

export class RadioClass extends MissionClass {
  Old: Int32Array = new Int32Array(3)
  Radio: RadioClass | null = null

  In_Radio_Contact(): boolean {
    throw new Untranslated('RadioClass::In_Radio_Contact')
  }

  Radio_Off(): void {
    throw new Untranslated('RadioClass::Radio_Off')
  }

  Contact_With_Whom(): TechnoClass | null {
    throw new Untranslated('RadioClass::Contact_With_Whom')
  }

  override Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('RadioClass::Receive_Message')
  }

  Transmit_Message_Radiomessagetype_Long_Radio(_message: number, _param?: Ref<number>, _to?: RadioClass | null): number {
    throw new Untranslated('RadioClass::Transmit_Message')
  }

  Transmit_Message_Radiomessagetype_Radio(_message: number, _to: RadioClass | null): number {
    throw new Untranslated('RadioClass::Transmit_Message')
  }

  override Limbo(): boolean {
    throw new Untranslated('RadioClass::Limbo')
  }

  Construct_Radio(_rtti: number, _id: number): void {
    throw new Untranslated('RadioClass::RadioClass')
  }

  Destruct_Radio(): void {
    throw new Untranslated('RadioClass::~RadioClass')
  }
}
