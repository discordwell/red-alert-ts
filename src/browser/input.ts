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

// Translated to TypeScript and changed: the event handlers of KEYBOARD.CPP and MOUSE.CPP of the SDL port. The browser's events stand in for SDL's.

import * as KN from '../engine/keyboard.ts'
import type { WWKeyboardClass } from '../engine/keyboard.ts'

/** KeyboardEvent.code to the code of the game. Both name the place on the board. Left and right shift, control and alt are one key each. */
const Codes: Readonly<Record<string, number>> = {
  ...Object.fromEntries([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter, index) => [`Key${letter}`, KN.KN_A + index])),
  ...Object.fromEntries([...'1234567890'].flatMap((digit, index) => [[`Digit${digit}`, KN.KN_1 + index], [`Numpad${digit}`, KN.KN_E_END + index]])),
  ...Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`F${index + 1}`, KN.KN_F1 + index])),
  Enter: KN.KN_RETURN, Escape: KN.KN_ESC, Backspace: KN.KN_BACKSPACE, Tab: KN.KN_TAB, Space: KN.KN_SPACE, Minus: KN.KN_MINUS, Equal: KN.KN_EQUAL,
  BracketLeft: KN.KN_LBRACKET, BracketRight: KN.KN_RBRACKET, Backslash: KN.KN_BACKSLASH, Semicolon: KN.KN_SEMICOLON, Quote: KN.KN_SQUOTE,
  Backquote: KN.KN_GRAVE, Comma: KN.KN_COMMA, Period: KN.KN_PERIOD, Slash: KN.KN_SLASH, CapsLock: KN.KN_CAPSLOCK, PrintScreen: KN.KN_PRNTSCRN,
  ScrollLock: KN.KN_SCROLLLOCK, Pause: KN.KN_PAUSE, Insert: KN.KN_INSERT, Home: KN.KN_HOME, PageUp: KN.KN_PGUP, Delete: KN.KN_DELETE, End: KN.KN_END,
  PageDown: KN.KN_PGDN, ArrowRight: KN.KN_RIGHT, ArrowLeft: KN.KN_LEFT, ArrowDown: KN.KN_DOWN, ArrowUp: KN.KN_UP, NumLock: KN.KN_NUMLOCK,
  NumpadDivide: KN.KN_KEYPAD_SLASH, NumpadMultiply: KN.KN_KEYPAD_ASTERISK, NumpadSubtract: KN.KN_KEYPAD_MINUS, NumpadAdd: KN.KN_KEYPAD_PLUS,
  NumpadEnter: KN.KN_KEYPAD_RETURN, NumpadDecimal: KN.VK_DECIMAL, ControlLeft: KN.KN_LCTRL, ControlRight: KN.KN_RCTRL, ShiftLeft: KN.KN_LSHIFT,
  ShiftRight: KN.KN_RSHIFT, AltLeft: KN.KN_LALT, AltRight: KN.KN_RALT,
}

/** MouseEvent.button to the code of the game. */
const Buttons = [KN.KN_LMOUSE, KN.VK_MBUTTON, KN.KN_RMOUSE]

/** Where on the web page the mouse was last seen, also while the game took no input. */
let Seen: { clientX: number; clientY: number } | null = null
for (const type of ['mousemove', 'mousedown'] as const) addEventListener(type, (event) => void (Seen = event), { capture: true })

/** Beside the canvas the mouse stays at its edge, as the original holds it in the window. */
function Move_Mouse(canvas: HTMLCanvasElement, keyboard: WWKeyboardClass, event: MouseEvent): void {
  const box = canvas.getBoundingClientRect()
  const Place = (at: number, size: number, pixels: number): number => Math.max(0, Math.min(pixels - 1, Math.floor((at * pixels) / size)))
  keyboard.MouseX = Place(event.clientX - box.left, box.width, canvas.width)
  keyboard.MouseY = Place(event.clientY - box.top, box.height, canvas.height)
}

/** Follows the pointer all the time, also while the keys and clicks go to something else. A browser tells where it is only when it moves. */
export function Follow_Mouse(canvas: HTMLCanvasElement, keyboard: WWKeyboardClass): void {
  // At the edge it would scroll.
  keyboard.MouseX = canvas.width >> 1
  keyboard.MouseY = canvas.height >> 1
  addEventListener('mousemove', (event) => Move_Mouse(canvas, keyboard, event))
}

/**
 * Sends the keys and the mouse to the queue. `canvas` shows the game's screen: its width and height are those of the screen, whatever size it has on
 * the page. Events come between two ticks, never within one. Returns what ends it.
 */
export function Attach_Input(canvas: HTMLCanvasElement, keyboard: WWKeyboardClass): () => void {
  const { Held, Written } = keyboard

  const Hold = (key: number, down: boolean): void => void (down ? Held.add(key) : Held.delete(key))

  /** The event knows of shift, control and alt also when they were pressed while another window had the keys. */
  const Modifiers = (event: KeyboardEvent | MouseEvent): void => {
    Hold(KN.KN_LSHIFT, event.shiftKey)
    Hold(KN.KN_LCTRL, event.ctrlKey)
    Hold(KN.KN_LALT, event.altKey)
  }

  const Key = (event: KeyboardEvent): void => {
    const key = Codes[event.code]
    if (key === undefined || (event.target instanceof Element && event.target.matches('input, textarea, select, [contenteditable]'))) return
    event.preventDefault()
    const down = event.type === 'keydown'
    Hold(key, down)
    Modifiers(event)
    if (event.key.length === 1 && event.key <= '\xff') Written.set(key | (event.shiftKey ? KN.KN_SHIFT_BIT : 0), event.key)
    keyboard.Put_Key_Message(key, !down)
  }

  /** Beside the canvas the mouse stays at its edge, as the original holds it in the window. */
  const Point = (x: number, y: number): void => {
    const box = canvas.getBoundingClientRect()
    const Place = (at: number, size: number, pixels: number): number => Math.max(0, Math.min(pixels - 1, Math.floor((at * pixels) / size)))
    keyboard.MouseX = Place(x - box.left, box.width, canvas.width)
    keyboard.MouseY = Place(y - box.top, box.height, canvas.height)
  }

  const Move = (event: MouseEvent): void => {
    Point(event.clientX, event.clientY)
    Modifiers(event)
  }

  const Button = (event: MouseEvent): void => {
    const key = Buttons[event.button]
    const down = event.type === 'mousedown'
    if (key === undefined || (!down && !Held.has(key))) return
    event.preventDefault()
    Move(event)
    Hold(key, down)
    keyboard.Put_Mouse_Message(key, keyboard.MouseX, keyboard.MouseY, !down)
  }

  /** Who leaves the page lets go of everything, or a key would stay down for good. */
  const Blur = (): void => {
    for (const key of [...Held]) {
      Held.delete(key)
      if (keyboard.Is_Mouse_Key(key)) keyboard.Put_Mouse_Message(key, keyboard.MouseX, keyboard.MouseY, true)
      else keyboard.Put_Key_Message(key, true)
    }
  }

  // A mission begins with the mouse at rest. Taken to be at 0, 0, it would scroll the view into the corner of the map until it moves.
  if (Seen) {
    Point(Seen.clientX, Seen.clientY)
  } else {
    keyboard.MouseX = canvas.width >> 1
    keyboard.MouseY = canvas.height >> 1
  }

  const ended = new AbortController()
  const { signal } = ended
  addEventListener('keydown', Key, { signal })
  addEventListener('keyup', Key, { signal })
  addEventListener('mousemove', Move, { signal })
  addEventListener('mouseup', Button, { signal })
  addEventListener('blur', Blur, { signal })
  canvas.addEventListener('mousedown', Button, { signal })
  canvas.addEventListener('contextmenu', (event) => event.preventDefault(), { signal })
  return () => ended.abort()
}
