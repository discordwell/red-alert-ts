// The game's files. The player gives them from their own disk, and the browser keeps them for the next time. Nothing is ever sent. Whoever builds the page can
// name an address that has them instead.

import { Is_Available, Load_Alloc_Data, New_MFCD, Set_Folder, type FolderType } from '../../engine/all.ts'
import type { FilmSource } from '../../formats/vqa.ts'
import { FilmsClass, Has_Films, Is_Film, MAIN } from './films.ts'
import { Get, Is_Same, Merge_Mix, Of_Address, Of_Address_In_Parts, Of_Blob, Of_Bytes, Open_Mix, Read_Whole, type Source } from './sources.ts'
import { Finished, Store, Written } from './storage.ts'

/** What the engine looks for beside the files of the game itself: maps, their lists, texts, settings, and colours for the films. */
const Wanted = /\.(MIX|INI|ENG|PKT|MPR|AUD|VQP)$/

/** What the MAIN.MIX of a disc holds beside its films. */
const InMain = ['CONQUER', 'GENERAL', 'ALLIES', 'RUSSIAN', 'SOUNDS', 'SCORES', 'TEMPERAT', 'SNOW', 'INTERIOR', 'EXPAND', 'EXPAND2'].map((name) => `${name}.MIX`)

/** No mission runs without these. They lie open in the folder, or in REDALERT.MIX or MAIN.MIX. */
const Needed = ['LOCAL', 'HIRES', 'CONQUER', 'GENERAL', 'SOUNDS', 'ALLIES', 'RUSSIAN', 'TEMPERAT', 'SNOW', 'INTERIOR'].map((name) => `${name}.MIX`)

/** A file that lies open goes before the same one in MAIN.MIX, so it is taken in behind it. */
const Disc_First = (a: string, b: string): number => Number(Is_Main(b)) - Number(Is_Main(a))
const Is_Main = (path: string): boolean => /(^|\/)MAIN\.MIX$/i.test(path)

/** So many milliseconds a server may need to say what a file holds. The game does not wait longer for films. */
const PATIENCE = 15000

/** The folder of the game, as the engine sees it. */
export class PlayerFolder implements FolderType {
  private readonly Files = new Map<string, Uint8Array>()
  readonly Films = new FilmsClass()
  /** Whether the browser keeps the files that the player has given, but for the films. Null while there are none. */
  IsKept: boolean | null = null

  get Names(): string[] {
    return [...this.Files.keys()]
  }

  Read(name: string): Uint8Array | null {
    return this.Files.get(name.toUpperCase()) ?? null
  }

  /** Where a film such as ALLY1.VQA lies, or null when the player has not given it. */
  Film(name: string): FilmSource | null {
    const film = this.Films.Find(name)
    if (film !== null) return film
    const small = Load_Alloc_Data(name)
    return small === null ? null : Of_Bytes(small)
  }

  /** Takes in what the browser has kept. */
  async Load(): Promise<void> {
    const store = await Store('files', 'readonly')
    const [names, files] = await Promise.all([Finished(store.getAllKeys()), Finished<(Uint8Array<ArrayBuffer> | Blob)[]>(store.getAll())])
    // They were Blobs once, but Safari keeps none in a private window.
    const data = await Promise.all(files.map(async (file) => (file instanceof Blob ? new Uint8Array(await file.arrayBuffer()) : file)))
    names.forEach((name, index) => this.Files.set(String(name), data[index]!))
    if (this.Names.some((name) => name.endsWith('.MIX'))) this.IsKept = true // And not only the settings.
    await this.Films.Load()
  }

  /**
   * Takes in the files that the player has chosen, of which many may have nothing to do with the game, and keeps those of the game itself. Returns whether
   * the engine has something new to read.
   */
  async Add(files: Iterable<File>): Promise<boolean> {
    const sorted = Array.from(files).sort((a, b) => Disc_First(a.name, b.name))
    const given = await Promise.all(sorted.map((file) => this.Look_Into(file.name, Of_Blob(file))))
    // Two discs may be among them, so each file goes in by itself.
    const names = new Set<string>()
    for (const [name, data] of await Promise.all(given.flat().map(async ([name, source]) => [name, await Read_Whole(source)] as const))) {
      if (this.Put(name, data)) names.add(name)
    }
    if (names.size > 0) this.IsKept = (await this.Keep([...names])) && this.IsKept !== false
    return names.size > 0
  }

  /**
   * Takes the files from an address, a folder with an index.json that lists their names. What the player has given goes before them, and the browser keeps
   * none of these. The server has to hand out parts of a file if MAIN.MIX or the films of a disc are among them.
   */
  async Fetch(address: string): Promise<void> {
    const base = new URL(address, location.href)
    const own = new Set(this.Files.keys())
    const isComplete = this.Missing().length === 0
    const paths = ((await (await Get(new URL('index.json', base))).json()) as string[]).sort(Disc_First)
    // One that does not come does not stop the others.
    const Try = <T>(what: Promise<T>): Promise<T | null> => what.catch((error: unknown) => (console.error(error), null))
    const Late = (path: string): Promise<never> => new Promise((_, reject) => setTimeout(() => reject(new Error(`${path} does not come`)), PATIENCE))
    const given = await Promise.all(paths.map((path) => {
      const name = path.slice(path.lastIndexOf('/') + 1)
      const url = new URL(path.split('/').map(encodeURIComponent).join('/'), base)
      const Look = async () => this.Look_Into(name, Is_Film(name) ? await Of_Address(url) : Of_Address_In_Parts(url))
      return Try(Promise.race([Look(), Late(path)]))
    }))
    if (isComplete) return
    const wanted = given.flatMap((files) => files ?? []).filter(([name]) => !own.has(name))
    const data = await Promise.all(wanted.map(([, source]) => Try(Read_Whole(source))))
    wanted.forEach(([name], index) => data[index] && this.Put(name, data[index]))
  }

  /** Notes the films of a file, and gives what of the game itself is in it: parts of MAIN.MIX, or the whole file. */
  private async Look_Into(path: string, source: Source): Promise<[name: string, source: Source][]> {
    const name = path.toUpperCase()
    if (Has_Films(name)) await this.Films.Take(name, source)
    else return Wanted.test(name) ? [[name, source]] : []
    if (name !== MAIN) return []
    const { Find } = await Open_Mix(name, source)
    return InMain.flatMap((part) => {
      const inside = Find(part)
      return inside === null ? [] : [[part, inside]]
    })
  }

  /** Returns whether anything is new in it. */
  private Put(name: string, data: Uint8Array): boolean {
    const before = this.Files.get(name)
    const now = before === undefined ? data : Is_Same(data, before) ? before : name.endsWith('.MIX') ? Merge_Mix(name, data, before) : data
    this.Files.set(name, now)
    return now !== before
  }

  /** Writes a file, such as REDALERT.INI with the player's settings. */
  async Write(name: string, data: Uint8Array): Promise<void> {
    this.Files.set(name, data)
    await this.Keep([name])
  }

  /** A browser that has no room, or may not keep anything, plays all the same and asks again the next time. */
  private async Keep(names: string[]): Promise<boolean> {
    try {
      const store = await Store('files', 'readwrite')
      for (const name of names) store.put(this.Files.get(name)!, name)
      await Written(store) // Whoever closed the page before that lost them all.
      return true
    } catch (error) {
      console.warn('The files are not kept:', error)
      return false
    }
  }

  async Forget(): Promise<void> {
    this.Files.clear()
    this.IsKept = null
    await this.Films.Forget()
    await Finished((await Store('files', 'readwrite')).clear())
  }

  /** The names of the files without which the game cannot start. */
  Missing(): string[] {
    Set_Folder(this)
    New_MFCD('REDALERT.MIX')
    return Needed.filter((name) => !Is_Available(name))
  }
}
