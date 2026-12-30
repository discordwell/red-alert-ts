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

// Translated to TypeScript and changed: AUDIO.CPP.
// The engine plays nothing. It puts what is to be heard into SoundQueue, and src/browser plays it by the rules of the original:
// sound-effect.ts has the second half of Sound_Effect, speech.ts that of the speech.

import { G, HOUSE_NONE, Options, VOC_NONE, VOX_NONE, fixed, type COORDINATE } from './all.ts'

/** SampleType of a game without sound: nothing is queued. */
export const SAMPLE_NONE = 0

export type SoundRequest =
  | { What: 'Sound_Effect'; voc: number; volume: fixed; variation: number; pan_value: number; house: number }
  | { What: 'Sound_Effect_Coordinate'; voc: number; coord: COORDINATE; variation: number; house: number }
  | { What: 'Speak'; voice: number }
  | { What: 'Stop_Speaking' }
  | { What: 'Play_Movie'; name: number }

/**
 * What the game wants to be heard, in the order in which it asked. Whoever plays it takes the requests out after each tick. The order counts,
 * since a new sound can take the voice of one before it. A game that nobody listens to sets `G.SampleType` to SAMPLE_NONE, or the list only grows.
 *
 * A film stands here too. The original shows it at once, in the middle of a tick. Here it comes when the tick is over, and what stands behind it is heard after it.
 */
export const SoundQueue: SoundRequest[] = []

/** No variation or alterations allowed. */
export const IN_NOVAR = 0
/** Infantry variance response modification: a version for each side, and more than one voice for each. */
export const IN_VAR = 1

/** By VocType: the file, the priority against other sounds, and IN_VAR or IN_NOVAR. */
export const SoundEffectName: readonly (readonly [Name: string, Priority: number, Where: number])[] = [
  ['GIRLOKAY', 20, IN_NOVAR], // VOC_GIRL_OKAY
  ['GIRLYEAH', 20, IN_NOVAR], // VOC_GIRL_YEAH
  ['GUYOKAY1', 20, IN_NOVAR], // VOC_GUY_OKAY
  ['GUYYEAH1', 20, IN_NOVAR], // VOC_GUY_YEAH
  ['MINELAY1', 5, IN_VAR], // VOC_MINELAY1
  ['ACKNO', 20, IN_VAR], // VOC_ACKNOWL
  ['AFFIRM1', 20, IN_VAR], // VOC_AFFIRM
  ['AWAIT1', 20, IN_VAR], // VOC_AWAIT
  ['EAFFIRM1', 20, IN_NOVAR], // VOC_ENG_AFFIRM
  ['EENGIN1', 20, IN_NOVAR], // VOC_ENG_ENG
  ['NOPROB', 20, IN_VAR], // VOC_NO_PROB
  ['READY', 20, IN_VAR], // VOC_READY
  ['REPORT1', 20, IN_VAR], // VOC_REPORT
  ['RITAWAY', 20, IN_VAR], // VOC_RIGHT_AWAY
  ['ROGER', 20, IN_VAR], // VOC_ROGER
  ['UGOTIT', 20, IN_VAR], // VOC_UGOTIT
  ['VEHIC1', 20, IN_VAR], // VOC_VEHIC
  ['YESSIR1', 20, IN_VAR], // VOC_YESSIR
  ['DEDMAN1', 10, IN_NOVAR], // VOC_SCREAM1
  ['DEDMAN2', 10, IN_NOVAR], // VOC_SCREAM3
  ['DEDMAN3', 10, IN_NOVAR], // VOC_SCREAM4
  ['DEDMAN4', 10, IN_NOVAR], // VOC_SCREAM5
  ['DEDMAN5', 10, IN_NOVAR], // VOC_SCREAM6
  ['DEDMAN6', 10, IN_NOVAR], // VOC_SCREAM7
  ['DEDMAN7', 10, IN_NOVAR], // VOC_SCREAM10
  ['DEDMAN8', 10, IN_NOVAR], // VOC_SCREAM11
  ['DEDMAN10', 10, IN_NOVAR], // VOC_YELL1
  ['CHRONO2', 5, IN_NOVAR], // VOC_CHRONO
  ['CANNON1', 1, IN_NOVAR], // VOC_CANNON1
  ['CANNON2', 1, IN_NOVAR], // VOC_CANNON2
  ['IRONCUR9', 10, IN_NOVAR], // VOC_IRON1
  ['EMOVOUT1', 20, IN_NOVAR], // VOC_ENG_MOVEOUT
  ['SONPULSE', 10, IN_NOVAR], // VOC_SONAR
  ['SANDBAG2', 5, IN_NOVAR], // VOC_SANDBAG
  ['MINEBLO1', 5, IN_NOVAR], // VOC_MINEBLOW
  ['CHUTE1', 1, IN_NOVAR], // VOC_CHUTE1
  ['DOGY1', 5, IN_NOVAR], // VOC_DOG_BARK
  ['DOGW5', 10, IN_NOVAR], // VOC_DOG_WHINE
  ['DOGG5P', 10, IN_NOVAR], // VOC_DOG_GROWL2
  ['FIREBL3', 1, IN_NOVAR], // VOC_FIRE_LAUNCH
  ['FIRETRT1', 1, IN_NOVAR], // VOC_FIRE_EXPLODE
  ['GRENADE1', 1, IN_NOVAR], // VOC_GRENADE_TOSS
  ['GUN11', 1, IN_NOVAR], // VOC_GUN_5
  ['GUN13', 1, IN_NOVAR], // VOC_GUN_7
  ['EYESSIR1', 20, IN_NOVAR], // VOC_ENG_YES
  ['GUN27', 1, IN_NOVAR], // VOC_GUN_RIFLE
  ['HEAL2', 1, IN_NOVAR], // VOC_HEAL
  ['HYDROD1', 1, IN_NOVAR], // VOC_DOOR
  ['INVUL2', 1, IN_NOVAR], // VOC_INVULNERABLE
  ['KABOOM1', 1, IN_NOVAR], // VOC_KABOOM1
  ['KABOOM12', 1, IN_NOVAR], // VOC_KABOOM12
  ['KABOOM15', 1, IN_NOVAR], // VOC_KABOOM15
  ['SPLASH9', 5, IN_NOVAR], // VOC_SPLASH
  ['KABOOM22', 1, IN_NOVAR], // VOC_KABOOM22
  ['AACANON3', 1, IN_NOVAR], // VOC_AACANON3
  ['TANDETH1', 10, IN_NOVAR], // VOC_TANYA_DIE
  ['MGUNINF1', 1, IN_NOVAR], // VOC_GUN_5F
  ['MISSILE1', 1, IN_NOVAR], // VOC_MISSILE_1
  ['MISSILE6', 1, IN_NOVAR], // VOC_MISSILE_2
  ['MISSILE7', 1, IN_NOVAR], // VOC_MISSILE_3
  ['x', 1, IN_NOVAR], // VOC_x6
  ['PILLBOX1', 1, IN_NOVAR], // VOC_GUN_5R
  ['RABEEP1', 1, IN_NOVAR], // VOC_BEEP
  ['RAMENU1', 1, IN_NOVAR], // VOC_CLICK
  ['SILENCER', 1, IN_NOVAR], // VOC_SILENCER
  ['TANK5', 1, IN_NOVAR], // VOC_CANNON6
  ['TANK6', 1, IN_NOVAR], // VOC_CANNON7
  ['TORPEDO1', 1, IN_NOVAR], // VOC_TORPEDO
  ['TURRET1', 1, IN_NOVAR], // VOC_CANNON8
  ['TSLACHG2', 10, IN_NOVAR], // VOC_TESLA_POWER_UP
  ['TESLA1', 10, IN_NOVAR], // VOC_TESLA_ZAP
  ['SQUISHY2', 10, IN_NOVAR], // VOC_SQUISH
  ['SCOLDY1', 10, IN_NOVAR], // VOC_SCOLD
  ['RADARON2', 20, IN_NOVAR], // VOC_RADAR_ON
  ['RADARDN1', 10, IN_NOVAR], // VOC_RADAR_OFF
  ['PLACBLDG', 10, IN_NOVAR], // VOC_PLACE_BUILDING_DOWN
  ['KABOOM30', 1, IN_NOVAR], // VOC_KABOOM30
  ['KABOOM25', 10, IN_NOVAR], // VOC_KABOOM25
  ['x', 10, IN_NOVAR], // VOC_x7
  ['DOGW7', 10, IN_NOVAR], // VOC_DOG_HURT
  ['DOGW3PX', 10, IN_NOVAR], // VOC_DOG_YES
  ['CRMBLE2', 10, IN_NOVAR], // VOC_CRUMBLE
  ['CASHUP1', 10, IN_NOVAR], // VOC_MONEY_UP
  ['CASHDN1', 10, IN_NOVAR], // VOC_MONEY_DOWN
  ['BUILD5', 10, IN_NOVAR], // VOC_CONSTRUCTION
  ['BLEEP9', 10, IN_NOVAR], // VOC_GAME_CLOSED
  ['BLEEP6', 10, IN_NOVAR], // VOC_INCOMING_MESSAGE
  ['BLEEP5', 10, IN_NOVAR], // VOC_SYS_ERROR
  ['BLEEP17', 10, IN_NOVAR], // VOC_OPTIONS_CHANGED
  ['BLEEP13', 10, IN_NOVAR], // VOC_GAME_FORMING
  ['BLEEP12', 10, IN_NOVAR], // VOC_PLAYER_LEFT
  ['BLEEP11', 10, IN_NOVAR], // VOC_PLAYER_JOINED
  ['H2OBOMB2', 10, IN_NOVAR], // VOC_DEPTH_CHARGE
  ['CASHTURN', 10, IN_NOVAR], // VOC_CASHTURN
  ['TUFFGUY1', 20, IN_NOVAR], // VOC_TANYA_CHEW
  ['ROKROLL1', 20, IN_NOVAR], // VOC_TANYA_ROCK
  ['LAUGH1', 20, IN_NOVAR], // VOC_TANYA_LAUGH
  ['CMON1', 20, IN_NOVAR], // VOC_TANYA_SHAKE
  ['BOMBIT1', 20, IN_NOVAR], // VOC_TANYA_CHING
  ['GOTIT1', 20, IN_NOVAR], // VOC_TANYA_GOT
  ['KEEPEM1', 20, IN_NOVAR], // VOC_TANYA_KISS
  ['ONIT1', 20, IN_NOVAR], // VOC_TANYA_THERE
  ['LEFTY1', 20, IN_NOVAR], // VOC_TANYA_GIVE
  ['YEAH1', 20, IN_NOVAR], // VOC_TANYA_YEA
  ['YES1', 20, IN_NOVAR], // VOC_TANYA_YES
  ['YO1', 20, IN_NOVAR], // VOC_TANYA_WHATS
  ['WALLKIL2', 5, IN_NOVAR], // VOC_WALLKILL2
  ['x', 10, IN_NOVAR], // VOC_x8
  ['GUN5', 5, IN_NOVAR], // VOC_TRIPLE_SHOT
  ['SUBSHOW1', 5, IN_NOVAR], // VOC_SUBSHOW
  ['EINAH1', 20, IN_NOVAR], // VOC_E_AH
  ['EINOK1', 20, IN_NOVAR], // VOC_E_OK
  ['EINYES1', 20, IN_NOVAR], // VOC_E_YES
  ['MINE1', 10, IN_NOVAR], // VOC_TRIP_MINE
  ['SCOMND1', 20, IN_NOVAR], // VOC_SPY_COMMANDER
  ['SYESSIR1', 20, IN_NOVAR], // VOC_SPY_YESSIR
  ['SINDEED1', 20, IN_NOVAR], // VOC_SPY_INDEED
  ['SONWAY1', 20, IN_NOVAR], // VOC_SPY_ONWAY
  ['SKING1', 20, IN_NOVAR], // VOC_SPY_KING
  ['MRESPON1', 20, IN_NOVAR], // VOC_MED_REPORTING
  ['MYESSIR1', 20, IN_NOVAR], // VOC_MED_YESSIR
  ['MAFFIRM1', 20, IN_NOVAR], // VOC_MED_AFFIRM
  ['MMOVOUT1', 20, IN_NOVAR], // VOC_MED_MOVEOUT
  ['BEEPSLCT', 10, IN_NOVAR], // VOC_BEEP_SELECT
  ['SYEAH1', 20, IN_NOVAR], // VOC_THIEF_YEA
  ['ANTDIE', 20, IN_NOVAR], // VOC_ANTDIE
  ['ANTBITE', 20, IN_NOVAR], // VOC_ANTBITE
  ['SMOUT1', 20, IN_NOVAR], // VOC_THIEF_MOVEOUT
  ['SOKAY1', 20, IN_NOVAR], // VOC_THIEF_OKAY
  ['x', 20, IN_NOVAR], // VOC_x11
  ['SWHAT1', 20, IN_NOVAR], // VOC_THIEF_WHAT
  ['SAFFIRM1', 20, IN_NOVAR], // VOC_THIEF_AFFIRM
  ['STAVCMDR', 20, IN_NOVAR], // VOC_STAVCMDR
  ['STAVCRSE', 20, IN_NOVAR], // VOC_STAVCRSE
  ['STAVYES', 20, IN_NOVAR], // VOC_STAVYES
  ['STAVMOV', 20, IN_NOVAR], // VOC_STAVMOV
  ['BUZZY1', 20, IN_NOVAR], // VOC_BUZZY1
  ['RAMBO1', 20, IN_NOVAR], // VOC_RAMBO1
  ['RAMBO2', 20, IN_NOVAR], // VOC_RAMBO2
  ['RAMBO3', 20, IN_NOVAR], // VOC_RAMBO3
  ['MYES1', 20, IN_NOVAR], // VOC_MECHYES1
  ['MHOWDY1', 20, IN_NOVAR], // VOC_MECHHOWDY1
  ['MRISE1', 20, IN_NOVAR], // VOC_MECHRISE1
  ['MHUH1', 20, IN_NOVAR], // VOC_MECHHUH1
  ['MHEAR1', 20, IN_NOVAR], // VOC_MECHHEAR1
  ['MLAFF1', 20, IN_NOVAR], // VOC_MECHLAFF1
  ['MBOSS1', 20, IN_NOVAR], // VOC_MECHBOSS1
  ['MYEEHAW1', 20, IN_NOVAR], // VOC_MECHYEEHAW1
  ['MHOTDIG1', 20, IN_NOVAR], // VOC_MECHHOTDIG1
  ['MWRENCH1', 20, IN_NOVAR], // VOC_MECHWRENCH1
  ['JBURN1', 20, IN_NOVAR], // VOC_STBURN1
  ['JCHRGE1', 20, IN_NOVAR], // VOC_STCHRGE1
  ['JCRISP1', 20, IN_NOVAR], // VOC_STCRISP1
  ['JDANCE1', 20, IN_NOVAR], // VOC_STDANCE1
  ['JJUICE1', 20, IN_NOVAR], // VOC_STJUICE1
  ['JJUMP1', 20, IN_NOVAR], // VOC_STJUMP1
  ['JLIGHT1', 20, IN_NOVAR], // VOC_STLIGHT1
  ['JPOWER1', 20, IN_NOVAR], // VOC_STPOWER1
  ['JSHOCK1', 20, IN_NOVAR], // VOC_STSHOCK1
  ['JYES1', 20, IN_NOVAR], // VOC_STYES1
  ['CHROTNK1', 20, IN_NOVAR], // VOC_CHRONOTANK1
  ['FIXIT1', 20, IN_NOVAR], // VOC_MECH_FIXIT1
  ['MADCHRG2', 20, IN_NOVAR], // VOC_MAD_CHARGE
  ['MADEXPLO', 20, IN_NOVAR], // VOC_MAD_EXPLODE
  ['SHKTROP1', 20, IN_NOVAR], // VOC_SHOCK_TROOP1
]

export function Voc_From_Name(name: string): number {
  // Of the sounds that are called "x", the first. Not found is -1, which is VOC_NONE.
  return SoundEffectName.findIndex(([own]) => own.toUpperCase() === name.toUpperCase())
}

export function Voc_Name(voc: number): string {
  if (voc === VOC_NONE) return 'none'
  return SoundEffectName[voc]![0]
}

/** C++ `Sound_Effect(VocType, COORDINATE, int, HousesType)`: a sound at a place on the map. The player hears it fade with the distance. */
export function Sound_Effect_Coordinate(voc: number, coord: COORDINATE, variation = 1, house = HOUSE_NONE): void {
  if (Options.Volume === 0 || voc === VOC_NONE || G.SampleType === SAMPLE_NONE) return
  SoundQueue.push({ What: 'Sound_Effect_Coordinate', voc, coord, variation, house })
}

/** C++ `Sound_Effect(VocType, fixed, int, short, HousesType)`: a sound without a place. The C++ returns its voice, which nobody asks for. */
export function Sound_Effect(voc: number, volume = fixed(1), variation = 1, pan_value = 0, house = HOUSE_NONE): void {
  if (Options.Volume === 0 || voc === VOC_NONE || G.SampleType === SAMPLE_NONE) return
  SoundQueue.push({ What: 'Sound_Effect', voc, volume, variation, pan_value, house })
}

/** By VoxType: the file. */
export const Speech: readonly string[] = [
  'MISNWON1', // VOX_ACCOMPLISHED
  'MISNLST1', // VOX_FAIL
  'PROGRES1', // VOX_NO_FACTORY
  'CONSCMP1', // VOX_CONSTRUCTION
  'UNITRDY1', // VOX_UNIT_READY
  'NEWOPT1', // VOX_NEW_CONSTRUCT
  'NODEPLY1', // VOX_DEPLOY
  'STRCKIL1', // VOX_STRUCTURE_DESTROYED
  'NOPOWR1', // VOX_INSUFFICIENT_POWER
  'NOFUNDS1', // VOX_NO_CASH
  'BCT1', // VOX_CONTROL_EXIT
  'REINFOR1', // VOX_REINFORCEMENTS
  'CANCLD1', // VOX_CANCELED
  'ABLDGIN1', // VOX_BUILDING
  'LOPOWER1', // VOX_LOW_POWER
  'NOFUNDS1', // VOX_NEED_MO_MONEY
  'BASEATK1', // VOX_BASE_UNDER_ATTACK
  'NOBUILD1', // VOX_UNABLE_TO_BUILD
  'PRIBLDG1', // VOX_PRIMARY_SELECTED
  'TANK01', // VOX_MADTANK_DEPLOYED
  'none', // VOX_none4
  'UNITLST1', // VOX_UNIT_LOST
  'SLCTTGT1', // VOX_SELECT_TARGET
  'ENMYAPP1', // VOX_PREPARE
  'SILOND1', // VOX_NEED_MO_CAPACITY
  'ONHOLD1', // VOX_SUSPENDED
  'REPAIR1', // VOX_REPAIRING
  'none', // VOX_none5
  'none', // VOX_none6
  'AUNITL1', // VOX_AIRCRAFT_LOST
  'none', // VOX_none7
  'AAPPRO1', // VOX_ALLIED_FORCES_APPROACHING
  'AARRIVE1', // VOX_ALLIED_APPROACHING
  'none', // VOX_none8
  'none', // VOX_none9
  'BLDGINF1', // VOX_BUILDING_INFILTRATED
  'CHROCHR1', // VOX_CHRONO_CHARGING
  'CHRORDY1', // VOX_CHRONO_READY
  'CHROYES1', // VOX_CHRONO_TEST
  'CMDCNTR1', // VOX_HQ_UNDER_ATTACK
  'CNTLDED1', // VOX_CENTER_DEACTIVATED
  'CONVYAP1', // VOX_CONVOY_APPROACHING
  'CONVLST1', // VOX_CONVOY_UNIT_LOST
  'XPLOPLC1', // VOX_EXPLOSIVE_PLACED
  'CREDIT1', // VOX_MONEY_STOLEN
  'NAVYLST1', // VOX_SHIP_LOST
  'SATLNCH1', // VOX_SATALITE_LAUNCHED
  'PULSE1', // VOX_SONAR_AVAILABLE
  'none', // VOX_none10
  'SOVFAPP1', // VOX_SOVIET_FORCES_APPROACHING
  'SOVREIN1', // VOX_SOVIET_REINFORCEMENTS
  'TRAIN1', // VOX_TRAINING
  'AREADY1', // VOX_ABOMB_READY
  'ALAUNCH1', // VOX_ABOMB_LAUNCH
  'AARRIVN1', // VOX_ALLIES_N
  'AARRIVS1', // VOX_ALLIES_S
  'AARIVE1', // VOX_ALLIES_E
  'AARRIVW1', // VOX_ALLIES_W
  '1OBJMET1', // VOX_OBJECTIVE1
  '2OBJMET1', // VOX_OBJECTIVE2
  '3OBJMET1', // VOX_OBJECTIVE3
  'IRONCHG1', // VOX_IRON_CHARGING
  'IRONRDY1', // VOX_IRON_READY
  'KOSYRES1', // VOX_RESCUED
  'OBJNMET1', // VOX_OBJECTIVE_NOT
  'FLAREN1', // VOX_SIGNAL_N
  'FLARES1', // VOX_SIGNAL_S
  'FLAREE1', // VOX_SIGNAL_E
  'FLAREW1', // VOX_SIGNAL_W
  'SPYPLN1', // VOX_SPY_PLANE
  'TANYAF1', // VOX_FREED
  'ARMORUP1', // VOX_UPGRADE_ARMOR
  'FIREPO1', // VOX_UPGRADE_FIREPOWER
  'UNITSPD1', // VOX_UPGRADE_SPEED
  'MTIMEIN1', // VOX_MISSION_TIMER
  'UNITFUL1', // VOX_UNIT_FULL
  'UNITREP1', // VOX_UNIT_REPAIRED
  '40MINR', // VOX_TIME_40
  '30MINR', // VOX_TIME_30
  '20MINR', // VOX_TIME_20
  '10MINR', // VOX_TIME_10
  '5MINR', // VOX_TIME_5
  '4MINR', // VOX_TIME_4
  '3MINR', // VOX_TIME_3
  '2MINR', // VOX_TIME_2
  '1MINR', // VOX_TIME_1
  'TIMERNO1', // VOX_TIME_STOP
  'UNITSLD1', // VOX_UNIT_SOLD
  'TIMERGO1', // VOX_TIMER_STARTED
  'TARGRES1', // VOX_TARGET_RESCUED
  'TARGFRE1', // VOX_TARGET_FREED
  'TANYAR1', // VOX_TANYA_RESCUED
  'STRUSLD1', // VOX_STRUCTURE_SOLD
  'SOVFORC1', // VOX_SOVIET_FORCES_FALLEN
  'SOVEMP1', // VOX_SOVIET_SELECTED
  'SOVEFAL1', // VOX_SOVIET_EMPIRE_FALLEN
  'OPTERM1', // VOX_OPERATION_TERMINATED
  'OBJRCH1', // VOX_OBJECTIVE_REACHED
  'OBJNRCH1', // VOX_OBJECTIVE_NOT_REACHED
  'OBJMET1', // VOX_OBJECTIVE_MET
  'MERCR1', // VOX_MERCENARY_RESCUED
  'MERCF1', // VOX_MERCENARY_FREED
  'KOSYFRE1', // VOX_KOSOYGEN_FREED
  'FLARE1', // VOX_FLARE_DETECTED
  'COMNDOR1', // VOX_COMMANDO_RESCUED
  'COMNDOF1', // VOX_COMMANDO_FREED
  'BLDGPRG1', // VOX_BUILDING_IN_PROGRESS
  'ATPREP1', // VOX_ATOM_PREPPING
  'ASELECT1', // VOX_ALLIED_SELECTED
  'APREP1', // VOX_ABOMB_PREPPING
  'ATLNCH1', // VOX_ATOM_LAUNCHED
  'AFALLEN1', // VOX_ALLIED_FORCES_FALLEN
  'AAVAIL1', // VOX_ABOMB_AVAILABLE
  'AARRIVE1', // VOX_ALLIED_REINFORCEMENTS
  'SAVE1', // VOX_SAVE1
  'LOAD1', // VOX_LOAD1
]

export function Speech_Name(speech: number): string {
  if (speech === VOX_NONE) return 'none'
  return Speech[speech]!
}

/** Whether the message is heard, waits or is dropped depends on the one that speaks. So SpeechClass of the browser decides it. */
export function Speak(voice: number): void {
  if (Options.Volume !== 0 && G.SampleType !== SAMPLE_NONE && voice !== VOX_NONE) SoundQueue.push({ What: 'Speak', voice })
}

/** Nothing waits here for its turn. The browser lets the next message speak, with each tick. */
export function Speak_AI(): void {}

export function Stop_Speaking(): void {
  if (G.SampleType !== SAMPLE_NONE) SoundQueue.push({ What: 'Stop_Speaking' })
}

/** The engine never waits for a voice: loops such as the one in EventClass::Execute would not end. Whoever shows the end of a mission waits. */
export function Is_Speaking(): boolean {
  return false
}
