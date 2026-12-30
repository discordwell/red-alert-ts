// Puts what the game has drawn on the page, with the pointer on top.

import '../draw/all.ts'
import { VisiblePage } from '../draw/shared.ts'
import { ScreenClass } from '../present.ts'
import { GraphicBufferClass } from '../screen.ts'
import { PointerClass } from './pointer.ts'

const WIDTH = 640
const HEIGHT = 400

export class ViewClass {
  private readonly Screen: ScreenClass
  private readonly Page = new GraphicBufferClass(WIDTH, HEIGHT)
  private readonly Pointer = new PointerClass()

  constructor(canvas: HTMLCanvasElement) {
    this.Screen = new ScreenClass(canvas, WIDTH, HEIGHT)
  }

  Show(tick: number, pointer: boolean): void {
    this.Page.Buffer.set(VisiblePage.Buffer)
    if (pointer) this.Pointer.Draw(this.Page, tick)
    this.Screen.Present(this.Page)
  }
}
