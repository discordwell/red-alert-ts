/*
**	Command & Conquer Red Alert(tm)
**	Copyright 2025 Electronic Arts Inc.
**
**	This program is free software: you can redistribute it and/or modify
**	it under the terms of the GNU General Public License as published by
**	the Free Software Foundation, either version 3 of the License, or
**	(at your option) any later version.
**
**	This program is distributed in the hope that it will be useful,
**	but WITHOUT ANY WARRANTY; without even the implied warranty of
**	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
**	GNU General Public License for more details.
**
**	You should have received a copy of the GNU General Public License
**	along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

// Translated to TypeScript and changed: the speech of AUDIO.CPP.

import { VOX_NONE } from '../engine/defines.ts'
import { Int_Times_Fixed } from '../engine/fixed.ts'
import type { SoundGame } from './sound-effect.ts'
import type { Sample, SoundClass } from './sound.ts'

/** For each VoxType its file. */
const Speech = `
  MISNWON1 MISNLST1 PROGRES1 CONSCMP1 UNITRDY1 NEWOPT1 NODEPLY1 STRCKIL1 NOPOWR1 NOFUNDS1 BCT1 REINFOR1 CANCLD1 ABLDGIN1 LOPOWER1 NOFUNDS1
  BASEATK1 NOBUILD1 PRIBLDG1 TANK01 none UNITLST1 SLCTTGT1 ENMYAPP1 SILOND1 ONHOLD1 REPAIR1 none none AUNITL1 none AAPPRO1 AARRIVE1 none none
  BLDGINF1 CHROCHR1 CHRORDY1 CHROYES1 CMDCNTR1 CNTLDED1 CONVYAP1 CONVLST1 XPLOPLC1 CREDIT1 NAVYLST1 SATLNCH1 PULSE1 none SOVFAPP1 SOVREIN1 TRAIN1
  AREADY1 ALAUNCH1 AARRIVN1 AARRIVS1 AARIVE1 AARRIVW1 1OBJMET1 2OBJMET1 3OBJMET1 IRONCHG1 IRONRDY1 KOSYRES1 OBJNMET1 FLAREN1 FLARES1 FLAREE1
  FLAREW1 SPYPLN1 TANYAF1 ARMORUP1 FIREPO1 UNITSPD1 MTIMEIN1 UNITFUL1 UNITREP1 40MINR 30MINR 20MINR 10MINR 5MINR 4MINR 3MINR 2MINR 1MINR TIMERNO1
  UNITSLD1 TIMERGO1 TARGRES1 TARGFRE1 TANYAR1 STRUSLD1 SOVFORC1 SOVEMP1 SOVEFAL1 OPTERM1 OBJRCH1 OBJNRCH1 OBJMET1 MERCR1 MERCF1 KOSYFRE1 FLARE1
  COMNDOR1 COMNDOF1 BLDGPRG1 ATPREP1 ASELECT1 APREP1 ATLNCH1 AFALLEN1 AAVAIL1 AARRIVE1 SAVE1 LOAD1
`.trim().split(/\s+/)

export function Speech_Name(speech: number): string {
  return speech === VOX_NONE ? 'none' : Speech[speech]!
}

/** The computer's voice. One message speaks, one waits, and any further one is dropped. */
export class SpeechClass {
  SpeakQueue = VOX_NONE
  private CurrentVoice = VOX_NONE
  private SpeechBuffer: Sample | null = null
  private readonly Sound: SoundClass
  private readonly Game: SoundGame

  constructor(sound: SoundClass, game: SoundGame) {
    this.Sound = sound
    this.Game = game
  }

  Speak(voice: number): void {
    // Triggers hold numbers with rubbish above them. A VoxType has 8 bits.
    voice = (voice << 24) >> 24
    if (this.Game.Volume === 0 || voice === VOX_NONE || voice === this.CurrentVoice || this.SpeakQueue !== VOX_NONE) return
    this.SpeakQueue = voice
    this.Speak_AI()
  }

  /** Lets the message that waits speak as soon as the one before has ended. Comes with every tick. */
  Speak_AI(): void {
    if (this.Sound.Is_Sample_Playing(this.SpeechBuffer)) return
    this.CurrentVoice = VOX_NONE
    if (this.SpeakQueue === VOX_NONE) return

    this.SpeechBuffer = this.Game.Retrieve(`${Speech[this.SpeakQueue]!}.AUD`)
    if (this.SpeechBuffer !== null) {
      this.Sound.Play_Sample(this.SpeechBuffer, 254, Int_Times_Fixed(256, this.Game.Volume))
      this.CurrentVoice = this.SpeakQueue
    }
    this.SpeakQueue = VOX_NONE
  }

  /** Drops the message that waits. The original also means to cut off the one that speaks, but hands over the list of its buffers in place of a buffer. */
  Stop_Speaking(): void {
    this.SpeakQueue = VOX_NONE
  }

  /** Whether a message waits. For the same reason as above, the one that speaks does not count. */
  Is_Speaking(): boolean {
    this.Speak_AI()
    return this.SpeakQueue !== VOX_NONE
  }
}
