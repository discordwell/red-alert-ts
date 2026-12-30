// The pointer, with the shapes of MOUSE.SHP. The original's mouse driver put them on the screen, on top of all that the game draws.

import { Keyboard, Load_Alloc_Data, Map as GameMap, MouseControl } from '../../engine/all.ts'
import { Extract_Shape, Uncompress_Shape, type ShapeType } from '../../formats/shp.ts'
import type { GraphicViewPortClass } from '../screen.ts'

export class PointerClass {
  private readonly Shapes = new Map<number, ShapeType | null>()
  private Mouse = -1
  private IsSmall = false
  /** When the pointer got this shape, in sixtieths of a second. */
  private Since = 0
  private X = 0
  private Y = 0

  /** Whether the mouse is no longer where it was drawn. */
  get HasMoved(): boolean {
    return Keyboard.Mouse_X() !== this.X || Keyboard.Mouse_Y() !== this.Y
  }

  private Shape(frame: number): ShapeType | null {
    let shape = this.Shapes.get(frame)
    if (shape === undefined) {
      const file = Load_Alloc_Data('MOUSE.SHP')
      const packed = file && Extract_Shape(file, frame)
      shape = packed && Uncompress_Shape(packed)
      this.Shapes.set(frame, shape)
    }
    return shape
  }

  /** What Override_Mouse_Shape and AI of MouseClass do in the original: they start a shape anew and let its frames follow each other. */
  Draw(page: GraphicViewPortClass, tick: number): void {
    this.X = Keyboard.Mouse_X()
    this.Y = Keyboard.Mouse_Y()
    if (GameMap.CurrentMouseShape !== this.Mouse || GameMap.IsSmall !== this.IsSmall) {
      this.Mouse = GameMap.CurrentMouseShape
      this.IsSmall = GameMap.IsSmall
      this.Since = tick
    }
    const [start, count, rate, small, hotx, hoty] = MouseControl[this.Mouse]!
    const frame = rate === 0 ? 0 : Math.floor((tick - this.Since) / rate) % count
    const shape = this.Shape((this.IsSmall && small !== -1 ? small : start) + frame)
    if (shape === null) return

    const left = this.X - hotx
    const top = this.Y - hoty
    for (let y = Math.max(0, -top); y < shape.Height && top + y < page.Height; y++) {
      for (let x = Math.max(0, -left); x < shape.Width && left + x < page.Width; x++) {
        const pixel = shape.Pixels[y * shape.Width + x]!
        if (pixel !== 0) page.Put_Pixel(left + x, top + y, pixel)
      }
    }
  }
}
