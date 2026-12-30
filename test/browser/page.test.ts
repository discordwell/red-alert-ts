// The page in real browsers, with the game's files out of the folder RA_DATA. Needs Playwright's browsers too; without them the tests are skipped.
//
// The clicks are those of whole plays, by the sixtieth of a second. judge/run.ts --clicks holds the same files against the original:
//   node judge/run.ts judge/clicks/*.txt

import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { after, before } from 'node:test'
import type { Browser, Page } from 'playwright'
import { Calculate_CRC } from '../../src/formats/crc.ts'
import { FastKey, MixFileClass } from '../../src/formats/mixfile.ts'
import { Serve } from '../../tools/page.ts'
import { Make_VQA } from '../formats/vqa-maker.ts'
import { Start_Browsers, Test } from './browsers.ts'

const data = process.env.RA_DATA
const skip = data === undefined && 'RA_DATA names no folder with the game’s files'

if (data !== undefined) Start_Browsers()
let server: Awaited<ReturnType<typeof Serve>>
before(async () => {
  if (data !== undefined) server = await Serve(0, data)
})
after(() => void server?.close())

const Address = (): string => `http://localhost:${(server.address() as AddressInfo).port}/`

/** Starts a mission on easy with seed 1. From then on the time of the game goes by only in Play. */
async function Start(browser: Browser, mission: string, page?: Page): Promise<Page> {
  page ??= await browser.newPage({ viewport: { width: 1300, height: 860 } })
  page.on('pageerror', (error) => assert.fail(error))
  await page.goto(Address())
  await page.selectOption('#mission', `${mission}.INI`)
  await page.selectOption('#difficulty', '0')
  await page.evaluate('Math.random = () => 0')
  await page.click('text=Play')
  await page.waitForSelector('dialog:has-text("Briefing")')
  await page.evaluate('loop.Advance = () => true')
  await page.click('dialog >> text=OK')
  await page.waitForSelector('.playing')
  return page
}

/** KN_... of src/engine/keyboard.ts as KeyboardEvent.code */
const Key = (code: number): string =>
  code < 30 ? `Key${String.fromCharCode(61 + code)}` : code < 40 ? `Digit${(code - 29) % 10}` : { 224: 'ControlLeft', 225: 'ShiftLeft', 226: 'AltLeft' }[code]!

/** Moves the browser's own mouse and presses its keys as the file says. Returns how and in which tick the game stopped, and the milliseconds of each step. */
async function Play(page: Page, clicks: string): Promise<{ end: string; times: number[] }> {
  const box = (await page.locator('canvas').boundingBox())!
  const scale = box.width / 640
  await page.evaluate(`Engine.Interludes.push = () => 0; // As the clicks were written down, the screen did not shake.
  window.times = []; window.Steps = (until) => {
    for (; times.length < until && loop.IsRunning; ) { const start = performance.now(); loop.Step(); times.push(performance.now() - start) }
  }`)
  for (const line of readFileSync(new URL(`../../judge/clicks/${clicks}.txt`, import.meta.url), 'utf8').trim().split('\n').slice(1)) {
    const [step, what, a, b] = line.split(' ')
    await page.evaluate(`Steps(${step})`)
    if (what === 'move') await page.mouse.move(box.x + (Number(a) + 0.5) * scale, box.y + (Number(b) + 0.5) * scale)
    else if (Number(a) <= 2) await page.mouse[what as 'down' | 'up']({ button: a === '1' ? 'left' : 'right' })
    else await page.keyboard[what as 'down' | 'up'](Key(Number(a)))
  }
  await page.evaluate('Steps(times.length + 6000)')
  return page.evaluate('({ end: `${Engine.Scen.Waits} ${Engine.Frame}`, times })') as Promise<{ end: string; times: number[] }>
}

/** Lets the time of the screens between two missions go by, until `done` is true. Whoever waits for them gets a turn now and then. */
const Pass = async (page: Page, done: string): Promise<void> => {
  const reached = await page.evaluate(`(async () => {
    for (let i = 0; i < 20000; i++) {
      if (${done}) return true
      loop.Step()
      if (i % 5 === 0) await new Promise((resolve) => setTimeout(resolve))
    }
  })()`)
  assert.ok(reached, `never came: ${done}`)
}
const Dialog = (text: string): string => `document.querySelector('dialog')?.textContent.includes('${text}')`

Test('the first mission is won with the mouse, and the second one follows', skip, async (browser) => {
  const page = await Start(browser, 'SCG01EA')
  const { end, times } = await Play(page, 'SCG01EA-won')
  assert.equal(end, 'won 2472')
  // A sixtieth of a second has room for a step, with the drawing in it.
  const mean = times.reduce((sum, time) => sum + time, 0) / times.length
  console.log(`${times.length} steps of ${mean.toFixed(2)} ms, the longest ${Math.max(...times).toFixed(1)} ms`)
  assert.ok(mean < 8)

  await page.evaluate('window.since = loop.TickCount')
  await Pass(page, 'loop.TickCount > since + 2000') // The announcement, and the score counts up.
  await page.keyboard.type('Me')
  await page.keyboard.press('Enter')
  await Pass(page, 'loop.TickCount > since + 2100')
  await page.mouse.click(650, 400)
  await Pass(page, 'localStorage["red-alert-ts fame"]')
  assert.equal(await page.evaluate('JSON.parse(localStorage["red-alert-ts fame"])[0].name'), 'ME')
  await Pass(page, 'loop.TickCount > since + 2500') // The map draws itself.
  await page.locator('canvas').click({ position: { x: 178 * 4, y: 116 * 4 } })
  await Pass(page, Dialog('Briefing'))
  assert.equal(await page.evaluate('Engine.Scen.ScenarioName'), 'SCG02EA.INI')
  await page.close()
})

Test('the game stands still while the screen shakes and while an atom bomb turns it white', skip, async (browser) => {
  const page = await Start(browser, 'SCG01EA')
  await page.evaluate('for (let i = 0; i < 300; i++) loop.Step()')
  const Look = () => page.evaluate('({ tick: Engine.Frame, picture: document.querySelector("canvas").toDataURL() })') as Promise<{ tick: number; picture: string }>
  /** One sixtieth of a second, with its picture. */
  const Step = () => page.evaluate('new Promise((done) => { loop.Advance = () => { loop.Advance = () => (done(), false); loop.Step(); return true } })')
  // In the middle of the next tick, whose sixtieths have to run out first.
  await page.evaluate(`Engine.Logic.AI = () => { delete Engine.Logic.AI; Engine.Logic.AI(); Engine.AnimClass.Do_Atom_Damage(Engine.HOUSE_GREECE, Engine.XY_Cell(100, 100)) }`)
  while (!(await page.evaluate('loop.IsInterrupted'))) await Step()
  const seen = [await Look()]
  while (await page.evaluate('loop.IsInterrupted')) await Step(), seen.push(await Look())
  assert.equal(seen.length, 30 + 6 + 30 + 1)
  assert.equal(new Set(seen.map(({ tick }) => tick)).size, 1)
  for (const part of [seen.slice(0, 30), seen.slice(36)]) assert.equal(new Set(part.map(({ picture }) => picture)).size, part.length) // Whiter and whiter, and back.
  await page.close()
})

Test('behind the last mission come the names of the makers, until the Escape key ends them', skip, async (browser) => {
  const page = await Start(browser, 'SCG14EA')
  await page.evaluate('Engine.G.PlayerWins = true; window.since = loop.TickCount')
  await Pass(page, 'loop.TickCount > since + 2000')
  await page.keyboard.press('Enter')
  const Canvas = () => page.evaluate('document.querySelector("canvas").toDataURL()')
  await Pass(page, 'loop.TickCount > since + 2600')
  const before = await Canvas()
  await Pass(page, 'loop.TickCount > since + 2700')
  assert.notEqual(await Canvas(), before) // They move.
  assert.equal(await page.locator('dialog').count(), 0)
  await page.keyboard.press('Escape')
  await Pass(page, Dialog('Choose a mission'))
  await page.close()
})

Test('after an error in the game it goes on from where it was saved, or back to the menu', skip, async (browser) => {
  const page = await Start(browser, 'SCG01EA')
  // Until the next tick, in which the engine throws. The time goes by as when somebody plays.
  const Break = async (): Promise<void> => {
    await page.evaluate(`Engine.Logic.AI = () => { delete Engine.Logic.AI; throw new Error('made up') }; loop.Advance = () => { loop.Step(); return true }`)
    await page.waitForSelector('dialog:has-text("The game stopped")')
  }
  await page.evaluate('for (let i = 0; i < 300; i++) loop.Step()')
  const tick = (await page.evaluate('Engine.Frame')) as number
  assert.ok(tick > 50)
  await Break()
  assert.match((await page.locator('dialog').textContent())!, /SCG01EA.INI, seed 1, tick \d+\s+Error: made up/)
  await page.click('dialog >> text=/Go on from .* ago/')
  await page.waitForSelector('.playing')
  await page.waitForFunction('Engine.Frame > 20')
  assert.ok(((await page.evaluate('Engine.Frame')) as number) < tick) // It began again where it was saved: at the start of the mission.

  await Break()
  await page.click('dialog >> text=Leave the game')
  await page.waitForSelector('dialog:has-text("Choose a mission")')
  assert.equal(await page.evaluate('Engine.G.GameActive'), false)
  await page.selectOption('#mission', 'SCU01EA.INI')
  await page.click('text=Play')
  await page.waitForSelector('dialog:has-text("Briefing")')
  await page.close()
})

Test('a slow computer saves the game in play too, but seldom', skip, async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1300, height: 860 } })
  // Whatever the page measures takes 100 ms longer.
  await page.addInitScript(`{ const now = performance.now.bind(performance); let asked = 0; performance.now = () => now() + 100 * asked++ }`)
  await Start(browser, 'SCG01EA', page)
  await page.evaluate(`{
    const now = Date.now
    let steps = 0
    Date.now = () => now() + (steps * 1000) / 60
    for (; steps < 7 * 3600; steps++) loop.Step()
    Engine.Logic.AI = () => { delete Engine.Logic.AI; throw new Error('made up') }
    loop.Advance = () => { loop.Step(); return true }
  }`)
  await page.click('dialog >> text=/Go on from .* ago/')
  await page.waitForSelector('.playing')
  assert.ok(((await page.evaluate('Engine.Frame')) as number) > 1000)
  await page.close()
})

Test('the first mission is lost with the mouse, and starts again', skip, async (browser) => {
  const page = await Start(browser, 'SCG01EA')
  assert.equal((await Play(page, 'SCG01EA-lost')).end, 'lost 747')
  await Pass(page, Dialog('again'))
  await page.click('dialog >> text=Yes')
  await Pass(page, Dialog('Briefing'))
  assert.equal(await page.evaluate('Engine.Scen.ScenarioName'), 'SCG01EA.INI')
  await page.close()
})

Test('a skirmish is won with the mouse, counts in the score, and another one follows', skip, async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1300, height: 860 } })
  page.on('pageerror', (error) => assert.fail(error))
  await page.goto(`http://localhost:${(server.address() as AddressInfo).port}/`)
  await page.evaluate('Math.random = () => (1948177305 - 0.5) / 0x7ffffffe') // The seed of the play.
  await page.click('text=Skirmish')
  const Setting = (name: string) => page.locator(`dialog label:has-text("${name}") >> :nth-match(input, select, 1)`)
  await Setting('Name').fill('Zoë日本')
  await Setting('Map').selectOption(await page.evaluate('String(Engine.Session.Scenarios.findIndex((map) => map.Filename === "SCM05EA.INI"))'))
  await Setting('Country').selectOption({ label: 'France' })
  await Setting('Colour').selectOption({ label: 'Green' })
  await Setting('Computer players').fill('3')
  await Setting('Bases').uncheck()
  assert.equal(await Setting('Units').inputValue(), '26') // Half of 50, as 6 is half of 12.
  await Setting('Units').fill('20')
  await Setting('Tech level').fill('5')
  await Setting('Shroud grows back').check()
  await page.evaluate('loop.Advance = () => true')
  await page.click('button[value=play]')
  // This map holds the briefing of a mission. Nobody is to see it here.
  await Pass(page, `document.body.classList.contains('playing') || ${Dialog('Briefing')}`)
  assert.equal(await page.locator('dialog').count(), 0)
  await page.evaluate('window.saved = Engine.Save_Game()')

  assert.equal((await Play(page, 'SCM05EA-won')).end, ' 5503')
  await page.evaluate('window.since = loop.TickCount')
  await Pass(page, 'loop.TickCount > since + 1000') // The announcement, and the score is written.
  assert.deepEqual(await page.evaluate('[Engine.Session.Score[0].Name, Engine.Session.Score[0].Wins, Engine.Session.Score[0].Kills[0]]'), ['Zoe', 1, 18])
  await page.mouse.click(650, 400)
  await Pass(page, Dialog('Choose a mission'))
  await page.click('text=Skirmish')
  assert.equal(await Setting('Units').inputValue(), '20')
  await page.click('button[value=play]')
  await Pass(page, `document.body.classList.contains('playing')`)
  // A battle that was won stays won when an older game is loaded.
  assert.equal(await page.evaluate('Engine.Load_Game(saved), Engine.Session.Score[0].Wins'), 1)
  await page.close()
})

Test('sound and colours are at the next start as the player left them', skip, async (browser) => {
  const page = await Start(browser, 'SCG01EA')
  await page.keyboard.press('Escape')
  await Pass(page, Dialog('Options'))
  for (const name of ['Sound', 'Brightness', 'Colour', 'Contrast', 'Tint']) await page.locator(`dialog label:has-text("${name}") input`).fill('10')
  await page.click('dialog >> text=Leave')
  await page.click('dialog:has-text("Leave the game?") >> button:text-is("Leave")')
  await Pass(page, Dialog('Choose a mission'))
  await page.reload()
  await page.waitForSelector('dialog')
  const values = ['Volume', 'Get_Brightness()', 'Get_Saturation()', 'Get_Contrast()', 'Get_Tint()'].map((name) => `Engine.Options.${name}`)
  assert.deepEqual(await page.evaluate(`[${values}].map((value) => Engine.Int_Times_Fixed(256, value))`), [10, 10, 10, 10, 10])
  await page.close()
})

Test('a closed tab has saved its game by itself', skip, async (browser) => {
  const context = await browser.newContext({ viewport: { width: 1300, height: 860 } })
  const page = await Start(browser, 'SCG01EA', await context.newPage())
  await page.waitForTimeout(1000) // It saves once a second at most.
  await page.evaluate('while (Engine.Frame < 200) loop.Step()')
  page.on('dialog', (dialog) => dialog.accept())
  const closed = page.waitForEvent('close')
  await page.close({ runBeforeUnload: true })
  await closed

  const other = await context.newPage()
  await other.goto(Address())
  await other.click('button:text-is("Load")')
  assert.match((await other.textContent('dialog:has-text("Load a game") option'))!, /Allied 1.*saved by itself/)
  assert.equal(await other.locator('dialog:has-text("Load a game") option').count(), 1)
  await other.evaluate('loop.Advance = () => true')
  await other.click('dialog:has-text("Load a game") >> button:text-is("Load")')
  await other.waitForSelector('.playing')
  assert.equal(await other.evaluate('Engine.Frame'), 200)
  await context.close()
})

Test('a tab that is hidden saves its game, also where localStorage is full', skip, async (browser) => {
  const page = await Start(browser, 'SCG01EA')
  await page.evaluate(`for (let size = 1 << 20; size > 100; ) try { localStorage[Object.keys(localStorage).length] = 'x'.repeat(size) } catch { size >>= 1 }`)
  await page.waitForTimeout(1000) // It saves once a second at most.
  await page.evaluate(`while (Engine.Frame < 200) loop.Step()
    Object.defineProperty(document, 'hidden', { value: true })
    document.dispatchEvent(new Event('visibilitychange'))`)
  await page.waitForTimeout(1000)
  page.on('dialog', (dialog) => dialog.accept())
  await page.reload()
  await page.click('button:text-is("Load")')
  await page.click('dialog:has-text("Load a game") >> button:text-is("Load")')
  await page.waitForSelector('.playing')
  assert.ok((await page.evaluate<number>('Engine.Frame')) >= 200)
  await page.close()
})

Test('a browser without room says that the game is not saved', skip, async (browser, name, context) => {
  if (name !== 'chromium') return context.skip('Only Chromium can be told how much room there is')
  const page = await browser.newPage()
  await (await page.context().newCDPSession(page)).send('Storage.overrideQuotaForOrigin', { origin: Address(), quotaSize: 1000 })
  await Start(browser, 'SCG01EA', page)
  await page.keyboard.press('Escape')
  await Pass(page, Dialog('Options'))
  await page.click('button:text-is("Save")')
  await page.click('dialog:has-text("Save the game") >> button:text-is("Save")')
  await page.waitForSelector('dialog:has-text("The game is not saved")')
  await page.close()
})

Test('the full screen shows the options, and whoever leaves it with the Escape key gets them', skip, async (browser) => {
  const page = await Start(browser, 'SCG01EA')
  const Box = () => page.locator('dialog label:has-text("Full screen") input')
  await page.keyboard.press('Space')
  await Pass(page, Dialog('Options'))
  await Box().click()
  await page.waitForFunction('document.fullscreenElement')
  await page.waitForTimeout(300)
  await page.mouse.click(...(await page.locator('button:text-is("Resume")').boundingBox().then((box) => [box!.x + 5, box!.y + 5] as const)))
  await page.waitForSelector('.playing', { timeout: 5000 })
  await page.evaluate('document.exitFullscreen()') // As the browser does with the key. The page does not hear of it otherwise.
  await page.waitForFunction('!document.fullscreenElement')
  await Pass(page, Dialog('Options'))
  assert.equal(await Box().isChecked(), false)
  await page.close()
})

type Files = [name: string | number, data: Uint8Array][]

/** A MIX file with these files in it, whose names may be checksums. */
function Mix(parts: Files): Buffer {
  const header = Buffer.alloc(6 + 12 * parts.length)
  header.writeInt16LE(parts.length, 0)
  let end = 0
  const blocks = parts.map(([name, { length }]) => ({ crc: typeof name === 'number' ? name : Calculate_CRC(name), start: (end += length) - length, length }))
  header.writeInt32LE(end, 2)
  blocks.sort((a, b) => a.crc - b.crc).forEach(({ crc, start, length }, i) => [crc, start, length].forEach((value, j) => header.writeInt32LE(value, 6 + 12 * i + 4 * j)))
  return Buffer.concat([header, ...parts.map(([, data]) => data)])
}

/** A film of three seconds, all red, whose end says what it is. */
const Made_Up = (name: string, disc: number): [string, Uint8Array] => {
  const film = Make_VQA({ Frames: 45, Picture: () => 1, Palette: (frame) => (frame === 0 ? Array.from({ length: 768 }, (_, index) => (index === 3 ? 63 : 0)) : null) })
  return [`${name}.VQA`, Buffer.concat([film, Buffer.from(`The film ${name} of disc ${disc}. `.repeat(10))])]
}
/** The last bytes of a film, as the page reads them. */
const Film_End = (page: Page, name: string): Promise<string | null> =>
  page.evaluate(`(async () => { const film = folder.Film('${name}.VQA'); return film && new TextDecoder().decode(await film.Read(film.Size - 100, film.Size)) })()`)

/** A folder like the first or the second disc of the game, with 50 MB of films in its MAIN.MIX. Each lacks a mission of the other side. */
function Make_Disc(disc: 1 | 2): string {
  const folder = mkdtempSync(join(tmpdir(), 'disc-'))
  const Own = (names: string[]): Files => names.map((name) => [`${name}.MIX`, readFileSync(join(data!, `${name}.MIX`))])
  const all = new MixFileClass('GENERAL.MIX', readFileSync(join(data!, 'GENERAL.MIX')), FastKey)
  const lacking = Calculate_CRC(disc === 1 ? 'SCU02EA.INI' : 'SCG02EA.INI')
  const general = Mix(all.HeaderBuffer.filter(({ CRC }) => CRC !== lacking).map((block) => [block.CRC, all.Content(block)]))
  const films = Mix([Made_Up('ALLY1', disc), ['LONG.VQA', new Uint8Array(50e6)], Made_Up(disc === 1 ? 'ALLYEND' : 'SOVFINAL', disc)])
  mkdirSync(join(folder, 'install'))
  writeFileSync(join(folder, 'install', 'redalert.mix'), Mix(Own(['LOCAL', 'HIRES', 'SPEECH'])))
  writeFileSync(join(folder, 'main.mix'), Mix([[`MOVIES${disc}.MIX`, films], ['GENERAL.MIX', general], ...Own(['CONQUER', 'ALLIES', 'RUSSIAN', 'SOUNDS', 'TEMPERAT', 'SNOW', 'INTERIOR'])]))
  return folder
}

const Choose = (page: Page, what: 'A folder' | 'Files', files: string | string[]): Promise<void> =>
  page.locator(`dialog label:has-text("${what}") input`).setInputFiles(files)
const Says = (page: Page, text: string) => page.waitForSelector(`dialog:has-text("${text}")`)

/** Opens a page that has no files, and gives it those of the game, without films. */
async function Give_Files(page: Page, own: typeof server): Promise<void> {
  await page.goto(`http://localhost:${(own.address() as AddressInfo).port}/`)
  await Choose(page, 'Files', readdirSync(data!).filter((name) => /^(?!MOVIES).*\.MIX$/i.test(name)).map((name) => join(data!, name)))
  await page.click('text=Use these')
  await page.waitForSelector('#mission')
}

Test('the player chooses files of a folder, and they are there the next time', skip, async (browser) => {
  const own = await Serve(0, null)
  const page = await browser.newPage()
  try {
    await Give_Files(page, own)
    await page.reload()
    await Says(page, 'Choose a mission')
    await page.click('button:text-is("Files")')
    await Says(page, 'Films: none')
  } finally {
    await page.close()
    own.close()
  }
})

Test('the player gives one disc after the other, and has the films and missions of both', skip, async (browser, name) => {
  const discs = [Make_Disc(1), Make_Disc(2)] as const
  const own = await Serve(0, null)
  const page = await browser.newPage()
  const Missions = () => page.locator('#mission option').evaluateAll((all) => all.map((one) => (one as HTMLOptionElement).value).filter((file) => /SC[GU]02EA/.test(file)))
  const End = (film: string, disc: number) => `The film ${film} of disc ${disc}. `.repeat(10).slice(-100)
  try {
    await page.goto(`http://localhost:${(own.address() as AddressInfo).port}/`)
    await Choose(page, 'A folder', discs[0])
    await Says(page, 'those of the Allied disc')
    await page.click('text=Use these')
    await page.waitForSelector('#mission')
    assert.deepEqual(await Missions(), ['SCG02EA.INI'])

    await page.click('button:text-is("Files")')
    await Choose(page, 'Files', join(discs[1], 'main.mix'))
    await Says(page, 'those of both discs')
    await Says(page, 'until you close this page')
    await page.click('dialog >> text=Back')
    await page.waitForSelector('#mission')
    assert.deepEqual(await Missions(), ['SCG02EA.INI', 'SCU02EA.INI'])
    assert.equal(await Film_End(page, 'ALLYEND'), End('ALLYEND', 1))
    assert.equal(await Film_End(page, 'SOVFINAL'), End('SOVFINAL', 2))
    assert.equal(await Film_End(page, 'ALLY2'), null)

    // The briefing of the first mission.
    await page.selectOption('#mission', 'SCG01EA.INI')
    await page.click('text=Play')
    await page.waitForFunction(() => {
      const canvas = document.querySelector('canvas')!
      const [red, green, blue] = canvas.getContext('2d')!.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data
      return red! > 200 && green === 0 && blue === 0
    }, undefined, { polling: 50 })
    page.on('dialog', (dialog) => dialog.accept()) // Whether to leave the game.

    // The films are gone with the page, unless the browser has a copy of them.
    await page.reload()
    await page.waitForSelector('#mission')
    assert.deepEqual(await Missions(), ['SCG02EA.INI', 'SCU02EA.INI'])
    await page.click('button:text-is("Files")')
    await Says(page, 'Films: none')
    renameSync(join(discs[1], 'main.mix'), join(discs[0], 'main (2).mix')) // Both in one folder.
    await Choose(page, 'A folder', discs[0])
    await Says(page, 'those of both discs')
    await page.click('dialog >> text=/Keep a copy .*10. MB/')
    // These pages are in a private window, in which Safari keeps no large files.
    if (name === 'webkit') return void (await Says(page, 'There is no copy'))
    await Says(page, 'It has a copy of the films')
    await page.reload()
    await page.waitForSelector('#mission')
    assert.equal(await Film_End(page, 'SOVFINAL'), End('SOVFINAL', 2))
  } finally {
    await page.close()
    own.close()
    for (const disc of discs) rmSync(disc, { recursive: true })
  }
})

Test('the browser finds the films again, if the player lets it', skip, async (browser, name, context) => {
  if (name !== 'chromium') return context.skip('Only Chromium can')
  const own = await Serve(0, null)
  const page = await browser.newPage()
  // The box in which the player chooses a file belongs to the browser, and so does its question the next time. Files of the page itself stand for his.
  // The browser asks for each, and only while a click is fresh, which it no longer is when the player has answered.
  await page.addInitScript(() => {
    window.showOpenFilePicker = async () => {
      const folder = await navigator.storage.getDirectory()
      return Promise.all(['MOVIES1.MIX', 'MOVIES2.MIX'].map((name) => folder.getFileHandle(name)))
    }
    let isFresh = true
    const allowed = new Set<string>()
    Object.assign(FileSystemHandle.prototype, {
      async queryPermission(this: FileSystemHandle) {
        return allowed.has(this.name) ? 'granted' : 'prompt'
      },
      async requestPermission(this: FileSystemHandle) {
        if (!isFresh) throw new DOMException('User activation is required', 'SecurityError')
        await new Promise((resolve) => setTimeout(resolve, 100))
        isFresh = false
        allowed.add(this.name)
        return 'granted'
      },
    })
  })
  try {
    await Give_Files(page, own)
    await page.evaluate(async (files) => {
      for (const [name, bytes] of files) {
        const file = await (await (await navigator.storage.getDirectory()).getFileHandle(name, { create: true })).createWritable()
        await file.write(new Uint8Array(bytes))
        await file.close()
      }
    }, [['MOVIES1.MIX', [...Mix([Made_Up('ALLYEND', 1)])]], ['MOVIES2.MIX', [...Mix([Made_Up('SOVFINAL', 2)])]]] as const)
    await page.click('button:text-is("Files")')
    await page.click('dialog label:has-text("Files") input')
    await Says(page, 'At the next start the browser asks')
    await page.reload()
    await page.click('dialog:has-text("The films are on your disk") >> text=Start')
    await page.click('button:text-is("Files")')
    await Says(page, 'those of both discs')
    assert.match((await Film_End(page, 'SOVFINAL'))!, /The film SOVFINAL of disc 2/)
  } finally {
    await page.close()
    own.close()
  }
})

Test('the folder of a server may be the disc, whose films are read only when they play', skip, async (browser) => {
  const disc = Make_Disc(1)
  writeFileSync(join(disc, 'Sizzle.vqa'), Made_Up('SIZZLE', 1)[1])
  const own = await Serve(0, disc)
  const page = await browser.newPage()
  try {
    let bytes = 0
    page.on('response', (response) => {
      if (response.url().includes('/data/') && response.request().method() === 'GET') bytes += Number(response.headers()['content-length'] ?? 0)
    })
    await page.goto(`http://localhost:${(own.address() as AddressInfo).port}/`)
    await page.selectOption('#mission', 'SCG01EA.INI')
    for (const film of ['ALLYEND', 'SIZZLE']) assert.match((await Film_End(page, film))!, new RegExp(`The film ${film} of disc 1`))
    assert.ok(bytes > 20e6 && bytes < 50e6, `${bytes} bytes`)
  } finally {
    await page.close()
    own.close()
    rmSync(disc, { recursive: true })
  }
})

/** Serves the game's files with some songs, and opens the page. */
async function With_Songs(browser: Browser, run: (page: Page) => Promise<void>): Promise<void> {
  const folder = mkdtempSync(join(tmpdir(), 'songs-'))
  for (const name of readdirSync(data!)) if (name !== 'SCORES.MIX') symlinkSync(resolve(data!, name), join(folder, name))
  // A minute of silence: the header, and blocks that are not compressed.
  const block = Buffer.alloc(8 + 4096)
  block.writeUInt16LE(4096, 0)
  block.writeUInt16LE(4096, 2)
  block.writeUInt32LE(0xdeaf, 4)
  const header = Buffer.alloc(12)
  header.writeUInt16LE(22050, 0)
  header.writeInt32LE(4096 * 650, 6)
  header.set([2, 99], 10)
  const song = Buffer.concat([header, ...Array<Buffer>(650).fill(block)])
  writeFileSync(join(folder, 'SCORES.MIX'), Mix([['BIGF226M.AUD', song], ['CRUS226M.AUD', song], ['HELL226M.AUD', song], ['SMSH226M.AUD', song]]))

  const own = await Serve(0, folder)
  const page = await browser.newPage()
  try {
    await page.goto(`http://localhost:${(own.address() as AddressInfo).port}/`)
    await run(page)
  } finally {
    await page.close()
    own.close()
    rmSync(folder, { recursive: true })
  }
}

Test('music that is turned up in a skirmish plays, with the song that was chosen', skip, (browser) => With_Songs(browser, async (page) => {
  await page.click('text=Skirmish')
  await page.click('button[value=play]')
  await page.waitForSelector('.playing')
  await page.keyboard.press('Escape')
  const songs = page.locator('dialog label:has-text("Play a song") select')
  await songs.selectOption({ index: 2 }) // As long as the volume is 0, this starts nothing.
  await page.locator('dialog label:has-text("Music") input').fill('100')
  await page.waitForFunction('Engine.Theme.Still_Playing()', undefined, { timeout: 5000 })
  assert.equal(await page.evaluate('String(Engine.Theme.What_Is_Playing())'), await songs.inputValue())
}))

Test('behind a skirmish without music the menu and the missions have theirs again', skip, (browser) => With_Songs(browser, async (page) => {
  await page.waitForSelector('#mission')
  await page.click('text=Skirmish')
  await page.click('button[value=play]')
  await page.waitForSelector('.playing')
  assert.equal(await page.evaluate('Engine.Options.ScoreVolume'), 0)
  await page.keyboard.press('Escape')
  await page.click('dialog >> text=Leave')
  await page.click('dialog:has-text("Leave the game?") >> text=/^Leave$/')
  await page.waitForFunction('Engine.Theme.Still_Playing() && Engine.Theme.What_Is_Playing() === Engine.THEME_CRUS', undefined, { timeout: 5000 })
}))

Test('the menu has its song, a mission another one, and a mission that is won none', skip, (browser) => With_Songs(browser, async (page) => {
  const Plays = (song: string) => page.waitForFunction(`Engine.Theme.Still_Playing() && Engine.Theme.What_Is_Playing() === Engine.THEME_${song}`, undefined, { timeout: 5000 })
  const Begin = async () => {
    await page.click('text=Play')
    await page.click('dialog:has-text("Briefing") >> text=OK')
    await Plays('BIGF')
    await page.waitForFunction('loop.IsRunning')
  }
  await page.waitForSelector('#mission')
  await Plays('CRUS')
  await Begin()
  await page.keyboard.press('Escape')
  await page.click('dialog >> text=Leave')
  await page.click('dialog:has-text("Leave the game?") >> text=/^Leave$/')
  await Plays('CRUS')
  await Begin()
  // A tab that closes behind the end of a mission saves it there.
  await page.evaluate('Engine.G.PlayerWins = true')
  await page.waitForFunction('Engine.Scen.Waits === "won"')
  const Second = 'for (let i = 0; i < 70; i++) loop.Step();'
  assert.equal(await page.evaluate(`${Second} Engine.Load_Game(Engine.Save_Game()); ${Second} Engine.Theme.Still_Playing()`), false)
}))
