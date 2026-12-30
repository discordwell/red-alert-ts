// The game's files. The player gives them from their own disk, and the browser keeps them for the next time. Nothing is ever sent. Whoever builds the page can
// name an address that has them instead.

import { Is_Available, Load_Alloc_Data, New_MFCD, Set_Folder, type FolderType } from '../../engine/all.ts'
import type { FilmSource } from '../../formats/vqa.ts'
import { Get, Of_Address, Of_Address_In_Parts, Of_Blob, Of_Bytes, Open_Mix, Read_Whole, type MixSource } from './sources.ts'
import { Finished, Store, Written } from './storage.ts'

/** What the engine looks for beside the files of the game itself: maps, their lists, texts, settings, and colours for the films. */
const Wanted = /\.(MIX|INI|ENG|PKT|MPR|AUD|VQP)$/
/** Files with many films. They are too large to be read as a whole, and so is MAIN.MIX, in which a disc has them. */
const Movies = /^MOVIES\d*\.MIX$/
const InMainMovies = ['', 1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => `MOVIES${number}.MIX`)
const Film = /\.VQA$/

const MAIN = 'MAIN.MIX'
/** What the MAIN.MIX of a disc holds beside its films. Only these parts of its 450 MB are kept. */
const InMain = ['CONQUER', 'GENERAL', 'ALLIES', 'RUSSIAN', 'SOUNDS', 'SCORES', 'TEMPERAT', 'SNOW', 'INTERIOR', 'EXPAND', 'EXPAND2'].map((name) => `${name}.MIX`)

/** No mission runs without these. They lie open in the folder, or in REDALERT.MIX or MAIN.MIX. */
const Needed = ['LOCAL', 'HIRES', 'CONQUER', 'GENERAL', 'SOUNDS', 'ALLIES', 'RUSSIAN', 'TEMPERAT', 'SNOW', 'INTERIOR'].map((name) => `${name}.MIX`)

/** A file of the game itself, which is small enough to be read as a whole. */
interface GivenType {
  readonly Name: string
  Read(): Promise<Uint8Array>
}

/** The folder of the game, as the engine sees it. */
export class PlayerFolder implements FolderType {
  private readonly Files = new Map<string, Uint8Array>()
  /** The films. They stay where they are until they play. */
  private readonly Loose = new Map<string, () => FilmSource>()
  private readonly Movies: MixSource[] = []

  get Names(): string[] {
    return [...this.Files.keys()]
  }

  Read(name: string): Uint8Array | null {
    return this.Files.get(name.toUpperCase()) ?? null
  }

  /** Where a film such as ALLY1.VQA lies, or null when the player has not given it. A film in a file of its own goes first, as with every file. */
  Film(name: string): FilmSource | null {
    const loose = this.Loose.get(name.toUpperCase())
    if (loose !== undefined) return loose()
    for (const movies of this.Movies) {
      const film = movies.Find(name)
      if (film !== null) return film
    }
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
  }

  /** Takes in the files that the player has chosen, of which many may have nothing to do with the game, and keeps them. */
  async Add(files: Iterable<File>): Promise<void> {
    const chosen = await Promise.all(Array.from(files, async (file): Promise<GivenType[]> => {
      const name = file.name.toUpperCase()
      if (name === MAIN || Movies.test(name)) return this.Open(name, Of_Blob(file))
      if (Film.test(name)) this.Loose.set(name, () => Of_Blob(file))
      return Wanted.test(name) ? [{ Name: name, Read: async () => new Uint8Array(await file.arrayBuffer()) }] : []
    }))
    const data = await Promise.all(chosen.flat().map(async ({ Name, Read }) => [Name, await Read()] as const))
    for (const [name, bytes] of data) this.Files.set(name, bytes)
    await this.Keep(data.map(([name]) => name))
  }

  /**
   * Takes the files from an address, a folder with an index.json that lists their names. What the player has given goes before them, and the browser keeps
   * none of these. The server has to hand out parts of a file if MAIN.MIX or the films of a disc are among them.
   */
  async Fetch(address: string): Promise<void> {
    const base = new URL(address, location.href)
    const own = new Set(this.Files.keys())
    const isWhole = this.Missing().length === 0
    const paths = (await (await Get(new URL('index.json', base))).json()) as string[]
    // One that does not come does not stop the others.
    const Try = <T>(what: Promise<T>): Promise<T | null> => what.catch((error: unknown) => (console.error(error), null))
    const given = await Promise.all(paths.map((path) => {
      const name = path.slice(path.lastIndexOf('/') + 1).toUpperCase()
      const url = new URL(path.split('/').map(encodeURIComponent).join('/'), base)
      if (name === MAIN || Movies.test(name)) return Try(this.Open(name, Of_Address_In_Parts(url)))
      if (Film.test(name)) return Try(Of_Address(url).then((film) => (this.Loose.set(name, film), [])))
      return Wanted.test(name) ? [{ Name: name, Read: async () => new Uint8Array(await (await Get(url)).arrayBuffer()) }] : []
    }))
    if (isWhole) return
    await Promise.all(given.flat().map(async (file) => {
      if (file === null || own.has(file.Name)) return
      const data = await Try(file.Read())
      if (data !== null) this.Files.set(file.Name, data)
    }))
  }

  /** Looks into MAIN.MIX or a file of films. Gives what of the game itself is in there. */
  private async Open(name: string, source: FilmSource): Promise<GivenType[]> {
    const mix = await Open_Mix(name, source)
    if (name !== MAIN) {
      const known = this.Movies.findIndex(({ Header }) => Header === mix.Header)
      this.Movies.splice(known === -1 ? this.Movies.length : known, 1, mix)
      return []
    }
    for (const movies of InMainMovies) {
      const inside = mix.Find(movies)
      if (inside !== null) await this.Open(movies, inside)
    }
    return InMain.flatMap((part) => {
      const inside = mix.Find(part)
      return inside === null ? [] : [{ Name: part, Read: () => Read_Whole(inside) }]
    })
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
    this.Loose.clear()
    this.Movies.length = 0
    await Finished((await Store('files', 'readwrite')).clear())
  }

  /** The names of the files without which the game cannot start. */
  Missing(): string[] {
    Set_Folder(this)
    New_MFCD('REDALERT.MIX')
    return Needed.filter((name) => !Is_Available(name))
  }
}
