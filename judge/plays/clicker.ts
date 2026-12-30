// Plays a mission in the port with mouse and keyboard, by chance but mostly where something is, and writes down what he does for -clicks.
// It takes the options of judge/port.ts, and -player and -out as generate.ts does. Player 0 does what the script of the mission says: see ../missions.

import { writeFileSync } from 'node:fs'
import * as ra from '../../src/engine/all.ts'
import { Main_Loop, Start_Mission, Start_Skirmish } from '../../src/engine/index.ts'
import { parseRun } from '../options.ts'
import { Dice } from './dice.ts'

const { G, Keyboard, KN_LMOUSE, KN_RMOUSE, Map } = ra
const { run, data, rest } = parseRun(process.argv.slice(2), 'player', 'out')
if (rest.out === undefined) throw new Error('where shall the clicks go (-out)?')
if (run.skirmish === undefined) Start_Mission(run.mission, run.seed, run.difficulty, data)
else Start_Skirmish(run.mission, run.skirmish.split(' ').map(Number), run.seed, run.difficulty, data)

const { player = '1' } = rest
const dice = new Dice(Number(player))
const lines: string[] = []
/** What he does in the next steps, a thing in each. */
const plan: (() => void)[] = []
let step = -1

const [WIDTH, HEIGHT] = [640, 400]
/** The field without its edge, where the view would scroll. */
const field = (): [number, number] => [5 + dice.below(470), 20 + dice.below(370)]

const move = (x: number, y: number) => () => {
  Keyboard.MouseX = Math.max(0, Math.min(WIDTH - 1, x))
  Keyboard.MouseY = Math.max(0, Math.min(HEIGHT - 1, y))
  lines.push(`${step} move ${Keyboard.MouseX} ${Keyboard.MouseY}`)
}
const press = (key: number, down: boolean) => () => {
  if (down) Keyboard.Held.add(key)
  else Keyboard.Held.delete(key)
  if (key === KN_LMOUSE || key === KN_RMOUSE) Keyboard.Put_Mouse_Message(key, Keyboard.MouseX, Keyboard.MouseY, !down)
  else Keyboard.Put_Key_Message(key, !down)
  lines.push(`${step} ${down ? 'down' : 'up'} ${key}`)
}
const wait = (steps: number): void => {
  for (let i = 0; i < steps; i++) plan.push(() => {})
}
const holding = (key: number, what: () => void): void => {
  if (key) plan.push(press(key, true))
  what()
  if (key) plan.push(press(key, false))
}
const click = (x: number, y: number, held = 0, button: number = KN_LMOUSE): void =>
  holding(held, () => {
    plan.push(move(x, y))
    wait(dice.below(4))
    plan.push(press(button, true))
    wait(dice.below(4))
    plan.push(press(button, false))
  })

/** About where an object stands on the screen. */
function place(object: ra.ObjectClass): [number, number] {
  const [x, y] = [{ Value: 0 }, { Value: 0 }]
  Map.Coord_To_Pixel(object.Center_Coord(), x, y)
  return [Map.TacPixelX + x.Value + dice.below(13) - 6, Map.TacPixelY + y.Value + dice.below(13) - 6]
}
function onScreen(mine: boolean): ra.ObjectClass[] {
  return ra.DisplayClass.Layer[ra.LAYER_GROUND]!.Objects.filter((object) => {
    const [x, y] = place(object)
    return object.Is_Techno() && ra.Houses.Deref((object as ra.TechnoClass).House) === G.PlayerPtr === mine && x > 3 && x < 470 && y > 20 && y < 396
  })
}
function buttons(): ra.GadgetClass[] {
  const found: ra.GadgetClass[] = []
  for (let gadget = ra.GScreenClass.Buttons; gadget; gadget = gadget.Get_Next()) if (!gadget.IsDisabled && gadget.Width < 400) found.push(gadget)
  return found
}

const KEYS = [
  ra.KN_S, ra.KN_G, ra.KN_X, ra.KN_N, ra.KN_B, ra.KN_F, ra.KN_H, ra.KN_HOME, ra.KN_E, ra.KN_T, ra.KN_Y, ra.KN_U, ra.KN_UP, ra.KN_DOWN, ra.KN_ESC, ra.KN_1,
  ra.KN_2, ra.KN_3, ra.KN_F9, ra.KN_F10, ra.KN_A,
]
/** Shift, control or alt, but mostly none. */
const held = (percent: number): number => (dice.chance(percent) ? dice.pick([ra.KN_LCTRL, ra.KN_LALT, ra.KN_LSHIFT, ra.KN_Q]) : 0)

const ACTS: readonly [percent: number, act: () => void][] = [
  [28, () => { const [object] = dice.some(onScreen(true), 1); if (object) click(...place(object), held(20)) }],
  [8, () => { const [object] = dice.some(onScreen(false), 1); if (object) click(...place(object), held(20)) }],
  [16, () => click(...field(), held(25))],
  [6, () => click(...field(), 0, KN_RMOUSE)],
  [9, () => { // a box around some
    const [x, y] = field()
    plan.push(move(x, y), press(KN_LMOUSE, true))
    wait(2)
    plan.push(move(x + dice.below(300) - 150, y + dice.below(200) - 100))
    wait(dice.below(8))
    plan.push(press(KN_LMOUSE, false))
  }],
  [20, () => { // sidebar, radar and the bar at the top
    const { X, Y, Width, Height } = dice.pick(buttons())
    click(X + dice.below(Width), Y + dice.below(Height), held(10), dice.chance(12) ? KN_RMOUSE : KN_LMOUSE)
  }],
  [8, () => holding(held(50), () => { const key = dice.pick(KEYS); plan.push(press(key, true)); wait(dice.below(3)); plan.push(press(key, false)) })],
  [5, () => { // to the edge, and the view scrolls
    const [x, y] = field()
    plan.push(dice.pick([move(0, y), move(WIDTH - 1, y), move(x, 0), move(x, HEIGHT - 1)]))
    wait(5 + dice.below(50))
    plan.push(move(...field()))
  }],
]

function think(): void {
  let chance = dice.below(100)
  for (const [percent, act] of ACTS) if ((chance -= percent) < 0) { act(); break }
  wait(dice.below(dice.chance(33) ? 60 : 12))
}

/** What the script of a mission does things with. Each `yield` is a sixtieth of a second. */
export class Hand {
  *wait(steps: number): Generator<void> {
    for (let i = 0; i < steps; i++) yield
  }

  *move(x: number, y: number): Generator<void> {
    move(x, y)()
    yield
  }

  *press(...keys: number[]): Generator<void> {
    for (const key of keys) press(key, true)(), yield
  }

  *release(...keys: number[]): Generator<void> {
    for (const key of keys) press(key, false)(), yield
  }

  /** Presses a key and lets it go, while others are held down. */
  *key(key: number, ...held: number[]): Generator<void> {
    yield* this.press(...held, key)
    yield* this.release(key, ...held)
  }

  /** A click on a pixel. The pointer rests there for a moment, since the game has to see it first. */
  *click(x: number, y: number, { button = KN_LMOUSE, held = [] }: { button?: number; held?: readonly number[] } = {}): Generator<void> {
    yield* this.move(x, y)
    yield* this.press(...held)
    yield* this.wait(8)
    yield* this.key(button)
    yield* this.release(...held)
  }

  /** Moves the pointer to the edges of the screen until a coordinate is well inside the field. */
  *view(coord: number): Generator<void> {
    const [column, row] = [ra.Cell_X(ra.Coord_Cell(coord)), ra.Cell_Y(ra.Coord_Cell(coord))]
    for (let steps = 0; steps < 2000; steps++) {
      const corner = ra.Coord_Cell(Map.DesiredTacticalCoord)
      const [x, y] = [column - ra.Cell_X(corner), row - ra.Cell_Y(corner)]
      const left = x < 4 && ra.Cell_X(corner) > Map.MapCellX
      const right = x > 15 && ra.Cell_X(corner) + 20 < Map.MapCellX + Map.MapCellWidth
      const up = y < 4 && ra.Cell_Y(corner) > Map.MapCellY
      const down = y > 11 && ra.Cell_Y(corner) + 16 < Map.MapCellY + Map.MapCellHeight
      if (!left && !right && !up && !down) break
      yield* this.move(left ? 0 : right ? WIDTH - 1 : 240, up ? 0 : down ? HEIGHT - 1 : 200)
    }
    yield* this.move(240, 200)
    yield* this.wait(3)
  }

  /** Where the pointer finds an object. The middle of a building may be too far from the middle of each of its cells. */
  spot(what: ra.ObjectClass | number): number {
    if (typeof what === 'number') return ra.Cell_Coord(what)
    const cells = what.Occupy_List().filter((offset) => offset !== ra.REFRESH_EOL).map((offset) => ra.Cell_Coord(ra.Coord_Cell(what.Coord) + offset))
    return [what.Center_Coord(), ...cells].find((coord) => Map.Close_Object(coord) === what) ?? what.Center_Coord()
  }

  /** The pixel of a coordinate. */
  pixel(coord: number): [number, number] {
    const [x, y] = [{ Value: 0 }, { Value: 0 }]
    if (!Map.Coord_To_Pixel(coord, x, y)) throw new Error(`${ra.Frame}: ${coord} is not in view`)
    return [Map.TacPixelX + x.Value, Map.TacPixelY + y.Value]
  }

  /** A click on an object or a cell, wherever it is. */
  *on(what: ra.ObjectClass | number, how: { button?: number; held?: readonly number[] } = {}): Generator<void> {
    yield* this.view(this.spot(what))
    yield* this.click(...this.pixel(this.spot(what)), how)
  }

  /** A click on an icon of the sidebar, which is scrolled there first. */
  *icon(rtti: number, id: number, button: number = KN_LMOUSE): Generator<void> {
    const strip = Map.Column.find((column) => column.Buildables.slice(0, column.BuildableCount).some((one) => one.BuildableType === rtti && one.BuildableID === id))
    if (strip === undefined) throw new Error(`${ra.Frame}: no icon ${rtti} ${id} in the sidebar`)
    const index = strip.Buildables.findIndex((one) => one.BuildableType === rtti && one.BuildableID === id)
    for (;;) {
      const slot = index - strip.TopIndex
      const { X, Y, Width, Height } = slot < 0 ? ra.StripClass.UpButton[strip.ID]! : slot > 3 ? ra.StripClass.DownButton[strip.ID]! : ra.StripClass.SelectButton[strip.ID]![slot]!
      yield* this.click(X + (Width >> 1), Y + (Height >> 1), { button })
      if (slot >= 0 && slot <= 3) return
      yield* this.wait(20)
    }
  }
}

const own: Generator<void> | null = player === '0' ? (await import(`../missions/${run.mission}.ts`)).default(new Hand()) : null

function next(): void {
  step++
  if (own !== null) return void own.next()
  if (plan.length === 0) think()
  plan.shift()?.()
}

Keyboard.MouseX = 240
Keyboard.MouseY = 200
let failure: unknown = null
try {
  for (let tick = 0; tick < run.ticks; tick++) {
    Main_Loop(next, () => {
      G.PlayerWins = G.PlayerLoses = G.PlayerRestarts = false
      G.SpecialDialog = ra.SDLG_NONE
    })
    for (let left = ra.FrameTimer; --left > 0; ) {
      next()
      ra.Process_Input()
    }
  }
} catch (error) {
  // The clicks up to here still lead both sides to the place
  failure = error
}
writeFileSync(rest.out, lines.map((line) => `${line}\n`).join(''))
if (failure !== null) {
  console.error(`the port stopped at tick ${ra.Frame}:`, failure)
  process.exitCode = 1
}
