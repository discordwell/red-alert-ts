// Films, with ones that the test makes: each has a colour of its own. The game's files come out of the folder RA_DATA, as in page.test.ts.

import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import type { Browser, Page } from 'playwright'
import { Serve } from '../../tools/page.ts'
import { Make_VQA } from '../formats/vqa-maker.ts'
import { Start_Browsers, Test } from './browsers.ts'

const data = process.env.RA_DATA
const skip = data === undefined && 'RA_DATA names no folder with the game’s files'
if (data !== undefined) Start_Browsers()

const FPS = 15
/** A film of one colour, with a tone. */
function One_Colour(index: number, frames = 12): Uint8Array {
  const palette = new Uint8Array(768)
  palette.set([20, index, 40], 3)
  return Make_VQA({ Frames: frames, Picture: () => 1, Palette: (frame) => (frame === 0 ? palette : null), Sound: (sample) => 5000 * Math.sin(sample / 5) })
}

/** Opens the page with the files of the game and these films. `seen` lists the films in the order in which they were on the screen. */
async function Open(browser: Browser, films: Record<string, Uint8Array>, run: (page: Page, Seen: () => Promise<string[]>) => Promise<void>): Promise<void> {
  const folder = mkdtempSync(join(tmpdir(), 'films-'))
  for (const file of readdirSync(data!)) symlinkSync(resolve(data!, file), join(folder, file))
  for (const [name, film] of Object.entries(films)) writeFileSync(join(folder, `${name}.VQA`), film)
  const server = await Serve(0, folder)
  const page = await browser.newPage()
  page.on('pageerror', (error) => assert.fail(error))
  try {
    await page.addInitScript(() => {
      const seen: number[] = []
      Object.assign(window, { seen, film: 0 })
      // It hangs now and then when it is asked for this.
      if (navigator.userAgent.includes('Firefox')) Object.defineProperty(AudioContext.prototype, 'outputLatency', { get: () => { throw new Error('Nobody may ask') } })
      const put = CanvasRenderingContext2D.prototype.putImageData
      CanvasRenderingContext2D.prototype.putImageData = function (image: ImageData, x: number, y: number) {
        const [red, green, blue] = image.data.subarray((200 * 640 + 320) * 4)
        // 20 and 40 of 63, 15 percent brighter and in 8 bits.
        const film = red === 93 && blue === 186 ? green! : 0
        if (film !== (window as any).film && film !== 0) seen.push(film)
        Object.assign(window, { film })
        Reflect.apply(put, this, [image, x, y])
      }
    })
    await page.goto(`http://localhost:${(server.address() as AddressInfo).port}/`)
    const Green = (index: number): number => ((gun) => (gun << 2) | (gun >> 4))(index + Math.trunc((index * 15) / 100))
    const names = new Map(Object.keys(films).map((name, index) => [Green(index + 1), name]))
    await run(page, async () => ((await page.evaluate('seen.splice(0)')) as number[]).map((green) => names.get(green) ?? `${green}`))
  } finally {
    await page.close()
    server.close()
    rmSync(folder, { recursive: true, force: true })
  }
}
const Films = (...names: string[]): Record<string, Uint8Array> => Object.fromEntries(names.map((name, index) => [name, One_Colour(index + 1)]))

const Menu = 'dialog:has-text("Choose a mission")'
/** Lets the announcement at the end of a mission go by. */
const Hurry = (page: Page): Promise<unknown> => page.evaluate('for (let i = 0; i < 250; i++) loop.Step()')

Test('films play at the start, before and after a mission, and again from the options', skip, async (browser) => {
  const films = { ...Films('REDINTRO', 'PROLOG', 'SIZZLE2', 'ALLY1', 'LANDING', 'BMAP', 'SNOWBOMB', 'BRDGTILT'), ENGLISH: new Uint8Array(1000) }
  await Open(browser, films, async (page, Seen) => {
    await page.waitForSelector(Menu) // The better one of the two title films is damaged.
    assert.deepEqual(await Seen(), ['REDINTRO'])
    await page.click('text=Introduction')
    await page.waitForSelector(Menu)
    assert.deepEqual(await Seen(), ['PROLOG', 'SIZZLE2'])

    await page.selectOption('#mission', 'SCG01EA.INI')
    await page.click('text=Play')
    await page.waitForFunction('loop.IsRunning && Engine.Frame > 5') // Where there is a film of the briefing, it is not written.
    assert.deepEqual(await Seen(), ['ALLY1', 'LANDING'])

    await page.keyboard.press('Escape')
    await page.click('dialog >> text=Briefing')
    await page.click('dialog:has-text("Briefing") >> text=Film')
    await page.waitForFunction('loop.IsRunning')
    assert.deepEqual(await Seen(), ['ALLY1'])

    await page.evaluate('Engine.G.PlayerLoses = true')
    await page.waitForFunction('!loop.IsRunning')
    await Hurry(page)
    await page.click('dialog:has-text("Play this mission again?") >> text=Yes')
    await page.waitForFunction('loop.IsRunning && Engine.Frame > 5')
    assert.deepEqual(await Seen(), ['BMAP']) // Whoever plays again sees no film before it.

    await page.evaluate('Object.assign(Engine.Scen, { ScenarioName: "SCG03EA.INI", IsNoMapSel: true, IsSkipScore: true }); Engine.G.PlayerWins = true')
    await page.waitForSelector('dialog:has-text("Briefing")')
    assert.deepEqual(await Seen(), ['SNOWBOMB', 'BRDGTILT']) // This one has a film, but none of its briefing.
    await page.click('dialog >> text=OK')
    await page.waitForFunction('loop.IsRunning && Engine.Frame > 5')
  })
})

Test('a film comes before the names at the end of a campaign', skip, async (browser) => {
  await Open(browser, { ...Films('ALLYEND', 'SOVFINAL'), SOVIET14: new Uint8Array(1000) }, async (page, Seen) => {
    await page.selectOption('#mission', 'SCU14EA.INI')
    await page.click('text=Play')
    await page.click('dialog:has-text("Briefing") >> text=OK') // The film of it is damaged.
    await page.waitForFunction('loop.IsRunning')
    await page.evaluate('Engine.Scen.IsSkipScore = Engine.G.PlayerWins = true')
    await page.waitForFunction(() => {
      const { seen, film } = window as any
      const { data } = document.querySelector('canvas')!.getContext('2d')!.getImageData(0, 0, 640, 400)
      return seen.length > 0 && film === 0 && data.some((value, index) => index % 4 < 3 && value > 200)
    })
    assert.deepEqual(await Seen(), ['SOVFINAL'])
    await page.keyboard.press('Escape')
    await page.waitForSelector(Menu)
  })
})

Test('a film in the middle of a mission holds the game up, and Escape ends the film and nothing else', skip, async (browser) => {
  await Open(browser, { ALLY10B: One_Colour(1, 20 * FPS) }, async (page, Seen) => {
    await page.selectOption('#mission', 'SCG10EA.INI')
    await page.click('text=Play')
    await page.click('dialog:has-text("Briefing") >> text=OK')
    await page.waitForFunction('loop.IsRunning && Engine.Frame > 5')
    // The mission's own trigger, which comes after some minutes.
    const tick = await page.evaluate(() => {
      const { TriggerTypes, TACTION_PLAY_MOVIE, Frame } = (window as any).Engine
      const film = Array.from({ length: TriggerTypes.Count() }, (_, index) => TriggerTypes.Ptr(index).Action1).find(({ Action }) => Action === TACTION_PLAY_MOVIE)
      film.Perform(-1, null, 0, 0)
      return Frame
    })
    await page.waitForFunction('seen.length > 0')
    await page.keyboard.press('Space') // This opens the options in the game.
    await page.mouse.click(300, 300)
    await page.waitForTimeout(500)
    assert.ok(((await page.evaluate('Engine.Frame')) as number) <= tick + 1)
    await page.keyboard.press('Escape')
    await page.waitForFunction(`loop.IsRunning && Engine.Frame > ${tick} + 10`)
    assert.equal(await page.locator('dialog').count(), 0)
    assert.deepEqual(await Seen(), ['ALLY10B'])
  })
})

/**
 * Plays a film of ten seconds without a browser, by a clock that a test can stop. Each picture has its number as its colour. Returns by how many seconds the sound was
 * ahead of the picture, at most and at least, how many pictures were left out, and how often the sound broke off.
 */
async function Play_By(clock: { Now: number }, step: (count: number) => void, Read: (part: Uint8Array) => Promise<Uint8Array>) {
  const sounds: { at: number; length: number }[] = []
  class Node { connect() {} disconnect() {} }
  Object.assign(globalThis, {
    GainNode: Node,
    AudioBuffer: class {
      readonly length: number
      constructor({ length }: { length: number }) { this.length = length }
      getChannelData() { return new Float32Array(this.length) }
    },
    AudioBufferSourceNode: class extends Node {
      readonly length: number
      constructor(_: unknown, { buffer }: { buffer: { length: number } }) { super(); this.length = buffer.length / RATE }
      start(at: number) { sounds.push({ at, length: this.length }) }
    },
  })
  const RATE = 22050
  const film = Make_VQA({ Frames: 10 * FPS, Picture: (frame) => frame + 1, Sound: () => 1000 })
  const [{ MoviesClass }, { VisiblePage }, { Set_Folder, VQ_SIZZLE }] = await Promise.all([
    import('../../src/browser/page/movie.ts'), import('../../src/browser/draw/shared.ts'), import('../../src/engine/all.ts'),
  ])
  const folder = { Names: [], Read: () => null, Film: (name: string) => (name === 'SIZZLE.VQA' ? { Size: film.length, Read: (start: number, end: number) => Read(film.slice(start, end)) } : null) }
  Set_Folder(folder)
  const context = { get currentTime() { return clock.Now }, sampleRate: RATE, destination: null }
  const result = { least: Infinity, most: -Infinity, skipped: 0, gaps: 0 }
  let last = 0
  await new MoviesClass(folder as never, { Context: context, InMovie: false } as never, async (screen) => {
    for (let count = 0; !screen.next().done; count++) {
      const picture = VisiblePage.Buffer[200 * 640 + 320]!
      if (picture > 0) {
        const heard = sounds.reduce((sum, { at, length }) => sum + Math.max(0, Math.min(length, clock.Now - at)), 0)
        const ahead = heard - (picture - 1) / FPS
        result.least = Math.min(result.least, ahead)
        result.most = Math.max(result.most, ahead)
        result.skipped += Math.max(0, picture - last - 1)
        last = picture
      }
      await new Promise(setImmediate)
      step(count)
    }
  }).Play(VQ_SIZZLE)
  assert.equal(last, 10 * FPS)
  result.gaps = sounds.filter(({ at }, index) => index > 0 && at > sounds[index - 1]!.at + sounds[index - 1]!.length + 1e-6).length
  return result
}
const NEAR = 1.5 / FPS

test('the sound of a film goes on while the page is busy for two seconds, and the pictures follow it', async () => {
  const clock = { Now: 1 }
  const { least, most, skipped, gaps } = await Play_By(clock, (count) => void (clock.Now += count === 200 ? 2 : 1 / 60), async (part) => part)
  assert.equal(gaps, 0)
  assert.ok(skipped > 20 && skipped < 40, `${skipped} pictures left out`)
  assert.ok(least > -NEAR && most < NEAR + 1 / FPS, `${least} to ${most}`)
})

test('sound and picture of a film wait together for a disc that is too slow', async () => {
  const clock = { Now: 1 }
  const waiting: { until: number; go: () => void }[] = []
  const { least, most, skipped, gaps } = await Play_By(clock, () => {
    clock.Now += 1 / 60
    for (const one of waiting) if (one.until <= clock.Now) one.go()
  }, (part) => new Promise((resolve) => waiting.push({ until: clock.Now + 5, go: () => resolve(part) })))
  assert.ok(gaps > 0) // Or the disc was fast enough, and nothing is shown here.
  assert.equal(skipped, 0)
  assert.ok(least > -NEAR && most < NEAR + 1 / FPS, `${least} to ${most}`)
})
