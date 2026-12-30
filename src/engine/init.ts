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

// Translated to TypeScript and changed: INIT.CPP.

import { Untranslated } from './all.ts'

export function Load_Title_Page(_visible?: boolean): void {
  throw new Untranslated('Load_Title_Page')
}

export function Obfuscate(_string: string): number {
  throw new Untranslated('Obfuscate')
}

export function Anim_Init(): void {
  throw new Untranslated('Anim_Init')
}

export function Init_Game(_argc: number, _argv: unknown): boolean {
  throw new Untranslated('Init_Game')
}

export function Select_Game(_fade?: boolean): boolean {
  throw new Untranslated('Select_Game')
}

export function Parse_Command_Line(_argc: number, _argv: unknown): boolean {
  throw new Untranslated('Parse_Command_Line')
}

export function Determine_If_Using_DVD(): boolean {
  throw new Untranslated('Determine_If_Using_DVD')
}

export function Using_DVD(): boolean {
  throw new Untranslated('Using_DVD')
}

/** The texts of the triggers by number, read from the game's data. */
export const TutorialText: (string | null)[] = Array.from({ length: 225 }, () => null)
