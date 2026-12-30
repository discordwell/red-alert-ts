// Saved games: LOADDLG.CPP. The engine makes a text of the game, and the browser keeps it.

import { G, GAME_NORMAL, Load_Game, Save_Game, Scen, Session, Speak, THEME_NONE, Theme, VOX_LOAD1, VOX_SAVE1 } from '../../engine/all.ts'
import { Ask, Choice, Labelled, Make, Tell } from './panel.ts'
import { Finished, Store, Store_Now, Written } from './storage.ts'

interface SavedGame {
  readonly Name: string
  /** As the menu names it. The first saved games have none. */
  readonly Mission?: string
  /** Whether the page saved it by itself. */
  readonly IsAutomatic?: boolean
  /** The text of Save_Game, some 4 MB, packed with gzip. A page that went away had no time to pack it, and then the type is PLAIN. */
  readonly Game: Blob
}
type GameList = [time: number, game: SavedGame][]

/** So many of the games that the page saved by itself are kept. Each tab that is open has one, and each that was closed in a game. */
const MOST_AUTOMATIC = 10
const PLAIN = 'text/plain'

const Through = (blob: Blob, transform: GenericTransformStream): Response => new Response(blob.stream().pipeThrough(transform))
const Pack = (game: Blob): Promise<Blob> => (game.type === PLAIN ? Through(game, new CompressionStream('gzip')).blob() : Promise.resolve(game))
const Unpack = (game: Blob): Promise<string> =>
  game.type === PLAIN ? game.text() : Through(game, new DecompressionStream('gzip')).text().catch(() => {
    throw new Error('This is no saved game, or a part of it is missing')
  })
const Current_Game = (): Blob => new Blob([Save_Game()], { type: PLAIN })

/** What Save_Game writes before the first game. A game of another version of this page takes from it what it lacks. */
let unplayed = ''
export const Remember_Unplayed = (): void => void (unplayed = Save_Game())

const Sides: Readonly<Record<string, string>> = { G: 'Allied', U: 'Soviet', A: 'Ants' }
function Mission_Name(): string {
  if (Session.Type !== GAME_NORMAL) return 'Skirmish'
  const [, side, number, variation] = /^SC(.)(\d+).(.)/.exec(Scen.ScenarioName) ?? []
  return side === undefined ? Scen.ScenarioName : `${Sides[side] ?? side} ${Number(number)}${variation === 'A' ? '' : variation!.toLowerCase()}`
}

const Default_Name = (): string => (Scen.Description === '' || Scen.Description === '<none>' ? Mission_Name() : Scen.Description)
const Full_Name = ({ Name, Mission = Name }: SavedGame): string => (Mission === Name ? Name : `${Name} (${Mission})`)

/** The saved games, the newest first. Each is known by the time at which it was saved. */
async function Games(): Promise<GameList> {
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
  store.add(game, time)
  if (replaced !== null) store.delete(replaced)
}

/** The game that this tab has saved without being asked. */
let automatic: number | null = null
/** How many milliseconds that took, and how many nobody sees: at the usual speed a tick is shown for 50. */
let cost = Infinity
const UNSEEN = 50

/** While somebody plays. On a slow computer nothing is saved then. */
export const Keep_In_Play = (): void => void (cost < UNSEEN && Keep_By_Itself())

/**
 * Saves the game without being asked, in place of what this tab saved so before. When the page `is_leaving` it may be gone at once after this, and the game is
 * there all the same.
 */
export async function Keep_By_Itself(is_leaving = false): Promise<void> {
  // A tab that closes tells it twice.
  if (!G.GameActive || (automatic !== null && Date.now() - automatic < 1000)) return
  try {
    const start = performance.now()
    const game: SavedGame = { Name: Default_Name(), Mission: Mission_Name(), IsAutomatic: true, Game: Current_Game() }
    cost = performance.now() - start
    const time = Now()
    const replaced = automatic
    const now = is_leaving ? Store_Now('games') : undefined
    if (now !== undefined) {
      Put(now, game, time, replaced)
      now.transaction.commit()
      automatic = time
    }

    const packed = { ...game, Game: await Pack(game.Game) }
    const store = await Store('games', 'readwrite')
    if (automatic !== time && automatic !== replaced) return // Meanwhile a later one has come.
    store.put(packed, time)
    if (replaced !== null) store.delete(replaced) // Before, there may have been no room.
    const [times, games] = await Promise.all([Finished(store.getAllKeys()), Finished<SavedGame[]>(store.getAll())])
    for (const old of times.filter((_, index) => games[index]!.IsAutomatic).slice(0, -MOST_AUTOMATIC)) store.delete(old)
    await Written(store)
    automatic = time
  } catch (error) {
    console.warn('The game is not kept:', error)
  }
}

/** Hands a game to the player as a file. */
async function Write_File(game: SavedGame): Promise<void> {
  const link = Make('a', { href: URL.createObjectURL(await Pack(game.Game)), download: `${Full_Name(game)}.rasave` })
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

export async function Save_Dialog(): Promise<void> {
  const games = (await Games().catch((): GameList => [])).filter(([, game]) => !game.IsAutomatic)
  const place = Choice([['', 'A new game'], ...Named(games)])
  const name = Make('input', { value: Default_Name(), maxLength: 40 }) // Or the list has no room for the mission and the time.
  place.addEventListener('change', () => void (name.value = games.find(([time]) => String(time) === place.value)?.[1].Name ?? Default_Name()))
  const answer = await Ask('Save the game', [Labelled('Save as', place), Labelled('Name', name)], [
    { Value: 'save', Label: 'Save' }, { Value: 'file', Label: 'Save to a file' }, { Value: 'back', Label: 'Cancel', IsEscape: true },
  ])
  if (answer === 'back') return
  try {
    const game: SavedGame = { Name: name.value || Default_Name(), Mission: Mission_Name(), Game: await Pack(Current_Game()) }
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
async function Go_On_With(game: Blob): Promise<boolean> {
  const before = Save_Game()
  try {
    const strange = Load_Game(await Unpack(game), unplayed)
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
