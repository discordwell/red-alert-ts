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

// Translated to TypeScript and changed: colors and the palette, from RA/rgb.cpp, RA/hsv.cpp and REDALERT/PALETTEC.CPP, and
// Color_Cycle from RA/conquer.cpp. The first release has no source for PaletteClass. That file is in Electronic Arts'
// CnC_Remastered_Collection of 2020, which is under the same licence.

/** A color as the palette holds it: each gun from 0 to 63. */
export class RGBClass {
  Red: number
  Green: number
  Blue: number

  /** Takes guns from 0 to 255. */
  constructor(red = 0, green = 0, blue = 0) {
    this.Red = (red & 0xff) >> 2
    this.Green = (green & 0xff) >> 2
    this.Blue = (blue & 0xff) >> 2
  }

  Red_Component(): number {
    return this.Red << 2
  }

  Green_Component(): number {
    return this.Green << 2
  }

  Blue_Component(): number {
    return this.Blue << 2
  }

  /** Moves this color toward another: ratio 0 is not at all, 255 nearly all the way. */
  Adjust(ratio: number, rgb: RGBClass): void {
    ratio &= 0xff
    this.Red += Math.trunc(((rgb.Red - this.Red) * ratio) / 256)
    this.Green += Math.trunc(((rgb.Green - this.Green) * ratio) / 256)
    this.Blue += Math.trunc(((rgb.Blue - this.Blue) * ratio) / 256)
  }

  Difference(rgb: RGBClass): number {
    return (this.Red - rgb.Red) ** 2 + (this.Green - rgb.Green) ** 2 + (this.Blue - rgb.Blue) ** 2
  }

  To_HSV(): HSVClass {
    const red = this.Red_Component()
    const green = this.Green_Component()
    const blue = this.Blue_Component()
    const value = Math.max(red, green, blue)
    const white = Math.min(red, green, blue)
    const saturation = value ? Math.trunc(((value - white) * 255) / value) : 0
    if (saturation === 0) return new HSVClass(0, 0, value)

    // In which part of the hexagon of colors does this one lie?
    const r1 = Math.trunc(((value - red) * 255) / (value - white))
    const g1 = Math.trunc(((value - green) * 255) / (value - white))
    const b1 = Math.trunc(((value - blue) * 255) / (value - white))
    let hue: number
    if (value === red) hue = white === green ? 5 * 256 + b1 : 1 * 256 - g1
    else if (value === green) hue = white === blue ? 1 * 256 + r1 : 3 * 256 - b1
    else hue = white === red ? 3 * 256 + g1 : 5 * 256 - r1
    return new HSVClass(Math.trunc(hue / 6), saturation, value)
  }
}

export const BlackColor = new RGBClass(0, 0, 0)

/** A color as hue, saturation and value, each from 0 to 255. */
export class HSVClass {
  Hue: number
  Saturation: number
  Value: number

  constructor(hue = 0, saturation = 0, value = 0) {
    this.Hue = hue & 0xff
    this.Saturation = saturation & 0xff
    this.Value = value & 0xff
  }

  Adjust(ratio: number, hsv: HSVClass): void {
    ratio &= 0xff
    this.Value += Math.trunc(((hsv.Value - this.Value) * ratio) / 256)
    this.Saturation += Math.trunc(((hsv.Saturation - this.Saturation) * ratio) / 256)
    this.Hue += Math.trunc(((hsv.Hue - this.Hue) * ratio) / 256)
  }

  Difference(hsv: HSVClass): number {
    return (this.Hue - hsv.Hue) ** 2 + (this.Saturation - hsv.Saturation) ** 2 + (this.Value - hsv.Value) ** 2
  }

  To_RGB(): RGBClass {
    const hue = this.Hue * 6
    const f = hue % 255
    const { Saturation, Value } = this
    const values = [
      0, // not used
      Value,
      Value,
      Math.trunc((Value * (255 - Math.trunc((Saturation * f) / 255))) / 255),
      Math.trunc((Value * (255 - Saturation)) / 255),
      Math.trunc((Value * (255 - Saturation)) / 255),
      Math.trunc((Value * (255 - Math.trunc((Saturation * (255 - f)) / 255))) / 255),
    ]
    let i = Math.trunc(hue / 255)
    i += i > 4 ? -4 : 2
    const red = values[i]
    i += i > 4 ? -4 : 2
    const blue = values[i]
    i += i > 4 ? -4 : 2
    const green = values[i]
    return new RGBClass(red, green, blue)
  }
}

export const COLOR_COUNT = 256

export class PaletteClass {
  /** Red, green and blue of each color, as a .PAL file has them. */
  readonly Data = new Uint8Array(COLOR_COUNT * 3)

  constructor(data?: Uint8Array | PaletteClass) {
    if (data) this.Assign(data)
  }

  Assign(data: Uint8Array | PaletteClass): void {
    this.Data.set(data instanceof PaletteClass ? data.Data : data.subarray(0, COLOR_COUNT * 3))
  }

  /** The original's palette[index]. This is a copy. */
  Get_Color(index: number): RGBClass {
    const rgb = new RGBClass()
    rgb.Red = this.Data[index * 3]
    rgb.Green = this.Data[index * 3 + 1]
    rgb.Blue = this.Data[index * 3 + 2]
    return rgb
  }

  Set_Color(index: number, rgb: RGBClass): void {
    this.Data[index * 3] = rgb.Red
    this.Data[index * 3 + 1] = rgb.Green
    this.Data[index * 3 + 2] = rgb.Blue
  }

  /** Moves the palette toward another one, or toward black. With lut only the colors that have something there. */
  Adjust(ratio: number, palette: PaletteClass | null = null, lut: ArrayLike<number> | null = null): void {
    for (let index = 0; index < COLOR_COUNT; index++) {
      if (lut && !lut[index]) continue
      const rgb = this.Get_Color(index)
      rgb.Adjust(ratio, palette ? palette.Get_Color(index) : BlackColor)
      this.Set_Color(index, rgb)
    }
  }

  Closest_Color(rgb: RGBClass): number {
    let closest = 0
    let value = -1
    for (let index = 0; index < COLOR_COUNT; index++) {
      const difference = rgb.Difference(this.Get_Color(index))
      if (value === -1 || difference < value) {
        value = difference
        closest = index
      }
    }
    return closest
  }

  /**
   * Makes this the palette on the screen.
   *
   * Given a time in ticks of 1/60 second, the original fades to it and waits. Here each step of that wait is one
   * call: with the ticks that are left, and with the palette that was on the screen at the beginning.
   */
  Set(time = 0, timer = 0, original: PaletteClass = CurrentPalette): void {
    if (timer <= 0) {
      CurrentPalette.Assign(this)
      return
    }
    const palette = new PaletteClass(original)
    palette.Adjust(Math.trunc(((time - timer) * 256) / time), this)
    CurrentPalette.Assign(palette)
  }
}

/** The palette on the screen. */
export const CurrentPalette = new PaletteClass()

const TIMER_SECOND = 60
const WHITE = 15
const CYCLE_COLOR_START = 6 * 16
const CYCLE_COLOR_COUNT = 7
const CC_PULSE_COLOR = 255
const CC_EMBER_COLOR = CYCLE_COLOR_START + CYCLE_COLOR_COUNT
const STEP_RATE = 20

/** The colors that move by themselves: the glow of the radar box, embers, and water. */
export class ColorCycle {
  private timer = 0
  private ftimer = 0
  private up = false
  private val = 255

  /** Color_Cycle, at a time in ticks of 1/60 second. Changes the palette and sets it. */
  Cycle(palette: PaletteClass, tick: number): void {
    let changed = false
    if (tick >= this.ftimer) {
      this.ftimer = tick + TIMER_SECOND / 6
      this.val += this.up ? STEP_RATE : -STEP_RATE
      if (this.up && this.val > 150) {
        this.val = 150
        this.up = false
      } else if (!this.up && this.val < 0x20) {
        this.val = 0x20
        this.up = true
      }
      const pulse = palette.Get_Color(WHITE)
      pulse.Adjust(this.val, BlackColor)
      palette.Set_Color(CC_PULSE_COLOR, pulse)
      const ember = new RGBClass(255, 80, 80)
      ember.Adjust(this.val, BlackColor)
      palette.Set_Color(CC_EMBER_COLOR, ember)
      changed = true
    }
    if (tick >= this.timer) {
      this.timer = tick + TIMER_SECOND / 4
      const first = palette.Get_Color(CYCLE_COLOR_START + CYCLE_COLOR_COUNT - 1)
      palette.Data.copyWithin((CYCLE_COLOR_START + 1) * 3, CYCLE_COLOR_START * 3, (CYCLE_COLOR_START + CYCLE_COLOR_COUNT - 1) * 3)
      palette.Set_Color(CYCLE_COLOR_START, first)
      changed = true
    }
    if (changed) palette.Set()
  }
}
