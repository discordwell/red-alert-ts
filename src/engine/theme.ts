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

// Translated to TypeScript and changed: THEME.CPP and its header.

import { Untranslated } from './all.ts'

export class ThemeClass {
  Current: number = 0
  Score: number = 0
  Pending: number = 0

  static Theme_File_Name(_theme: number): string {
    throw new Untranslated('ThemeClass::Theme_File_Name')
  }

  From_Name(_name: string): number {
    throw new Untranslated('ThemeClass::From_Name')
  }

  Next_Song(_index: number): number {
    throw new Untranslated('ThemeClass::Next_Song')
  }

  What_Is_Playing(): number {
    throw new Untranslated('ThemeClass::What_Is_Playing')
  }

  Is_Allowed(_index: number): boolean {
    throw new Untranslated('ThemeClass::Is_Allowed')
  }

  Is_Regular(_theme: number): boolean {
    throw new Untranslated('ThemeClass::Is_Regular')
  }

  Base_Name(_index: number): string {
    throw new Untranslated('ThemeClass::Base_Name')
  }

  Full_Name(_index: number): string {
    throw new Untranslated('ThemeClass::Full_Name')
  }

  Max_Themes(): number {
    throw new Untranslated('ThemeClass::Max_Themes')
  }

  Play_Song(_index: number): number {
    throw new Untranslated('ThemeClass::Play_Song')
  }

  Still_Playing(): number {
    throw new Untranslated('ThemeClass::Still_Playing')
  }

  Track_Length(_index: number): number {
    throw new Untranslated('ThemeClass::Track_Length')
  }

  static Scan(): void {
    throw new Untranslated('ThemeClass::Scan')
  }

  AI(): void {
    throw new Untranslated('ThemeClass::AI')
  }

  Fade_Out(): void {
    throw new Untranslated('ThemeClass::Fade_Out')
  }

  Queue_Song(_index: number): void {
    throw new Untranslated('ThemeClass::Queue_Song')
  }

  Set_Theme_Data(_theme: number, _scenario: number, _owners: number): void {
    throw new Untranslated('ThemeClass::Set_Theme_Data')
  }

  Stop(): void {
    throw new Untranslated('ThemeClass::Stop')
  }

  Suspend(): void {
    throw new Untranslated('ThemeClass::Suspend')
  }
}
