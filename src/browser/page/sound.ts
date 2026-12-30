// Plays what the engine asks for: effects and speech from its SoundQueue, and songs for its ThemeClass.

import {
  G, GAME_NORMAL, HOUSE_GOOD, Is_Available, Load_Alloc_Data, Map as GameMap, Options, Session, SoundQueue, THEME_CRUS, THEME_NONE, Theme, type SoundRequest, type ThemePlayer,
} from '../../engine/all.ts'
import { Uncompress_Pieces } from '../../formats/aud.ts'
import { Audio_Init } from '../sound-output.ts'
import { Sound_Effect, Sound_Effect_Coord, type SoundGame } from '../sound-effect.ts'
import { SoundClass, type Sample } from '../sound.ts'
import { SpeechClass } from '../speech.ts'

const AUD_FLAG_16BIT = 2
/** So many samples go to the sound card at a time. Most sounds are shorter, and a song is cut up. */
const PIECE = 1 << 16

/** The numbers come from the header, and the samples are unpacked while the sound plays. */
function Read_Sample(data: Uint8Array): Sample {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  return {
    Rate: view.getUint16(0, true),
    Length: view.getInt32(6, true) >> (view.getUint8(10) & AUD_FLAG_16BIT ? 1 : 0),
    Blocks: () => Uncompress_Pieces(data, PIECE),
  }
}

/** The song that the menu has in the original. It comes in place of the one that plays or waits. */
export function Play_Menu_Song(): void {
  Theme.Queue_Song(THEME_NONE)
  Theme.Queue_Song(THEME_CRUS)
}

export class PageSound {
  private readonly Samples = new Map<string, Sample | null>()
  readonly Context: AudioContext
  private readonly Sound: SoundClass
  private readonly Speech: SpeechClass
  private readonly Game: SoundGame
  /** A film plays. What sounds already goes on under it, and a song fades, but nothing new begins. */
  InMovie = false

  /** `tickcount` counts 60 to a second, also while the game stands still, since music goes on then. */
  constructor(tickcount: () => number) {
    const { Context, Output } = Audio_Init()
    this.Context = Context
    this.Sound = new SoundClass(tickcount, Output)
    this.Game = {
      get Volume() { return Options.Volume },
      get ActLike() { return G.PlayerPtr?.ActLike ?? HOUSE_GOOD },
      get TacticalCoord() { return GameMap.TacticalCoord },
      get TacLeptonWidth() { return GameMap.TacLeptonWidth },
      In_View: (cell) => GameMap.In_View(cell),
      Retrieve: (name) => this.Retrieve(name),
    }
    this.Speech = new SpeechClass(this.Sound, this.Game)
  }

  private Retrieve(name: string): Sample | null {
    let sample = this.Samples.get(name)
    if (sample === undefined) {
      const data = Load_Alloc_Data(name)
      sample = data === null ? null : Read_Sample(data)
      this.Samples.set(name, sample)
    }
    return sample
  }

  /**
   * The songs lie in SCORES.MIX, and not every player has it. Without them ThemeClass must not have a player, since it searches until it finds a song that is
   * allowed. RULES.INI allows this one to every side from the first mission on. (MAP and INTRO are always there, but they are for other places.)
   */
  Start_Music(): void {
    this.Samples.clear() // The player may have added files.
    const { Sound } = this
    const player: ThemePlayer = {
      File_Stream_Sample_Vol: (filename, volume) => {
        const data = Load_Alloc_Data(filename)
        return Sound.File_Stream_Sample_Vol(data === null ? null : Read_Sample(data), volume)
      },
      Sample_Status: (handle) => Sound.Sample_Status(handle),
      Stop_Sample: (handle) => Sound.Stop_Sample(handle),
      Fade_Sample: (handle, ticks) => Sound.Fade_Sample(handle, ticks),
      Set_Score_Vol: (volume) => void Sound.Set_Score_Vol(volume),
      Sound_Callback: () => Sound.Sound_Callback(),
    }
    if (Is_Available('HELL226M.AUD')) Theme.Player = player
    Options.One_Time()
  }

  /** The music's volume outside of skirmishes, which have one of their own. The original forgets this one there, and is silent in all missions behind a skirmish. */
  private Volume = Options.ScoreVolume
  private IsSkirmish = false

  private Change_Volume(): void {
    const is_skirmish = G.GameActive && Session.Type !== GAME_NORMAL
    if (is_skirmish !== this.IsSkirmish) Options.Set_Score_Volume(is_skirmish ? Options.MultiScoreVolume : this.Volume, false)
    this.IsSkirmish = is_skirmish
    if (!is_skirmish) this.Volume = Options.ScoreVolume
  }

  /** Comes after each tick and each look at the mouse and the keys. */
  Call_Back(): void {
    this.Change_Volume()
    const film = SoundQueue.findIndex(({ What }) => What === 'Play_Movie')
    if (!this.InMovie) for (const request of SoundQueue.splice(0, film === -1 ? Infinity : film)) this.Start(request)
    this.Sound.Sound_Callback()
    if (this.InMovie || film !== -1) return
    Theme.AI()
    this.Speech.Speak_AI()
  }

  private Start(request: SoundRequest): void {
    switch (request.What) {
      case 'Sound_Effect':
        Sound_Effect(this.Sound, this.Game, request.voc, request.volume, request.variation, request.pan_value, request.house)
        break

      case 'Sound_Effect_Coordinate':
        Sound_Effect_Coord(this.Sound, this.Game, request.voc, request.coord, request.variation, request.house)
        break

      case 'Speak':
        this.Speech.Speak(request.voice)
        break

      case 'Stop_Speaking':
        this.Speech.Stop_Speaking()
        break
    }
  }

  /** Play_Sample of the original, for the screens between two missions. */
  Play(name: string, volume: number): void {
    this.Sound.Play_Sample(this.Retrieve(name), 255, volume)
  }

  Is_Speaking(): boolean {
    return this.Speech.Is_Speaking()
  }

  /** Whether the browser lets the page make a sound. Most do not before the first click or key, and a slow one answers late when it does. */
  async Is_Allowed(): Promise<boolean> {
    const resumed = this.Context.resume().catch(() => {})
    if (navigator.userActivation?.hasBeenActive) return true
    await Promise.race([resumed, new Promise((resolve) => setTimeout(resolve, 300))])
    return this.Context.state === 'running'
  }

  /** A page that nobody sees makes no sound. */
  Hold(hidden: boolean): void {
    void (hidden ? this.Context.suspend() : this.Context.resume())
  }
}
