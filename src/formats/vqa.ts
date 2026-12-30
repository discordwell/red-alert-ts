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

// Translated to TypeScript and changed: the player of films, WINVQ/VQA32. Here it only unpacks. The page shows the pictures and plays the sound.

/** Where a film lies. It has up to 35 MB, often inside a file of hundreds, so it is read piece by piece while it plays. */
export interface FilmSource {
  readonly Size: number
  /** The bytes from `start` up to `end`, counted from the film's first byte. */
  Read(start: number, end: number): Promise<Uint8Array>
}

export interface VQAHeader {
  readonly Frames: number
  readonly ImageWidth: number
  readonly ImageHeight: number
  /** Pictures in a second. */
  readonly FPS: number
  /** Samples in a second, or 0 for a film without sound. */
  readonly SampleRate: number
  readonly Channels: number
}

export interface VQAFrame {
  /** ImageWidth * ImageHeight colours. The next frame is unpacked into the same place. */
  readonly Image: Uint8Array
  /** 256 times red, green and blue from 0 to 63, when this frame brings a new palette. */
  readonly Palette: Uint8Array | null
  /** The sound that lies before and in this frame, which may be more or less than the frame lasts. */
  readonly Sound: Int16Array
}

export class VQAClass {
  readonly Header: VQAHeader

  private constructor(header: VQAHeader) {
    this.Header = header
  }

  /** Null when this is no film that the game could play. */
  static async Open(_source: FilmSource): Promise<VQAClass | null> {
    return null
  }

  /** The next frame, or null behind the last one. */
  async Next(): Promise<VQAFrame | null> {
    return null
  }
}
