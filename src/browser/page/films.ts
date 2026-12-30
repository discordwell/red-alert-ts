// Where the player's films lie. Those of a disc have 400 MB, so they stay there, and each is read while it plays. The browser keeps a copy only if the player
// asks for it. Chromium can also keep the way to a file, and then asks the player at the next start whether this page may go it again.

import type { FilmSource } from '../../formats/vqa.ts'
import { Of_Blob, Open_Mix, type Source } from './sources.ts'
import { Finished, Store, Written } from './storage.ts'

// Whoever copies both discs into one folder has to give one of them another name, such as MAIN2.MIX or "MAIN (2).MIX".
export const Is_Main = (path: string): boolean => /(^|\/)MAIN[^/]*\.MIX$/i.test(path)
const Movies = /^MOVIES.*\.MIX$/
const InMain = ['', 1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => `MOVIES${number}.MIX`)
export const Is_Film = (name: string): boolean => /\.VQA$/i.test(name)
/** Whether a file of this name, in upper case, may hold films. All of them are too large to be read as a whole. */
export const Has_Films = (name: string): boolean => Is_Main(name) || Movies.test(name) || Is_Film(name)

// Of all browsers only Chromium has these, and TypeScript does not know them.
declare global {
  interface FileSystemHandle {
    queryPermission?(): Promise<PermissionState>
    requestPermission?(): Promise<PermissionState>
  }
  interface FileSystemDirectoryHandle {
    values(): AsyncIterable<FileSystemHandle>
  }
}

/** All files of a folder and the folders in it, or the one file. */
export async function Files_Of(way: FileSystemHandle): Promise<File[]> {
  if (way instanceof FileSystemFileHandle) return [await way.getFile()]
  const files: File[] = []
  if (way instanceof FileSystemDirectoryHandle) for await (const inner of way.values()) files.push(...(await Files_Of(inner)))
  return files
}

/** A film, or a file with many. */
interface ReelType {
  readonly Name: string
  readonly Mark: string
  readonly Source: Source
  Find(name: string): FilmSource | null
}
/** What the browser keeps, by the mark of the film or by a number. */
type KeptType = { readonly Name: string; readonly Film: Blob } | FileSystemHandle

export class FilmsClass {
  private Reels: ReelType[] = []
  /** The marks of those of which the browser has a copy. */
  private readonly Copied = new Set<string>()
  /** Files and folders with films to which the browser knows the way. */
  private Ways: FileSystemHandle[] = []
  /** Whether the browser wants a click from the player before it goes there again. */
  IsWaiting = false

  Find(name: string): FilmSource | null {
    for (const reel of this.Reels) {
      const film = reel.Find(name)
      if (film !== null) return film
    }
    return null
  }

  /** Notes the films of a file for which Has_Films is true. */
  async Take(name: string, source: Source): Promise<void> {
    if (Is_Film(name)) {
      // As with every file, one that lies open goes before one in a MIX file.
      const Find = (other: string): Source | null => (other.toUpperCase() === name ? source : null)
      this.Reels = [{ Name: name, Mark: name, Source: source, Find }, ...this.Reels.filter(({ Mark }) => Mark !== name)]
      return
    }
    const { Mark, Find } = await Open_Mix(name, source)
    if (!Is_Main(name)) {
      this.Reels = [...this.Reels.filter((reel) => reel.Mark !== Mark), { Name: name, Mark, Source: source, Find }]
      return
    }
    for (const inner of InMain) {
      const movies = Find(inner)
      if (movies !== null) await this.Take(inner, movies)
    }
  }

  /** Those on the player's disk, of which the browser has no copy. */
  private get Uncopied(): ReelType[] {
    return this.Reels.filter(({ Mark, Source }) => Source.Blob !== undefined && !this.Copied.has(Mark))
  }

  /** How many bytes a copy would need. */
  get Size(): number {
    return this.Uncopied.reduce((sum, { Source }) => sum + Source.Size, 0)
  }

  get IsEmpty(): boolean {
    return this.Reels.length === 0
  }

  get IsCopied(): boolean {
    return this.Copied.size > 0
  }

  get IsRemembered(): boolean {
    return this.Ways.length > 0
  }

  /** Takes in what the browser has kept. */
  async Load(): Promise<void> {
    const store = await Store('films', 'readonly')
    const [marks, all] = await Promise.all([Finished(store.getAllKeys()), Finished<KeptType[]>(store.getAll())])
    for (const [index, kept] of all.entries()) {
      if ('Film' in kept) {
        this.Copied.add(String(marks[index]))
        await this.Take(kept.Name, Of_Blob(kept.Film))
      } else this.Ways.push(kept)
    }
    this.IsWaiting = (await Promise.all(this.Ways.map((way) => way.queryPermission?.()))).includes('prompt')
    if (!this.IsWaiting) await this.Go()
  }

  /** Asks the browser for the films that it knows the way to. It allows that only behind a click, and may ask the player. */
  async Ask_Browser(): Promise<void> {
    // For both discs at once: a click counts for five seconds, and the player may think longer about the first question.
    await Promise.all(this.Ways.map((way) => way.requestPermission?.().catch(console.warn)))
    this.IsWaiting = false
    await this.Go()
  }

  private async Go(): Promise<void> {
    for (const way of this.Ways) {
      try {
        for (const file of await Files_Of(way)) {
          const name = file.name.toUpperCase()
          if (Has_Films(name)) await this.Take(name, Of_Blob(file))
        }
      } catch (error) {
        console.warn(`${way.name} is not there, or may not be read:`, error)
      }
    }
  }

  /** Keeps the way to files and folders that the player has chosen. */
  async Remember(ways: readonly FileSystemHandle[]): Promise<void> {
    const known = await Promise.all(ways.map((way) => Promise.all(this.Ways.map((other) => way.isSameEntry(other)))))
    const more = ways.filter((_, index) => !known[index]!.includes(true))
    const store = await Store('films', 'readwrite')
    for (const way of more) store.put(way, Math.random())
    await Written(store)
    this.Ways.push(...more)
  }

  /** Copies the films into the browser. Fails when there is no room, or the browser keeps nothing. */
  async Copy(): Promise<void> {
    for (const { Name, Mark, Source } of this.Uncopied) {
      const store = await Store('films', 'readwrite')
      store.put({ Name, Film: Source.Blob! } satisfies KeptType, Mark)
      await Written(store)
      this.Copied.add(Mark)
    }
    // Now nobody needs the way.
    const store = await Store('films', 'readwrite')
    for (const key of await Finished(store.getAllKeys())) if (typeof key === 'number') store.delete(key)
    this.Ways = []
    this.IsWaiting = false
  }

  async Forget(): Promise<void> {
    this.Reels = []
    this.Copied.clear()
    this.Ways = []
    this.IsWaiting = false
    await Finished((await Store('films', 'readwrite')).clear())
  }
}
