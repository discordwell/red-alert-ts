// Saved games: LOADDLG.CPP. The engine makes a text of the game, and the browser keeps it.

import { G, GAME_NORMAL, Load_Game, Save_Game, Scen, Session, Speak, THEME_NONE, Theme, VOX_LOAD1, VOX_SAVE1 } from '../../engine/all.ts'
import { lzo1x_1_compress, lzo1x_decompress } from '../../formats/lzo.ts'
import { Ask, Choice, Labelled, Make, Tell } from './panel.ts'
import { Finished, Store, Written } from './storage.ts'

interface GameName {
  readonly Name: string
  /** As the menu names it. The first saved games have none. */
  readonly Mission?: string
  /** Whether the page saved it by itself. */
  readonly IsAutomatic?: boolean
}
/** The text of Save_Game, some 4 MB, packed with gzip. The first ones are Blobs, of which Safari keeps none in a private window, and some have the type PLAIN. */
type PackedGame = Uint8Array<ArrayBuffer> | Blob
interface SavedGame extends GameName {
  readonly Game: PackedGame
}
type GameList = [time: number, game: SavedGame][]

/** So many of the games that the page saved by itself are kept. Each tab that is open has one, and each that was closed in a game. */
const MOST_AUTOMATIC = 10
const PLAIN = 'text/plain'

const Through = (data: BlobPart, transform: GenericTransformStream): Response => new Response(new Blob([data]).stream().pipeThrough(transform))
const Pack = async (game: string): Promise<Uint8Array<ArrayBuffer>> => new Uint8Array(await Through(game, new CompressionStream('gzip')).arrayBuffer())
async function Unpack(game: PackedGame): Promise<string> {
  if (game instanceof Blob && game.type === PLAIN) return game.text()
  return Through(game, new DecompressionStream('gzip')).text().catch(() => {
    throw new Error('This is no saved game, or a part of it is missing')
  })
}

/** What Save_Game writes before the first game. A game of another version of this page takes from it what it lacks. */
let unplayed = ''
export const Remember_Unplayed = (): void => void (unplayed = Save_Game())

/** The states of the running game that it can go back to after an error, the newest first. They need no room in the browser. */
let kept: readonly { readonly Time: number; readonly Text: string }[] = []
/** The second one is at least a minute older, for an error that comes again at once. */
function Remember(Text: string): void {
  const [newest, older] = kept
  const before = newest !== undefined && older !== undefined && newest.Time - older.Time < 60_000 ? older : newest
  kept = [{ Time: Date.now(), Text }, ...(before === undefined ? [] : [before])]
}
export const Kept_Times = (): readonly number[] => kept.map(({ Time }) => Time)
/** After an error nothing of the game is as it should be. This puts a state that was kept in its place, or the one before the first game. */
export const Go_Back = (time: number | null): void => void Load_Game(kept.find(({ Time }) => Time === time)?.Text ?? unplayed)

const Sides: Readonly<Record<string, string>> = { G: 'Allied', U: 'Soviet', A: 'Ants' }
function Mission_Name(): string {
  if (Session.Type !== GAME_NORMAL) return 'Skirmish'
  const [, side, number, variation] = /^SC(.)(\d+).(.)/.exec(Scen.ScenarioName) ?? []
  return side === undefined ? Scen.ScenarioName : `${Sides[side] ?? side} ${Number(number)}${variation === 'A' ? '' : variation!.toLowerCase()}`
}

const Default_Name = (): string => (Scen.Description === '' || Scen.Description === '<none>' ? Mission_Name() : Scen.Description)
const Full_Name = ({ Name, Mission = Name }: GameName): string => (Mission === Name ? Name : `${Name} (${Mission})`)

/** The saved games, the newest first. Each is known by the time at which it was saved. */
async function Games(): Promise<GameList> {
  await Take_In_Left()
  const store = await Store('games', 'readonly')
  const [times, games] = await Promise.all([Finished(store.getAllKeys()), Finished<SavedGame[]>(store.getAll())])
  return times.map((time, index): GameList[number] => [Number(time), games[index]!]).reverse()
}

const Named = (games: GameList): [value: string, name: string][] =>
  games.map(([time, game]) => [String(time), `${Full_Name(game)}, ${new Date(time).toLocaleString()}${game.IsAutomatic ? ', saved by itself' : ''}`])

/** The time by which a game is known, with a fraction that no other tab has. */
const Now = (): number => Date.now() + Math.random()

/**
 * Puts a game in the place of another one, or of none. No other is touched, whatever another tab has saved meanwhile. Both happens or, in a browser without room,
 * nothing.
 */
function Put(store: IDBObjectStore, game: SavedGame, time: number, replaced: number | null): void {
  store.put(game, time)
  if (replaced !== null) store.delete(replaced)
}

/**
 * Where a page that goes away leaves its game, and each tab has a place of its own. Safari keeps nothing else that a page writes at its very end. The text is
 * packed with LZO, which does not wait as gzip does, and there is room for ten or so.
 */
const LEFT = 'red-alert-ts game '
const place = `${LEFT}${Math.random()}`
interface LeftGame extends GameName {
  readonly Time: number
  readonly Replaced: number | null
  readonly Size: number
}

function Leave(text: string, name: GameName, Time: number, Replaced: number | null): void {
  const data = new TextEncoder().encode(text)
  const packed = new Uint8Array(data.length + (data.length >> 4) + 67)
  const size = lzo1x_1_compress(data, packed)
  let bytes = ''
  for (let at = 0; at < size; at += 1 << 13) bytes += String.fromCharCode(...packed.subarray(at, Math.min(size, at + (1 << 13))))
  const left: LeftGame = { ...name, Time, Replaced, Size: data.length }
  localStorage.setItem(place, `${JSON.stringify(left)}\n${bytes}`)
}

/** Puts what other pages have left with the saved games. */
export async function Take_In_Left(): Promise<void> {
  try {
    for (const key of Object.keys(localStorage)) {
      const text = key.startsWith(LEFT) && key !== place ? localStorage.getItem(key) : null
      if (text === null) continue
      const end = text.indexOf('\n')
      const { Time, Replaced, Size, ...name } = JSON.parse(text.slice(0, end)) as LeftGame
      const data = new Uint8Array(Size)
      lzo1x_decompress(Uint8Array.from(text.slice(end + 1), (byte) => byte.charCodeAt(0)), data)
      const game: SavedGame = { ...name, Game: await Pack(new TextDecoder().decode(data)) }
      const store = await Store('games', 'readwrite')
      Put(store, game, Time, Replaced)
      await Written(store)
      localStorage.removeItem(key)
    }
  } catch (error) {
    console.warn('A game that was left is not taken in:', error)
  }
}

/** The game that this tab has saved without being asked. */
let automatic: number | null = null
/** How many milliseconds that took, and how many nobody sees: at the usual speed a tick is shown for 50. */
let cost = Infinity
const UNSEEN = 50
/** Where it takes longer, as on a slow computer or late in a large battle, it comes seldom. Never would be worse: an error or a dead tab would take the whole mission. */
const SELDOM = 5 * 60_000

/** While somebody plays, every two minutes. */
export const Keep_In_Play = (): void => void ((cost < UNSEEN || Date.now() - (kept[0]?.Time ?? 0) > SELDOM) && Keep_By_Itself())

/** Another mission begins, and an error does not lead back into the last one. */
export function Keep_From_Now_On(): void {
  kept = []
  void Keep_By_Itself()
}

/**
 * Saves the game without being asked, in place of what this tab saved so before. When the page `is_leaving` it may be gone at once after this, and the game is
 * there all the same.
 */
export async function Keep_By_Itself(is_leaving = false): Promise<void> {
  // A tab that closes tells it twice.
  if (!G.GameActive || (kept.length > 0 && automatic !== null && Date.now() - automatic < 1000)) return
  try {
    const start = performance.now()
    const text = Save_Game()
    cost = performance.now() - start
    Remember(text)
    const name: GameName = { Name: Default_Name(), Mission: Mission_Name(), IsAutomatic: true }
    const time = Now()
    const replaced = automatic
    if (is_leaving) {
      try {
        Leave(text, name, time, replaced)
      } catch (error) {
        console.warn('There is no room to leave the game:', error) // A tab that is only hidden has the time to save it below.
      }
      automatic = time
    }

    const game: SavedGame = { ...name, Game: await Pack(text) }
    const store = await Store('games', 'readwrite')
    const Is_Newest = (): boolean => automatic === time || automatic === replaced // Meanwhile a later one may have come.
    if (!Is_Newest()) return
    Put(store, game, time, replaced)
    const [times, games] = await Promise.all([Finished(store.getAllKeys()), Finished<SavedGame[]>(store.getAll())])
    for (const old of times.filter((_, index) => games[index]!.IsAutomatic).slice(0, -MOST_AUTOMATIC)) store.delete(old)
    await Written(store)
    if (!Is_Newest()) return
    automatic = time
    localStorage.removeItem(place)
  } catch (error) {
    console.warn('The game is not kept:', error)
  }
}

/** Hands a game to the player as a file. */
async function Write_File(game: SavedGame): Promise<void> {
  const link = Make('a', { href: URL.createObjectURL(new Blob([await Pack(await Unpack(game.Game))])), download: `${Full_Name(game)}.rasave` })
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

/** Safari's rule against pages that follow people: https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ */
async function Kept_For_A_Week(): Promise<Node | string> {
  if (navigator.vendor !== 'Apple Computer, Inc.' || (await navigator.storage?.persisted?.().catch(() => false))) return ''
  return Make('p', {}, 'Safari deletes your saved games, and the game’s files with them, after seven days on which you use Safari but not this page. A game that you save to a file stays.')
}

export async function Save_Dialog(): Promise<void> {
  const games = (await Games().catch((): GameList => [])).filter(([, game]) => !game.IsAutomatic)
  const place = Choice([['', 'A new game'], ...Named(games)])
  const name = Make('input', { value: Default_Name(), maxLength: 40 }) // Or the list has no room for the mission and the time.
  place.addEventListener('change', () => void (name.value = games.find(([time]) => String(time) === place.value)?.[1].Name ?? Default_Name()))
  const answer = await Ask('Save the game', [Labelled('Save as', place), Labelled('Name', name), await Kept_For_A_Week()], [
    { Value: 'save', Label: 'Save' }, { Value: 'file', Label: 'Save to a file' }, { Value: 'back', Label: 'Cancel', IsEscape: true },
  ])
  if (answer === 'back') return
  try {
    const game: SavedGame = { Name: name.value || Default_Name(), Mission: Mission_Name(), Game: await Pack(Save_Game()) }
    if (answer === 'file') await Write_File(game)
    else {
      const store = await Store('games', 'readwrite')
      Put(store, game, Now(), place.value === '' ? null : Number(place.value))
      await Written(store)
    }
    Speak(VOX_SAVE1)
  } catch (error) {
    await Tell('The game is not saved', [`${error}\n\nThe browser has no room, or may keep nothing for this page. You can save the game to a file.`])
  }
}

/** Returns whether another game runs now. */
export async function Load_Dialog(): Promise<boolean> {
  for (;;) {
    const games = await Games().catch((): GameList => [])
    const choice = Choice(Named(games))
    choice.size = Math.min(Math.max(games.length, 2), 10)
    choice.selectedIndex = 0
    choice.style.width = '100%'
    const answer = await Ask('Load a game', games.length === 0 ? ['This browser has kept no game yet.'] : [choice], [
      ...(games.length === 0 ? [] : [{ Value: 'load', Label: 'Load' }, { Value: 'delete', Label: 'Delete' }, { Value: 'write', Label: 'Save to a file' }] as const),
      { Value: 'read', Label: 'Load from a file' }, { Value: 'back', Label: 'Cancel', IsEscape: true },
    ])
    if (answer === 'back') return false
    if (answer === 'read') {
      const file = Make('input', { type: 'file', accept: '.rasave' })
      if ((await Ask('Load a game from a file', [file], [{ Value: 'load', Label: 'Load' }, { Value: 'back', Label: 'Cancel', IsEscape: true }])) === 'back') continue
      if (file.files!.length > 0 && (await Go_On_With(file.files![0]!))) return true
      continue
    }
    const [time, game] = games[choice.selectedIndex]!
    if (answer === 'write') await Write_File(game)
    else if (answer === 'load') {
      if (await Go_On_With(game.Game)) return true
    } else if ((await Ask(`Delete ${Full_Name(game)}?`, [], [{ Value: 'yes', Label: 'Delete' }, { Value: 'no', Label: 'Cancel', IsEscape: true }])) === 'yes') {
      const store = await Store('games', 'readwrite')
      store.delete(time)
      await Written(store)
    }
  }
}

/** Returns whether the game runs now. If it does not fit, the one that was running goes on. */
async function Go_On_With(game: PackedGame): Promise<boolean> {
  const before = Save_Game()
  try {
    const text = await Unpack(game)
    const strange = Load_Game(text, unplayed)
    kept = [] // They are of another game.
    Remember(Save_Game())
    Speak(VOX_LOAD1)
    if (strange.length > 0) {
      console.warn('The saved game differs in', strange)
      await Tell('This game is from another version of this page', ['It goes on, but something in it may be missing or begin anew.'])
    }
    return true
  } catch (error) {
    Load_Game(before)
    if (!G.GameActive) Theme.Queue_Song(THEME_NONE) // The menu has none.
    await Tell('This game cannot be loaded', [String(error).replace('Error: ', '')])
    return false
  }
}
