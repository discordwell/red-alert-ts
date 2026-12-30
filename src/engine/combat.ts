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

import { Untranslated, TechnoClass } from './all.ts'

export function Modify_Damage(_damage: number, _warhead: number, _armor: number, _distance: number): number {
  throw new Untranslated('Modify_Damage')
}

export function Explosion_Damage(_coord: number, _strength: number, _source: TechnoClass | null, _warhead: number): void {
  throw new Untranslated('Explosion_Damage')
}

export function Combat_Anim(_damage: number, _warhead: number, _land: number): number {
  throw new Untranslated('Combat_Anim')
}

export function Wide_Area_Damage(_coord: number, _radius: number, _damage: number, _source: TechnoClass | null, _warhead: number): void {
  throw new Untranslated('Wide_Area_Damage')
}
