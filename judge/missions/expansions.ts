// The vehicles, men and ships of the expansions, for made-up missions: rules with numbers of our own, and plain boxes in place of their pictures. The original reads past the
// end of a picture that is not there, so both sides get the boxes.

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Calculate_CRC } from '../../src/formats/crc.ts'
import { LCW_Comp } from '../../src/formats/lcw.ts'
import type { Mission } from '../made.ts'

/** A SHP file: in each frame a box, with a stripe that wanders. Colour 4 is the shadow. */
function Shape(width: number, height: number, frames: number): Uint8Array {
  const packed = Array.from({ length: frames }, (_, frame) => {
    const pixels = new Uint8Array(width * height)
    for (let y = 4; y < height - 4; y++) for (let x = 4; x < width - 4; x++) pixels[y * width + x] = y === height - 5 ? 4 : (x + frame) % 8 === 0 ? 15 : 80 + (frame % 16)
    const file = new Uint8Array(2 * pixels.length + 64)
    return file.subarray(0, LCW_Comp(pixels, file))
  })
  const head = new DataView(new ArrayBuffer(14 + 8 * (frames + 2)))
  for (const [at, value] of [frames, 0, 0, width, height, width * height + 37, 0].entries()) head.setUint16(2 * at, value, true)
  let at = head.byteLength
  packed.forEach((bytes, frame) => {
    head.setUint32(14 + 8 * frame, at | 0x80000000, true) // complete, not the difference to another frame
    at += bytes.length
  })
  head.setUint32(14 + 8 * frames, at, true)
  return Uint8Array.of(...new Uint8Array(head.buffer), ...packed.flatMap((bytes) => [...bytes]))
}

function Mix(files: Record<string, Uint8Array>): Uint8Array {
  const sorted = Object.entries(files).map(([name, bytes]) => ({ crc: Calculate_CRC(name), bytes })).sort((a, b) => a.crc - b.crc)
  const head = new DataView(new ArrayBuffer(6 + 12 * sorted.length))
  head.setInt16(0, sorted.length, true)
  head.setInt32(2, sorted.reduce((sum, { bytes }) => sum + bytes.length, 0), true)
  let offset = 0
  sorted.forEach(({ crc, bytes }, i) => {
    for (const [at, value] of [crc, offset, bytes.length].entries()) head.setInt32(6 + 12 * i + 4 * at, value, true)
    offset += bytes.length
  })
  return Buffer.concat([new Uint8Array(head.buffer), ...sorted.map(({ bytes }) => bytes)])
}

/** Writes the boxes into the folder with the data, as the MIX files that Aftermath brought. */
export function Write_Shapes(folder: string): void {
  mkdirSync(folder, { recursive: true })
  const files: Record<string, Uint8Array> = {}
  for (const name of ['STNK', 'CTNK', 'TTNK', 'QTNK', 'DTRK']) files[`${name}.SHP`] = Shape(36, 36, 104)
  for (const name of ['ANT1', 'ANT2', 'ANT3']) files[`${name}.SHP`] = Shape(28, 28, 104)
  for (const name of ['SHOK', 'MECH']) files[`${name}.SHP`] = Shape(28, 28, 640)
  for (const name of ['MSUB', 'CARR']) files[`${name}.SHP`] = Shape(48, 48, 16)
  for (const name of ['STNK', 'CTNK', 'TTNK', 'QTNK', 'DTRK', 'SHOK', 'MECH', 'MSUB', 'CARR']) files[`${name}ICON.SHP`] = Shape(64, 48, 1)
  writeFileSync(join(folder, 'EXPAND2.MIX'), Mix(files))
  writeFileSync(join(folder, 'HIRES1.MIX'), Mix({ 'MADE.SHP': files['CARRICON.SHP']! }))
}

const vehicle = { Prerequisite: 'powr', TechLevel: 1, Owner: 'allies,soviet', Cost: 300, ROT: 5 }
export const RULES: Mission['sections'] = {
  Aftermath: {
    NewUnitsEnabled: 1, MTankDistance: 8, QuakeUnitDamage: '30%', QuakeBuildingDamage: '20%', QuakeInfantryDamage: 20, QuakeDelay: 60, ChronoTankDuration: 1, CarrierLaunchDelay: 60,
    EngineerDamage: '33%', EngineerCaptureLevel: '50%',
  },
  STNK: { ...vehicle, Primary: 'APTusk', Strength: 240, Armor: 'heavy', Sight: 5, Speed: 9, Points: 20, Crewed: 'yes', Passengers: 1, Cloakable: 'yes' },
  CTNK: { ...vehicle, Primary: 'APTusk', Strength: 320, Armor: 'light', Sight: 6, Speed: 6, Points: 35, Tracked: 'yes', Crewed: 'yes' },
  TTNK: { ...vehicle, Primary: 'TTankZap', Strength: 130, Armor: 'light', Sight: 6, Speed: 7, Points: 25, Tracked: 'yes', Crewed: 'yes' },
  QTNK: { ...vehicle, Strength: 280, Armor: 'heavy', Sight: 5, Speed: 6, Points: 50, Tracked: 'yes' },
  DTRK: { ...vehicle, Primary: 'Democharge', Strength: 90, Armor: 'light', Sight: 4, Speed: 9, Points: 20, Explodes: 'yes' },
  SHOK: { ...vehicle, Primary: 'PortaTesla', Strength: 70, Armor: 'none', Sight: 5, Speed: 4, Points: 12 },
  MECH: { ...vehicle, Primary: 'GoodWrench', Strength: 55, Armor: 'none', Sight: 4, Speed: 5, Points: 12 },
  ANT1: { Primary: 'Mandible', Strength: 110, Armor: 'light', Sight: 4, Speed: 9, ROT: 8, Points: 5 },
  ANT2: { Primary: 'FireballLauncher', Strength: 90, Armor: 'light', Sight: 4, Speed: 8, ROT: 8, Points: 5 },
  ANT3: { Primary: 'Mandible', Strength: 70, Armor: 'light', Sight: 5, Speed: 10, ROT: 8, Points: 5 },
  Mandible: { Damage: 45, ROF: 20, Range: 1.6, Projectile: 'Invisible', Speed: 100, Warhead: 'HollowPoint' },
  MSUB: { ...vehicle, Primary: 'SubSCUD', Strength: 170, Armor: 'light', Sight: 5, Speed: 6, Points: 40, ROT: 6, Cloakable: 'yes', FireAngle: 8 },
  CARR: { ...vehicle, Primary: 'AirAssault', Strength: 850, Armor: 'heavy', Sight: 6, Speed: 4, Points: 90, Passengers: 5 },
  PortaTesla: { Damage: 75, ROF: 60, Range: 4, Projectile: 'Invisible', Speed: 100, Warhead: 'Super', Report: 'TESLA1' },
  TTankZap: { Damage: 90, ROF: 110, Range: 6.5, Projectile: 'Invisible', Speed: 100, Warhead: 'Super', Report: 'TESLA1' },
  GoodWrench: { Damage: -90, ROF: 70, Range: 2, Projectile: 'Invisible', Speed: 100, Warhead: 'Mechanical', Report: 'FIXIT1' },
  SubSCUD: { Damage: 350, ROF: 90, Range: 13, Projectile: 'FROG', Speed: 25, Warhead: 'HE', Burst: 2, Report: 'MISSILE1' },
  APTusk: { Damage: 65, ROF: 70, Range: 5.5, Projectile: 'HeatSeeker', Speed: 35, Warhead: 'HE', Burst: 2, Report: 'MISSILE6' },
  Democharge: { Damage: 450, ROF: 70, Range: 2, Projectile: 'Bomblet', Speed: 100, Warhead: 'Nuke' },
  AirAssault: { Damage: 1, ROF: 40, Range: 25, Projectile: 'Invisible', Speed: 30, Warhead: 'HE' },
  Mechanical: { Spread: 0, Verses: '0%,100%,100%,100%,100%', Explosion: 0, InfDeath: 0 },
}
