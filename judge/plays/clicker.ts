// Plays a mission in the port with mouse and keyboard, by chance but mostly where something is, and writes down what he does for -clicks.
// It takes the options of judge/port.ts, and -player and -out as generate.ts does.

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

const dice = new Dice(Number(rest.player ?? 1))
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

function next(): void {
  step++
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
