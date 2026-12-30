// The game's files. The player gives them from their own disk, and the browser keeps them for the next time. Nothing is ever sent. Whoever builds the page can
// name an address that has them instead.

import { Is_Available, New_MFCD, Set_Folder, type FolderType } from '../../engine/all.ts'
import { Calculate_CRC } from '../../formats/crc.ts'
import { FastKey, MixFileClass } from '../../formats/mixfile.ts'

/** What the engine looks for beside the files of the game itself: maps, their lists, texts and settings. */
const Wanted = /\.(MIX|INI|ENG|PKT|MPR|AUD)$/
/** Films are not shown, and they are large. */
const Films = /^MOVIES\d*\.MIX$/

/** What the MAIN.MIX of a disc holds beside its films. Only these parts of its 450 MB are kept. */
const InMain = ['CONQUER', 'GENERAL', 'ALLIES', 'RUSSIAN', 'SOUNDS', 'SCORES', 'TEMPERAT', 'SNOW', 'INTERIOR', 'EXPAND', 'EXPAND2'].map((name) => `${name}.MIX`)
/** The header of MAIN.MIX has a line for each of a dozen files. */
const HEADER = 1 << 16

/** No mission runs without these. They lie open in the folder, or in REDALERT.MIX or MAIN.MIX. */
const Needed = ['LOCAL', 'HIRES', 'CONQUER', 'GENERAL', 'SOUNDS', 'ALLIES', 'RUSSIAN', 'TEMPERAT', 'SNOW', 'INTERIOR'].map((name) => `${name}.MIX`)

const DATABASE = 'red-alert-ts'
const STORE = 'files'

const Finished = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

async function Store(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const open = indexedDB.open(DATABASE, 1)
  open.onupgradeneeded = () => void open.result.createObjectStore(STORE)
  return (await Finished(open)).transaction(STORE, mode).objectStore(STORE)
}

/** The folder of the game, as the engine sees it. */
export class PlayerFolder implements FolderType {
  private readonly Files = new Map<string, Uint8Array>()

  get Names(): string[] {
    return [...this.Files.keys()]
  }

  Read(name: string): Uint8Array | null {
    return this.Files.get(name.toUpperCase()) ?? null
  }

  /** Takes in what the browser has kept. */
  async Load(): Promise<void> {
    const store = await Store('readonly')
    const [names, files] = await Promise.all([Finished(store.getAllKeys()), Finished<Blob[]>(store.getAll())])
    const data = await Promise.all(files.map((file) => file.arrayBuffer()))
    names.forEach((name, index) => this.Files.set(String(name), new Uint8Array(data[index]!)))
  }

  /** Takes in the files that the player has chosen, of which many may have nothing to do with the game, and keeps them. */
  async Add(files: Iterable<File>): Promise<void> {
    const chosen = new Map<string, Blob>()
    for (const file of files) {
      const name = file.name.toUpperCase()
      if (!Wanted.test(name) || Films.test(name)) continue
      if (name === 'MAIN.MIX') for (const [part, blob] of await Parts_Of_Main(file)) chosen.set(part, blob)
      else chosen.set(name, file)
    }
    for (const [name, blob] of chosen) this.Files.set(name, new Uint8Array(await blob.arrayBuffer()))
    await this.Keep([...chosen.keys()])
  }

  /**
   * Takes the files from an address, a folder with an index.json that lists their names. What the player has given goes before them, and the browser keeps
   * none of these.
   */
  async Fetch(address: string): Promise<void> {
    const Get = async (name: string): Promise<Response> => {
      const response = await fetch(new URL(name, new URL(address, location.href)))
      if (!response.ok) throw new Error(`${response.url} answers ${response.status}`)
      return response
    }
    const names = (await (await Get('index.json')).json()) as string[]
    await Promise.all(names.map(async (name) => {
      const known = name.toUpperCase()
      if (Wanted.test(known) && !Films.test(known) && !this.Files.has(known)) this.Files.set(known, new Uint8Array(await (await Get(name)).arrayBuffer()))
    }))
  }

  /** Writes a file, such as REDALERT.INI with the player's settings. */
  async Write(name: string, data: Uint8Array): Promise<void> {
    this.Files.set(name, data)
    await this.Keep([name])
  }

  private async Keep(names: string[]): Promise<void> {
    const store = await Store('readwrite')
    await Promise.all(names.map((name) => Finished(store.put(new Blob([this.Files.get(name)! as Uint8Array<ArrayBuffer>]), name))))
    // Without this the browser may throw the files away when the disk fills up.
    void navigator.storage?.persist?.()
  }

  async Forget(): Promise<void> {
    this.Files.clear()
    await Finished((await Store('readwrite')).clear())
  }

  /** The names of the files without which the game cannot start. */
  Missing(): string[] {
    Set_Folder(this)
    New_MFCD('REDALERT.MIX')
    return Needed.filter((name) => !Is_Available(name))
  }
}

async function Parts_Of_Main(file: File): Promise<[name: string, part: Blob][]> {
  const main = new MixFileClass(file.name, new Uint8Array(await file.slice(0, HEADER).arrayBuffer()), FastKey)
  main.Unlink()
  return InMain.flatMap((name) => {
    const block = main.HeaderBuffer.find(({ CRC }) => CRC === Calculate_CRC(name))
    if (block === undefined) return []
    const start = main.DataStart + block.Offset
    return [[name, file.slice(start, start + block.Size)] as [string, Blob]]
  })
}
