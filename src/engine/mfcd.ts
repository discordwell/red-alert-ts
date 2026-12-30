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

// Translated to TypeScript and changed: what CCFILE.CPP and MFCD, the game's MixFileClass, do for the engine: they find a file in the game's folder
// or in a MIX file.

import { FastKey, MixFileClass } from '../formats/mixfile.ts'
import { VQName, VQ_NONE } from './all.ts'

/** The folder of the game's data. Node reads it from the disk, and a browser has the files from the player. */
export interface FolderType {
  /** The names of the files that lie open in it. */
  readonly Names: readonly string[]
  /** The bytes of one of these files, or null when there is none. Upper and lower case are the same. */
  Read(name: string): Uint8Array | null
  /** Where a film such as ALLY1.VQA lies, or null when there is none. Only the page has this: elsewhere nobody shows films, and the game goes on as without them. */
  Film?(name: string): object | null
}

let Folder: FolderType = { Names: [], Read: () => null }

/** Starts with another folder, with no MIX file open. */
export function Set_Folder(folder: FolderType): void {
  Folder = folder
  MixFileClass.MixList.length = 0
}

/** Find_First_File and Find_Next_File for a name such as SC*.MIX. */
export function Find_Files(start: string, end: string): string[] {
  return Folder.Names.filter((name) => name.toUpperCase().startsWith(start) && name.toUpperCase().endsWith(end))
}

/** C++ `CCFileClass(name).Is_Available()`. */
export function Is_Available(name: string): boolean {
  return MixFileClass.Offset(name) !== null || Folder.Names.some((other) => other.toUpperCase() === name.toUpperCase())
}

/** Whether the player has a film, of which this is the VQType. */
export const Is_Film_Available = (film: number): boolean => film !== VQ_NONE && Boolean(Folder.Film?.(`${VQName[film]}.VQA`))

/**
 * The bytes of a file, or null when there is none: C++ `Load_Alloc_Data(name)`, which reads the whole of `CCFileClass(name)`. A file that lies open
 * in the folder goes before one in a MIX file. The bytes may be those of the MIX file itself, so nobody writes into them.
 */
export function Load_Alloc_Data(name: string): Uint8Array | null {
  const file = Folder.Read(name)
  if (file !== null) return file
  const found = MixFileClass.Offset(name)
  return found === null ? null : found.mixfile.Content(found.block)
}

/** C++ `new MFCD(name, &FastKey)`. From now on files are looked for in this MIX file too, after those that are open already. */
export function New_MFCD(name: string): MixFileClass {
  return new MixFileClass(name, Load_Alloc_Data(name), FastKey)
}

/** The bytes of a file out of a MIX file that is cached, or null. */
export const Retrieve = (name: string): Uint8Array | null => MixFileClass.Retrieve(name)
