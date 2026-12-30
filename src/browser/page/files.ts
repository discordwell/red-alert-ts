// The game's files. The player gives them from their own disk, and the browser keeps them for the next time. Nothing is ever sent. Whoever builds the page can
// name an address that has them instead.

import { Is_Available, New_MFCD, Set_Folder, type FolderType } from '../../engine/all.ts'
import { Calculate_CRC } from '../../formats/crc.ts'
import { FastKey, MixFileClass } from '../../formats/mixfile.ts'
import type { FilmSource } from '../../formats/vqa.ts'
import { Finished, Store, Written } from './storage.ts'

/** What the engine looks for beside the files of the game itself: maps, their lists, texts and settings. */
const Wanted = /\.(MIX|INI|ENG|PKT|MPR|AUD)$/
/** Films are not shown, and they are large. */
const Films = /^MOVIES\d*\.MIX$/

const MAIN = 'MAIN.MIX'
/** What the MAIN.MIX of a disc holds beside its films. Only these parts of its 450 MB are kept. */
const InMain = ['CONQUER', 'GENERAL', 'ALLIES', 'RUSSIAN', 'SOUNDS', 'SCORES', 'TEMPERAT', 'SNOW', 'INTERIOR', 'EXPAND', 'EXPAND2'].map((name) => `${name}.MIX`)
/** The header of MAIN.MIX has a line for each of a dozen files. */
const HEADER = 1 << 16

/** No mission runs without these. They lie open in the folder, or in REDALERT.MIX or MAIN.MIX. */
const Needed = ['LOCAL', 'HIRES', 'CONQUER', 'GENERAL', 'SOUNDS', 'ALLIES', 'RUSSIAN', 'TEMPERAT', 'SNOW', 'INTERIOR'].map((name) => `${name}.MIX`)

/** The folder of the game, as the engine sees it. */
export class PlayerFolder implements FolderType {
  private readonly Files = new Map<string, Uint8Array>()

  get Names(): string[] {
    return [...this.Files.keys()]
  }

  Read(name: string): Uint8Array | null {
    return this.Files.get(name.toUpperCase()) ?? null
  }

  /** Where a film such as ALLY1.VQA lies, or null when the player has not given it. */
  Film(_name: string): FilmSource | null {
    return null
  }

  /** Takes in what the browser has kept. */
  async Load(): Promise<void> {
    const store = await Store('files', 'readonly')
    const [names, files] = await Promise.all([Finished(store.getAllKeys()), Finished<(Uint8Array<ArrayBuffer> | Blob)[]>(store.getAll())])
    // They were Blobs once, but Safari keeps none in a private window.
    const data = await Promise.all(files.map(async (file) => (file instanceof Blob ? new Uint8Array(await file.arrayBuffer()) : file)))
    names.forEach((name, index) => this.Files.set(String(name), data[index]!))
  }

  /** Takes in the files that the player has chosen, of which many may have nothing to do with the game, and keeps them. */
  async Add(files: Iterable<File>): Promise<void> {
    const chosen = new Map<string, Blob>()
    for (const file of files) {
      const name = file.name.toUpperCase()
      if (!Wanted.test(name) || Films.test(name)) continue
      if (name === MAIN) {
        const Cut = async (start: number, end: number): Promise<Blob> => file.slice(start, end)
        for (const { Name, Start, End } of await Parts_Of_Main(Cut)) chosen.set(Name, await Cut(Start, End))
      } else chosen.set(name, file)
    }
    for (const [name, blob] of chosen) this.Files.set(name, new Uint8Array(await blob.arrayBuffer()))
    await this.Keep([...chosen.keys()])
  }

  /**
   * Takes the files from an address, a folder with an index.json that lists their names. What the player has given goes before them, and the browser keeps
   * none of these. The server has to hand out parts of a file if MAIN.MIX is among them, since nobody wants its films.
   */
  async Fetch(address: string): Promise<void> {
    const Get = async (name: string, headers: HeadersInit = {}): Promise<Response> => {
      const response = await fetch(new URL(name, new URL(address, location.href)), { headers })
      if (!response.ok) throw new Error(`${response.url} answers ${response.status}`)
      return response
    }
    const Take = async (name: string, Read: () => Promise<Response | Blob>): Promise<void> => {
      if (!this.Files.has(name)) this.Files.set(name, new Uint8Array(await (await Read()).arrayBuffer()))
    }
    const files = new Map<string, string>()
    for (const path of (await (await Get('index.json')).json()) as string[]) {
      const name = path.slice(path.lastIndexOf('/') + 1).toUpperCase()
      if (Wanted.test(name) && !Films.test(name)) files.set(name, path.split('/').map(encodeURIComponent).join('/'))
    }
    const main = files.get(MAIN)
    files.delete(MAIN)
    await Promise.all([...files].map(([name, path]) => Take(name, () => Get(path))))
    if (main === undefined) return
    const Cut = async (start: number, end: number): Promise<Blob> => {
      const response = await Get(main, { range: `bytes=${start}-${end - 1}` })
      if (response.status === 206) return response.blob()
      await response.body?.cancel()
      throw new Error(`${response.url} comes only as a whole`)
    }
    await Promise.all((await Parts_Of_Main(Cut)).map(({ Name, Start, End }) => Take(Name, () => Cut(Start, End))))
  }

  /** Writes a file, such as REDALERT.INI with the player's settings. */
  async Write(name: string, data: Uint8Array): Promise<void> {
    this.Files.set(name, data)
    await this.Keep([name])
  }

  /** A browser that has no room, or may not keep anything, plays all the same and asks again the next time. */
  private async Keep(names: string[]): Promise<void> {
    try {
      const store = await Store('files', 'readwrite')
      for (const name of names) store.put(this.Files.get(name)!, name)
      await Written(store) // Whoever closed the page before that lost them all.
    } catch (error) {
      console.warn('The files are not kept:', error)
    }
  }

  async Forget(): Promise<void> {
    this.Files.clear()
    await Finished((await Store('files', 'readwrite')).clear())
  }

  /** The names of the files without which the game cannot start. */
  Missing(): string[] {
    Set_Folder(this)
    New_MFCD('REDALERT.MIX')
    return Needed.filter((name) => !Is_Available(name))
  }
}

/** Where the parts lie in MAIN.MIX, of which `Cut` reads a piece. */
async function Parts_Of_Main(Cut: (start: number, end: number) => Promise<Blob>): Promise<{ Name: string; Start: number; End: number }[]> {
  const main = new MixFileClass(MAIN, new Uint8Array(await (await Cut(0, HEADER)).arrayBuffer()), FastKey)
  main.Unlink()
  return InMain.flatMap((name) => {
    const block = main.HeaderBuffer.find(({ CRC }) => CRC === Calculate_CRC(name))
    if (block === undefined) return []
    const start = main.DataStart + block.Offset
    return [{ Name: name, Start: start, End: start + block.Size }]
  })
}
