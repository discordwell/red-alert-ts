// Saved games: LOADDLG.CPP. The engine makes a text of the game, and the browser keeps it.

import { Load_Game, Save_Game, Scen, Session, GAME_NORMAL, Speak, VOX_LOAD1, VOX_SAVE1 } from '../../engine/all.ts'
import { Ask, Choice, Labelled, Make, Tell } from './panel.ts'
import { Finished, Store } from './storage.ts'

interface SavedGame {
  readonly Name: string
  /** The text of Save_Game, packed with gzip: it has some 10 MB. */
  readonly Game: Blob
}

const Through = (blob: Blob, transform: GenericTransformStream): Response => new Response(blob.stream().pipeThrough(transform))

/** The saved games by the time at which they were saved, the newest first. */
async function Games(): Promise<[time: number, name: string][]> {
  const store = await Store('games', 'readonly')
  const [times, games] = await Promise.all([Finished(store.getAllKeys()), Finished<SavedGame[]>(store.getAll())])
  return times.map((time, index): [number, string] => [Number(time), games[index]!.Name]).reverse()
}

export const Has_Games = async (): Promise<boolean> => (await Games().catch(() => [])).length > 0

export async function Save_Dialog(): Promise<void> {
  const mission = Session.Type === GAME_NORMAL ? Scen.ScenarioName.replace(/\..*/, '') : 'Skirmish'
  const name = Make('input', { value: Scen.Description === '' || Scen.Description === '<none>' ? mission : `${mission}: ${Scen.Description}` })
  const answer = await Ask('Save the game', [Labelled('Name', name)], [{ Value: 'save', Label: 'Save' }, { Value: 'back', Label: 'Cancel', IsEscape: true }])
  if (answer !== 'save') return
  try {
    const game: SavedGame = { Name: name.value, Game: await Through(new Blob([Save_Game()]), new CompressionStream('gzip')).blob() }
    await Finished((await Store('games', 'readwrite')).put(game, Date.now()))
    Speak(VOX_SAVE1)
  } catch (error) {
    await Tell('The game is not saved', [String(error)])
  }
}

/** Returns whether another game runs now. If a saved game does not fit, the one that was running is lost. */
export async function Load_Dialog(): Promise<'loaded' | 'back' | 'lost'> {
  for (;;) {
    const games = await Games()
    if (games.length === 0) return 'back'
    const choice = Choice(games.map(([time, name]) => [String(time), `${name}, ${new Date(time).toLocaleString()}`]))
    const answer = await Ask('Load a game', [Labelled('Game', choice)], [
      { Value: 'load', Label: 'Load' }, { Value: 'delete', Label: 'Delete' }, { Value: 'back', Label: 'Cancel', IsEscape: true },
    ])
    if (answer === 'back') return 'back'
    const time = Number(choice.value)
    if (answer === 'delete') {
      await Finished((await Store('games', 'readwrite')).delete(time))
      continue
    }
    const { Game } = await Finished<SavedGame>((await Store('games', 'readonly')).get(time))
    try {
      Load_Game(await Through(Game, new DecompressionStream('gzip')).text())
      Speak(VOX_LOAD1)
      return 'loaded'
    } catch (error) {
      await Tell('This game cannot be loaded', [String(error)])
      return 'lost'
    }
  }
}
