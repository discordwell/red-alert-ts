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

// Translated to TypeScript and changed: KEYBOARD.H and KEYBOARD.CPP of the SDL port, and KEY.CPP of the first release.

/** Bits beside the code of a key. */
export const KN_SHIFT_BIT = 0x100, KN_CTRL_BIT = 0x200, KN_ALT_BIT = 0x400, KN_RLSE_BIT = 0x800, KN_BUTTON = 0x8000

export const KN_NONE = 0

/** KeyNumType. The codes are those of the SDL port, which count the places on the board and not the letters. */
export const
  KN_LMOUSE = 1, KN_RMOUSE = 2, VK_MBUTTON = 3, KN_A = 4, KN_B = 5, KN_C = 6, KN_D = 7, KN_E = 8, KN_F = 9, KN_G = 10, KN_H = 11, KN_I = 12,
  KN_J = 13, KN_K = 14, KN_L = 15, KN_M = 16, KN_N = 17, KN_O = 18, KN_P = 19, KN_Q = 20, KN_R = 21, KN_S = 22, KN_T = 23, KN_U = 24,
  KN_V = 25, KN_W = 26, KN_X = 27, KN_Y = 28, KN_Z = 29, KN_1 = 30, KN_2 = 31, KN_3 = 32, KN_4 = 33, KN_5 = 34, KN_6 = 35, KN_7 = 36,
  KN_8 = 37, KN_9 = 38, KN_0 = 39, KN_KEYPAD_RETURN = 40, KN_RETURN = 40, KN_ESC = 41, KN_BACKSPACE = 42, KN_TAB = 43, KN_SPACE = 44,
  KN_MINUS = 45, KN_EQUAL = 46, KN_LBRACKET = 47, KN_RBRACKET = 48, KN_BACKSLASH = 49, KN_SEMICOLON = 51, KN_SQUOTE = 52, KN_GRAVE = 53,
  KN_COMMA = 54, KN_PERIOD = 55, KN_SLASH = 56, KN_CAPSLOCK = 57, KN_F1 = 58, KN_F2 = 59, KN_F3 = 60, KN_F4 = 61, KN_F5 = 62, KN_F6 = 63,
  KN_F7 = 64, KN_F8 = 65, KN_F9 = 66, KN_F10 = 67, KN_F11 = 68, KN_F12 = 69, KN_PRNTSCRN = 70, KN_SCROLLLOCK = 71, KN_PAUSE = 72,
  KN_E_INSERT = 73, KN_INSERT = 73, KN_HOME = 74, KN_UPLEFT = 74, KN_PGUP = 75, KN_UPRIGHT = 75, KN_DELETE = 76, KN_E_DELETE = 76,
  KN_DOWNLEFT = 77, KN_END = 77, KN_DOWNRIGHT = 78, KN_PGDN = 78, KN_RIGHT = 79, KN_LEFT = 80, KN_DOWN = 81, KN_UP = 82, KN_NUMLOCK = 83,
  KN_KEYPAD_SLASH = 84, KN_KEYPAD_ASTERISK = 85, KN_KEYPAD_MINUS = 86, KN_KEYPAD_PLUS = 87, KN_E_END = 89, KN_E_DOWN = 90, KN_E_PGDN = 91,
  KN_E_LEFT = 92, KN_CENTER = 93, KN_E_RIGHT = 94, KN_E_HOME = 95, KN_E_UP = 96, KN_E_PGUP = 97, VK_NUMPAD0 = 98, VK_DECIMAL = 99,
  KN_LCTRL = 224, KN_RCTRL = 224, KN_LSHIFT = 225, KN_RSHIFT = 225, KN_LALT = 226, KN_RALT = 226

/** The number that the Windows version has for each key. REDALERT.INI holds these. */
const VirtualKey = new Map<number, number>([
  [KN_LMOUSE, 1], [KN_RMOUSE, 2], [VK_MBUTTON, 4], [KN_BACKSPACE, 8], [KN_TAB, 9], [KN_RETURN, 13], [KN_LSHIFT, 16], [KN_LCTRL, 17], [KN_LALT, 18],
  [KN_PAUSE, 19], [KN_CAPSLOCK, 20], [KN_ESC, 27], [KN_SPACE, 32], [KN_PGUP, 33], [KN_PGDN, 34], [KN_END, 35], [KN_HOME, 36], [KN_LEFT, 37], [KN_UP, 38],
  [KN_RIGHT, 39], [KN_DOWN, 40], [KN_PRNTSCRN, 44], [KN_INSERT, 45], [KN_DELETE, 46], [KN_0, 48],
  ...Array.from({ length: 9 }, (_, index) => [KN_1 + index, 49 + index] as const),
  ...Array.from({ length: 26 }, (_, index) => [KN_A + index, 65 + index] as const),
  [VK_NUMPAD0, 96], ...Array.from({ length: 9 }, (_, index) => [KN_E_END + index, 97 + index] as const),
  [KN_KEYPAD_ASTERISK, 106], [KN_KEYPAD_PLUS, 107], [KN_KEYPAD_MINUS, 109], [VK_DECIMAL, 110], [KN_KEYPAD_SLASH, 111],
  ...Array.from({ length: 12 }, (_, index) => [KN_F1 + index, 112 + index] as const),
  [KN_NUMLOCK, 144], [KN_SCROLLLOCK, 145], [KN_SEMICOLON, 186], [KN_EQUAL, 187], [KN_COMMA, 188], [KN_MINUS, 189], [KN_PERIOD, 190], [KN_SLASH, 191],
  [KN_GRAVE, 192], [KN_LBRACKET, 219], [KN_BACKSLASH, 220], [KN_RBRACKET, 221], [KN_SQUOTE, 222],
])
const KeyOfVirtual = new Map([...VirtualKey].map(([key, virtual]) => [virtual, key]))

const MODIFIERS = KN_SHIFT_BIT | KN_CTRL_BIT | KN_ALT_BIT
export const To_Virtual_Key = (key: number): number => (VirtualKey.get(key & 0xff) ?? KN_NONE) | (key & MODIFIERS)
export const From_Virtual_Key = (key: number): number => (KeyOfVirtual.get(key & 0xff) ?? KN_NONE) | (key & MODIFIERS)

/** What the keys from KN_A to KN_SLASH write on an American keyboard. */
const Unshifted = 'abcdefghijklmnopqrstuvwxyz1234567890\r\x1b\b\t -=[]\\\0;\'`,./'

/** The queue of keys and clicks. input.ts fills it between two ticks, and the game takes from it where Main_Loop calls Map.Input. */
export class WWKeyboardClass {
  /** Where the mouse was at the click that Get returned last. */
  MouseQX = 0
  MouseQY = 0
  /** Where the mouse is now, in pixels of the game's screen. */
  MouseX = 0
  MouseY = 0
  /** The keys and buttons that are held down. */
  readonly Held = new Set<number>()
  /** What each key wrote last. Only the browser knows the player's layout. */
  readonly Written = new Map<number, string>()

  /** Holds codes, and behind the code of a mouse button the place of the click. */
  private readonly Buffer = new Uint16Array(256)
  private Head = 0
  private Tail = 0

  Is_Mouse_Key(key: number): boolean {
    key &= 0xff
    return key === KN_LMOUSE || key === KN_RMOUSE || key === VK_MBUTTON
  }

  /** The next key without taking it, or KN_NONE. */
  Check(): number {
    return this.Head === this.Tail ? KN_NONE : this.Buffer[this.Head]!
  }

  /** Takes the next key. The original waits for one if there is none; a browser cannot wait, so this returns KN_NONE. */
  Get(): number {
    const key = this.Fetch_Element()
    if (this.Is_Mouse_Key(key)) {
      this.MouseQX = this.Fetch_Element()
      this.MouseQY = this.Fetch_Element()
    }
    return key
  }

  private Fetch_Element(): number {
    if (this.Head === this.Tail) return 0
    const value = this.Buffer[this.Head]!
    this.Head = (this.Head + 1) & 255
    return value
  }

  Put(key: number): boolean {
    const next = (this.Tail + 1) & 255
    if (next === this.Head) return false
    this.Buffer[this.Tail] = key
    this.Tail = next
    return true
  }

  /** The SDL port sets the shift bit also while caps lock or num lock is on, and then S no longer means stop. Here only the shift key sets it. */
  Put_Key_Message(vk_key: number, release = false): boolean {
    if (!this.Is_Mouse_Key(vk_key)) {
      if (this.Down(KN_LSHIFT)) vk_key |= KN_SHIFT_BIT
      if (this.Down(KN_LCTRL)) vk_key |= KN_CTRL_BIT
      if (this.Down(KN_LALT)) vk_key |= KN_ALT_BIT
    }
    if (release) vk_key |= KN_RLSE_BIT
    return this.Put(vk_key)
  }

  /** Keeps a click only if its place fits in as well. */
  Put_Mouse_Message(vk_key: number, x: number, y: number, release = false): boolean {
    if (((this.Head - this.Tail - 1) & 255) < 3) return false
    return this.Put_Key_Message(vk_key, release) && this.Put(x) && this.Put(y)
  }

  /** The character that a key writes, or 0. */
  To_ASCII(key: number): number {
    if (key & KN_RLSE_BIT) return 0
    const written = this.Written.get(key & (KN_SHIFT_BIT | 0xff))
    return (written ?? Unshifted[(key & 0xff) - KN_A] ?? '\0').charCodeAt(0)
  }

  Clear(): void {
    this.Head = this.Tail
  }

  Down(key: number): boolean {
    return this.Held.has(key & 0xff)
  }

  Mouse_X(): number {
    return this.MouseX
  }

  Mouse_Y(): number {
    return this.MouseY
  }
}
