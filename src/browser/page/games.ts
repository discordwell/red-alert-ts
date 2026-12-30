// Saved games: LOADDLG.CPP. The engine makes a text of the game, and the browser keeps it.

import { G, GAME_NORMAL, Load_Game, Save_Game, Scen, Session, Speak, THEME_NONE, Theme, VOX_LOAD1, VOX_SAVE1 } from '../../engine/all.ts'
import { Ask, Choice, Labelled, Make, Tell } from './panel.ts'
import { Finished, Store, Written } from './storage.ts'

interface SavedGame {
  readonly Name: string
  /** As the menu names it. The first saved games have none. */
  readonly Mission?: string
  /** Whether the page saved it by itself. */
  readonly IsAutomatic?: boolean
  /** The text of Save_Game, packed with gzip: it has some 4 MB. */
  readonly Game: Blob
}
type GameList = [time: number, game: SavedGame][]

/** So many of the games that the page saves by itself are kept. Each tab has one, and it goes on being the newest while somebody plays there. */
const MOST_AUTOMATIC = 10

const Through = (blob: Blob, transform: GenericTransformStream): Response => new Response(blob.stream().pipeThrough(transform))
const Unpack = (game: Blob): Promise<string> =>
  Through(game, new DecompressionStream('gzip')).text().catch(() => {
    throw new Error('This is no saved game, or a part of it is missing')
  })

/** What Save_Game writes before the first game. A game of another version of this page takes from it what it lacks. */
let unplayed = ''
export const Remember_Unplayed = (): void => void (unplayed = Save_Game())

const Sides: Readonly<Record<string, string>> = { G: 'Allied', U: 'Soviet', A: 'Ants' }
function Mission_Name(): string {
  if (Session.Type !== GAME_NORMAL) return 'Skirmish'
  const [, side, number, variation] = /^SC(.)(\d+).(.)/.exec(Scen.ScenarioName) ?? []
  return side === undefined ? Scen.ScenarioName : `${Sides[side] ?? side} ${Number(number)}${variation === 'A' ? '' : variation!.toLowerCase()}`
}

async function This_Game(name: string, is_automatic = false): Promise<SavedGame> {
  const game = new Blob([Save_Game()])
  return { Name: name, Mission: Mission_Name(), IsAutomatic: is_automatic, Game: await Through(game, new CompressionStream('gzip')).blob() }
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

/**
 * Keeps a game, and takes away the one whose place it takes. No other is touched, whatever another tab has saved meanwhile. Either all of this happens or, in a
 * browser without room, nothing. Returns the time by which the game is known.
 */
async function Keep(game: SavedGame, replaced: number | null): Promise<number> {
  const store = await Store('games', 'readwrite')
  let time = Date.now()
  while ((await Finished(store.getKey(time))) !== undefined) time++
  store.add(game, time)
  if (replaced !== null) store.delete(replaced)
  if (game.IsAutomatic) {
    const [times, games] = await Promise.all([Finished(store.getAllKeys()), Finished<SavedGame[]>(store.getAll())])
    times.filter((_, index) => games[index]!.IsAutomatic).slice(0, -MOST_AUTOMATIC).forEach((old) => store.delete(old))
  }
  await Written(store)
  return time
}

let automatic: number | null = null
let is_keeping = false

/** Saves the game without being asked, in place of what this tab saved so before. */
export async function Keep_By_Itself(): Promise<void> {
  if (is_keeping) return
  is_keeping = true
  try {
    automatic = await Keep(await This_Game(Default_Name(), true), automatic)
  } catch (error) {
    console.warn('The game is not kept:', error)
  }
  is_keeping = false
}

/** Hands a game to the player as a file. */
function Write_File(game: SavedGame): void {
  const link = Make('a', { href: URL.createObjectURL(game.Game), download: `${Full_Name(game)}.rasave` })
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

export async function Save_Dialog(): Promise<void> {
  const games = (await Games().catch((): GameList => [])).filter(([, game]) => !game.IsAutomatic)
  const place = Choice([['', 'A new game'], ...Named(games)])
  const name = Make('input', { value: Default_Name() })
  place.addEventListener('change', () => void (name.value = games.find(([time]) => String(time) === place.value)?.[1].Name ?? Default_Name()))
  const answer = await Ask('Save the game', [Labelled('Save as', place), Labelled('Name', name)], [
    { Value: 'save', Label: 'Save' }, { Value: 'file', Label: 'Save to a file' }, { Value: 'back', Label: 'Cancel', IsEscape: true },
  ])
  if (answer === 'back') return
  try {
    const game = await This_Game(name.value || Default_Name())
    if (answer === 'file') Write_File(game)
    else await Keep(game, place.value === '' ? null : Number(place.value))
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
    if (answer === 'write') Write_File(game)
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
  const before = G.GameActive ? Save_Game() : unplayed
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
    await Tell('This game cannot be loaded', [String(error)])
    return false
  }
}
