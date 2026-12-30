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

// Translated to TypeScript and changed: INI.CPP, INI.H, READLINE.CPP and, as far as it needs no types of the game, CCINI.CPP.

import { Base64Pipe, Base64Straw } from './base64.ts'
import { Calculate_CRC } from './crc.ts'
import { IndexClass } from './inisearch.ts'
import { BufferPipe, type Pipe } from './pipe.ts'
import { PKey } from './pk.ts'
import { SHAPipe } from './sha.ts'
import { BufferStraw, type Straw } from './straw.ts'

/*
**	A string holds one byte per character here, so that a file with letters beyond ASCII goes in and out unchanged. Turning the bytes
**	into letters is the business of whoever shows them.
*/

const MAX_LINE_LENGTH = 128

/** Strips the white space of the C library from both ends. */
export function strtrim(text: string): string {
  return text.replace(/^[ \t-\r]+|[ \t-\r]+$/g, '')
}

/** The next line without white space around it, cut to 127 characters. Null at the end of the file, even when that has a last line without an end. */
export function Read_Line(file: Straw): string | null {
  const c = new Uint8Array(1)
  let line = ''
  for (;;) {
    if (file.Get(c) !== 1) return null
    if (c[0] === 0x0a) break
    if (c[0] !== 0x0d && line.length + 1 < MAX_LINE_LENGTH) line += String.fromCharCode(c[0]!)
  }
  const end = line.indexOf('\0')
  return strtrim(end === -1 ? line : line.slice(0, end))
}

function Is_Section(line: string): boolean {
  return line.startsWith('[') && line.includes(']')
}

function Remove<T>(list: T[], element: T): void {
  list.splice(list.indexOf(element), 1)
}

class INIEntry {
  readonly Entry: string
  readonly Value: string

  constructor(entry: string, value: string) {
    this.Entry = entry
    this.Value = value
  }
}

class INISection {
  readonly Section: string
  readonly EntryList: INIEntry[] = []
  readonly EntryIndex = new IndexClass<INIEntry>()

  constructor(section: string) {
    this.Section = section
  }

  Add_Entry(entry: INIEntry): void {
    this.EntryIndex.Add_Index(Calculate_CRC(entry.Entry), entry)
    this.EntryList.push(entry)
  }

  Find_Entry(entry: string): INIEntry | null {
    return this.EntryIndex.Fetch_Index(Calculate_CRC(entry))
  }

  Remove_Entry(entry: INIEntry): void {
    this.EntryIndex.Remove_Index(Calculate_CRC(entry.Entry))
    Remove(this.EntryList, entry)
  }
}

/** The entries of an INI file. Sections and entries are found by the checksum of their name, so upper and lower case differ. */
export class INIClass {
  private readonly SectionList: INISection[] = []
  private readonly SectionIndex = new IndexClass<INISection>()
  /** The hash of the content, or null when it is not known. */
  private Digest: Uint8Array | null = null

  /** Removes an entry, a section or everything. */
  Clear(section: string | null = null, entry: string | null = null): void {
    if (section === null) {
      this.SectionList.length = 0
      this.SectionIndex.Clear()
      return
    }
    const secptr = this.Find_Section(section)
    if (secptr === null) return
    if (entry !== null) {
      const entptr = secptr.Find_Entry(entry)
      if (entptr !== null) secptr.Remove_Entry(entptr)
    } else {
      this.SectionIndex.Remove_Index(Calculate_CRC(secptr.Section))
      Remove(this.SectionList, secptr)
    }
  }

  /**
   * Adds the content of a file. Returns 0 when it has no section, 1 when it is loaded, and 2 when it is loaded but does not match the digest
   * that it carries. In the fork the 2 has become a 1, since `bool` is no longer an `int` there.
   */
  Load(file: Straw | Uint8Array, withdigest = false): number {
    const straw = file instanceof Uint8Array ? new BufferStraw(file) : file
    const ok = this.Load_Sections(straw)
    this.Digest = null
    if (!ok) return 0
    if (withdigest) {
      const digest = new Uint8Array(20)
      if (this.Get_UUBlock('Digest', digest) > 0) {
        this.Clear('Digest')
        const actual = this.Calculate_Message_Digest()
        if (digest.some((byte, index) => byte !== actual[index])) return 2
      }
    }
    return 1
  }

  private Load_Sections(file: Straw): boolean {
    let line: string | null
    do {
      line = Read_Line(file)
      if (line === null) return false
    } while (!Is_Section(line))

    while (line !== null) {
      const secptr = new INISection(strtrim(line.slice(1, line.indexOf(']'))))
      while ((line = Read_Line(file)) !== null && !Is_Section(line)) {
        const comment = line.indexOf(';')
        if (comment !== -1) line = line.slice(0, comment)
        const divider = line.indexOf('=')
        if (divider === -1) continue
        const entry = strtrim(line.slice(0, divider))
        const value = strtrim(line.slice(divider + 1))
        if (entry !== '' && value !== '') secptr.Add_Entry(new INIEntry(entry, value))
      }
      if (secptr.EntryList.length > 0) this.Add_Section(secptr)
    }
    return true
  }

  private Add_Section(secptr: INISection): void {
    this.SectionIndex.Add_Index(Calculate_CRC(secptr.Section), secptr)
    this.SectionList.push(secptr)
  }

  /** Writes everything, with a digest of the content if wanted. Returns the number of bytes. */
  Save(pipe: Pipe, withdigest = false): number {
    if (withdigest) {
      this.Clear('Digest')
      this.Put_UUBlock('Digest', this.Calculate_Message_Digest())
    }
    let total = 0
    const Put = (text: string) => (total += pipe.Put(Uint8Array.from(text, (char) => char.charCodeAt(0))))
    for (const secptr of this.SectionList) {
      Put(`[${secptr.Section}]\r\n`)
      for (const entry of secptr.EntryList) Put(`${entry.Entry}=${entry.Value}\r\n`)
      Put('\r\n')
    }
    total += pipe.End()
    if (withdigest) this.Clear('Digest')
    return total
  }

  private Calculate_Message_Digest(): Uint8Array {
    const sha = new SHAPipe()
    this.Save(sha)
    this.Digest = sha.Result()
    return this.Digest
  }

  /** A number that tells files apart. */
  Get_Unique_ID(): number {
    return Calculate_CRC(this.Digest ?? this.Calculate_Message_Digest())
  }

  Is_Loaded(): boolean {
    return this.SectionList.length > 0
  }

  private Find_Section(section: string): INISection | null {
    return this.SectionIndex.Fetch_Index(Calculate_CRC(section))
  }

  private Find_Entry(section: string, entry: string): INIEntry | null {
    return this.Find_Section(section)?.Find_Entry(entry) ?? null
  }

  Is_Present(section: string, entry: string | null = null): boolean {
    return entry === null ? this.Find_Section(section) !== null : this.Find_Entry(section, entry) !== null
  }

  Section_Count(): number {
    return this.SectionIndex.Count()
  }

  Entry_Count(section: string): number {
    return this.Find_Section(section)?.EntryIndex.Count() ?? 0
  }

  /** The name of an entry by its position. */
  Get_Entry(section: string, index: number): string | null {
    return this.Find_Section(section)?.EntryList[index]?.Entry ?? null
  }

  /** The value of an entry, cut to what fits into the `size` bytes that the original's caller has for it. */
  Get_String(section: string, entry: string | null, defvalue: string | null = null, size = 128): string {
    if (size <= 0 || entry === null) return ''
    const value = this.Find_Entry(section, entry)?.Value ?? defvalue ?? ''
    return strtrim(value.slice(0, size - 1))
  }

  Put_String(section: string, entry: string, string: string): void {
    let secptr = this.Find_Section(section)
    if (secptr === null) {
      secptr = new INISection(section)
      this.Add_Section(secptr)
    }
    const entryptr = secptr.Find_Entry(entry)
    if (entryptr !== null) secptr.Remove_Entry(entryptr)
    if (string !== '') secptr.Add_Entry(new INIEntry(entry, string))
  }

  /** Takes a decimal number, or a hexadecimal one as `$1F` or `1Fh`. */
  Get_Int(section: string, entry: string, defvalue = 0): number {
    const value = this.Find_Entry(section, entry)?.Value
    if (value === undefined) return defvalue
    if (value.startsWith('$')) return Scan_Hex(value.slice(1), defvalue)
    if (/h$/i.test(value)) return Scan_Hex(value, defvalue)
    return atoi(value)
  }

  /** Format 0 writes a decimal number, 1 a hexadecimal one as `1Fh`, and 2 as `$1F`. */
  Put_Int(section: string, entry: string, number: number, format = 0): void {
    const hex = (number >>> 0).toString(16).toUpperCase()
    this.Put_String(section, entry, format === 1 ? `${hex}h` : format === 2 ? `$${hex}` : String(number))
  }

  Get_Hex(section: string, entry: string, defvalue = 0): number {
    const value = this.Find_Entry(section, entry)?.Value
    return value === undefined ? defvalue : Scan_Hex(value, defvalue)
  }

  Put_Hex(section: string, entry: string, number: number): void {
    this.Put_String(section, entry, (number >>> 0).toString(16).toUpperCase())
  }

  /** Goes by the first letter: yes, true and 1, or no, false and 0. */
  Get_Bool(section: string, entry: string, defvalue = false): boolean {
    const value = this.Find_Entry(section, entry)?.Value ?? ''
    if (/^[YT1]/i.test(value)) return true
    if (/^[NF0]/i.test(value)) return false
    return defvalue
  }

  Put_Bool(section: string, entry: string, value: boolean): void {
    this.Put_String(section, entry, value ? 'yes' : 'no')
  }

  /** The values of a section as one text of fewer than `len` bytes, with a space between them. */
  Get_TextBlock(section: string, len: number): string {
    if (len <= 1) return ''
    let buffer = ''
    const elen = this.Entry_Count(section)
    for (let index = 0; index < elen; index++) {
      if (index > 0) buffer += ' '
      buffer += this.Get_String(section, this.Get_Entry(section, index), '', len - buffer.length)
      if (len - buffer.length <= 1) break
    }
    return buffer
  }

  /** Stores a text in lines of fewer than 75 bytes. A word that is longer ends it. */
  Put_TextBlock(section: string, text: string): void {
    this.Clear(section)
    for (let index = 1; text !== ''; index++) {
      let count = Math.min(text.length, 75)
      if (count === 75) {
        do count--
        while (count > 0 && !/[ \t-\r]/.test(text[count]!))
        if (count === 0) break
      }
      this.Put_String(section, String(index), strtrim(text.slice(0, count)))
      text = text.slice(count)
    }
  }

  /** Decodes the Base64 of a section into `block` and returns the number of bytes. */
  Get_UUBlock(section: string, block: Uint8Array): number {
    const b64pipe = new Base64Pipe(Base64Pipe.DECODE)
    b64pipe.Put_To(new BufferPipe(block))
    let total = 0
    const counter = this.Entry_Count(section)
    for (let index = 0; index < counter; index++) {
      const value = this.Get_String(section, this.Get_Entry(section, index), '=')
      total += b64pipe.Put(Uint8Array.from(value, (char) => char.charCodeAt(0)))
    }
    return total + b64pipe.End()
  }

  /** Replaces a section with `block` as Base64, in numbered lines of 70 characters. */
  Put_UUBlock(section: string, block: Uint8Array): void {
    if (block.length === 0) return
    this.Clear(section)
    const bstraw = new Base64Straw(Base64Straw.ENCODE)
    bstraw.Get_From(new BufferStraw(block))
    const buffer = new Uint8Array(70)
    for (let counter = 1; ; counter++) {
      const length = bstraw.Get(buffer)
      if (length === 0) break
      this.Put_String(section, String(counter), String.fromCharCode(...buffer.subarray(0, length)))
    }
  }

  /** The fast key has a known exponent, and the slow one its own. */
  Get_PKey(fast: boolean): PKey {
    const key = new PKey()
    const buffer = new Uint8Array(512)
    if (fast) {
      key.Set_Fast_Exponent()
    } else {
      this.Get_UUBlock('PrivateKey', buffer)
      key.Decode_Exponent(buffer)
    }
    this.Get_UUBlock('PublicKey', buffer)
    key.Decode_Modulus(buffer)
    return key
  }
}

/** Keeps the lower 32 bits, as a signed number. */
function To_Int(number: bigint): number {
  return Number(BigInt.asIntN(32, number))
}

/** The atoi of the C library. Other than parseInt it takes only ASCII for white space. */
function atoi(text: string): number {
  return To_Int(BigInt(/^[ \t-\r]*([+-]?\d+)/.exec(text)?.[1] ?? 0))
}

/** The %x of the C library, which takes a lone `0x` for 0. */
function Scan_Hex(text: string, defvalue: number): number {
  const [, sign, prefix, digits] = /^[ \t-\r]*([+-]?)(0x)?([0-9a-f]*)/i.exec(text)!
  if (!prefix && !digits) return defvalue
  const number = BigInt(`0x0${digits}`)
  return To_Int(sign === '-' ? -number : number)
}
