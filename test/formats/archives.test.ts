/*
**	The expected sizes and hashes come from the original's own C++ and assembly, run over the same bytes.
*/

import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

import { Base64Straw } from '../../src/formats/base64.ts'
import { INIClass } from '../../src/formats/ini.ts'
import { LCWPipe, LCWStraw } from '../../src/formats/lcw.ts'
import { FastKey, MixFileClass } from '../../src/formats/mixfile.ts'
import { FilePipe, type Pipe } from '../../src/formats/pipe.ts'
import { BufferStraw, type Straw } from '../../src/formats/straw.ts'

const hash = (data: Uint8Array | string) => createHash('sha1').update(data).digest('hex').slice(0, 12)
const summary = (data: Uint8Array) => `${data.length}:${hash(data)}`

/** Pushes data through a chain of pipes, in parts, and returns what comes out. */
function push(data: Uint8Array, ...pipes: Pipe[]): Uint8Array {
  const file = new FilePipe()
  pipes.forEach((pipe, index) => pipe.Put_To(pipes[index + 1] ?? file))
  for (let at = 0; at < data.length; at += 333) pipes[0]!.Put(data.subarray(at, at + 333))
  pipes[0]!.End()
  return file.Result()
}

/** Draws data through a chain of straws, in parts, and returns what comes out. */
function draw(data: Uint8Array, ...straws: Straw[]): Uint8Array {
  straws.forEach((straw, index) => straw.Get_From(straws[index - 1] ?? new BufferStraw(data)))
  const parts: Uint8Array[] = []
  for (;;) {
    const part = new Uint8Array(777)
    const length = straws[straws.length - 1]!.Get(part)
    if (length === 0) return Buffer.concat(parts)
    parts.push(part.subarray(0, length))
  }
}

/** Bytes with runs, repeats and noise in them. */
function sample(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  let seed = 1
  const next = (range: number) => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
    return (seed >>> 8) % range
  }
  for (let at = 0; at < length; ) {
    const count = 1 + next(120)
    const kind = next(4)
    const from = next(at + 1)
    const value = next(256)
    for (const end = Math.min(length, at + count); at < end; at++) {
      if (kind === 0) bytes[at] = value
      else if (kind === 1) bytes[at] = next(256)
      else if (kind === 2 && at > from) bytes[at] = bytes[from + ((at - from) % count)]!
      else bytes[at] = next(4)
    }
  }
  return bytes
}

const data = sample(50000)

test('a map pack is compressed as by the original', () => {
  const packed = push(data, new LCWPipe())
  assert.equal(summary(packed), '21066:f32039f3fde3')
  assert.equal(summary(draw(packed, new LCWStraw())), summary(data))
  assert.equal(summary(draw(data, new Base64Straw())), '66668:eb36b742a39b')
})

test('an INI file is read by the rules of the original', () => {
  const ini = new INIClass()
  const text = 'lost=1\n[ One ] rest\r\n; no\r\n a = 1 ; no\r\nb=$1F\nc=0ah\n=2\nd=\n[Empty]\n[Two]\na=yes\nz=the last line has no end'
  assert.equal(ini.Load(new TextEncoder().encode(text)), 1)
  assert.deepEqual([ini.Section_Count(), ini.Entry_Count('One'), ini.Entry_Count('Two')], [2, 3, 1])
  assert.deepEqual(['a', 'b', 'c', 'd'].map((entry) => ini.Get_Int('One', entry, -7)), [1, 31, 10, -7])
  assert.equal(ini.Get_Bool('Two', 'a'), true)

  const file = new FilePipe()
  ini.Save(file, true)
  assert.equal(new INIClass().Load(file.Result(), true), 1)
  const changed = Buffer.from(Buffer.from(file.Result()).toString('latin1').replace('a=yes', 'a=no'), 'latin1')
  assert.equal(new INIClass().Load(changed, true), 2)
})

const folder = process.env.RA_DATA ?? 'data'
const mixes = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.MIX')).sort() : []

test('every file in the MIX files of the game is the one that the original finds', { skip: mixes.length === 0 }, () => {
  const entries: string[] = []
  const inis: string[] = []
  let packs = 0
  for (const name of mixes) {
    const mixfile = new MixFileClass(name, readFileSync(`${folder}/${name}`), FastKey)
    assert.equal(mixfile.Cache(), true)
    for (const [index, block] of mixfile.HeaderBuffer.entries()) {
      const content = mixfile.Content(block)
      entries.push(`entry ${name}.${index} ${block.CRC} ${block.Offset} ${block.Size} ${hash(content)}\n`)
      const ini = new INIClass()
      if (ini.Load(content, true) !== 0 && ini.Is_Loaded()) inis.push(`ini ${name}.${index} ${ini.Get_Unique_ID()}\n`)

      // The packs of the missions were made with the original's compressor, so packing them again gives the same bytes.
      for (const section of ['MapPack', 'OverlayPack']) {
        const buffer = new Uint8Array(32000)
        const packed = buffer.subarray(0, ini.Get_UUBlock(section, buffer))
        if (packed.length === 0) continue
        const plain = draw(packed, new LCWStraw())
        assert.equal(summary(push(plain, new LCWPipe())), summary(packed))
        packs++
      }
    }
    mixfile.Unlink()
  }
  assert.deepEqual([entries.length, hash(entries.join(''))], [1678, 'fad75d8dd668'])
  assert.deepEqual([inis.length, hash(inis.sort().join(''))], [78, 'edf82302ec07'])
  assert.equal(packs, 132)
})
