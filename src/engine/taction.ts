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

// Translated to TypeScript and changed: TACTION.CPP and its header.

import {
  AnimClass, HouseClass, ObjectClass, TeamTypeClass, TriggerClass, TriggerTokens,
  Aircraft, Buildings, BuildingTypes, G, HouseTypes, Infantry, Map, Rule, Scen, Session, TeamTypes, Theme, Triggers, TriggerTypes, TutorialText, Units,
  As_TeamType, As_TriggerType, Cell_Coord, Detach_This_From_All, Do_Reinforcements, Find_Or_Make, Int_Times_Fixed, Is_Target_TeamType, Is_Target_TriggerType,
  Sound_Effect_Voctype_Fixed_Int_Short_Housestype, Speak, type CCPtr,
  ANIM_LZ_SMOKE, HOUSE_NONE, MAP_CELL_TOTAL, MISSION_MISSILE, MZONE_CRUSHER, PCOLOR_GREEN, RTTI_SPECIAL, STATE_ENDGAME, STRUCT_MSLO, TEVENT_ANY,
  NEED_BOOL, NEED_HOUSE, NEED_MOVIE, NEED_NONE, NEED_NUMBER, NEED_QUARRY, NEED_SOUND, NEED_SPECIAL, NEED_SPEECH, NEED_TEAM, NEED_THEME, NEED_TRIGGER, NEED_WAYPOINT,
  TACTION_1_SPECIAL, TACTION_ADD_TIMER, TACTION_ALL_HUNT, TACTION_AUTOCREATE, TACTION_BASE_BUILDING, TACTION_BEGIN_PRODUCTION, TACTION_CLEAR_GLOBAL,
  TACTION_CREATE_TEAM, TACTION_CREEP_SHADOW, TACTION_DESTROY_OBJECT, TACTION_DESTROY_TEAM, TACTION_DESTROY_TRIGGER, TACTION_DZ, TACTION_FIRE_SALE,
  TACTION_FORCE_TRIGGER, TACTION_FULL_SPECIAL, TACTION_LAUNCH_NUKES, TACTION_LOSE, TACTION_NONE, TACTION_PLAY_MOVIE, TACTION_PLAY_MUSIC, TACTION_PLAY_SOUND,
  TACTION_PLAY_SPEECH, TACTION_PREFERRED_TARGET, TACTION_REINFORCEMENTS, TACTION_REVEAL_ALL, TACTION_REVEAL_SOME, TACTION_REVEAL_ZONE,
  TACTION_SET_GLOBAL, TACTION_SET_TIMER, TACTION_START_TIMER, TACTION_STOP_TIMER, TACTION_SUB_TIMER, TACTION_TEXT_TRIGGER, TACTION_WIN,
  TICKS_PER_MINUTE, TPF_6PT_GRAD, TPF_FULLSHADOW, TPF_USE_GRAD_PAL, WARHEAD_AP,
} from './all.ts'

/*
**	These are the text names for the various actions. If the action name ends with "..." then
**	this means that additional data is probably required.
*/
const ActionText: readonly string[] = [
  '-No Action-',
  'Winner is...',
  'Loser is...',
  'Production Begins',
  'Create Team...',
  'Destroy All Teams',
  'All to Hunt...',
  'Reinforcement (team)...',
  'Drop Zone Flare (waypoint)...',
  'Fire Sale...',
  'Play Movie...',
  'Text Trigger (ID num)...',
  'Destroy Trigger...',
  'Autocreate Begins...',
  '~don\'t use~',
  'Allow Win',
  'Reveal all map',
  'Reveal around waypoint...',
  'Reveal zone of waypoint...',
  'Play sound effect...',
  'Play music theme...',
  'Play speech...',
  'Force Trigger...',
  'Timer Start',
  'Timer Stop',
  'Timer Extend (1/10th min)...',
  'Timer Shorten (1/10th min)...',
  'Timer Set (1/10th min)...',
  'Global Set...',
  'Global Clear...',
  'Auto Base Building...',
  'Grow shroud one \'step\'',
  'Destroy attached building',
  'Add 1-time special weapon...',
  'Add repeating special weapon...',
  'Preferred target...',
  'Launch Nukes',
]

/*
**	This elaborates the information necessary to carry out
**	a trigger's action.
*/
export class TActionClass {
  Action: number = TACTION_NONE // Action to perform.

  Team: CCPtr = -1 // Team type pointer for this action (if needed).

  Trigger: CCPtr = -1 // Trigger type pointer for this action (if needed).

  /** The C++ union of the same name, as its `Value`. A theme, speech, house, special weapon, quarry or movie is read with `Data_Enum`. */
  Data: number = -1

  /** The trigger's name between Read_INI and the end of TriggerTypeClass::Read_INI, in the formats before 2. The C++ keeps a pointer to it in `Trigger`. */
  TriggerName: string | null = null

  /**
   * The members of the union that are enums or flags. The original's compiler gave them one signed byte, and the missions have rubbish above it:
   * -252 is special weapon 4. Only a sound is wider, with 16 bits.
   */
  Data_Enum(): number {
    return (this.Data << 24) >> 24
  }

  /** Forgets a team type or a trigger type that is about to go. */
  Detach_Target(target: number): void {
    if (Is_Target_TeamType(target) && TeamTypes.Deref(this.Team) === As_TeamType(target)) {
      this.Team = -1
    }
    if (Is_Target_TriggerType(target) && TriggerTypes.Deref(this.Trigger) === As_TriggerType(target)) {
      this.Trigger = -1
    }
  }

  /** The text of this action for a trigger's entry in the INI file. The C++ writes it into a buffer. */
  Build_INI_Entry(): string {
    return `${this.Action},${TeamTypes.Logical_ID(TeamTypes.Deref(this.Team))},${TriggerTypes.Logical_ID(TriggerTypes.Deref(this.Trigger))},${this.Data}`
  }

  /** Takes its values from the entry. */
  Read_INI(tokens: TriggerTokens): void {
    switch (G.NewINIFormat) {
      default:
        this.Action = tokens.Int()
        this.Team = tokens.Int()
        this.Trigger = tokens.Int()
        this.Data = tokens.Int()
        break

      case 1:
      case 0:
        this.Action = tokens.Int()

        this.Team = TeamTypeClass.From_Name(tokens.Text() ?? '')?.ID ?? -1

        /*
        **	Since triggers refer to other triggers, only record a copy of the trigger text
        **	name. This will be fixed up later.
        */
        this.TriggerName = tokens.Text()

        this.Data = tokens.Int()
        break
    }
  }

  /**
   * C++ `operator ()`: performs the action. `house` owns the trigger, `object` is what it was attached to, if anything, `id` is the trigger's
   * place or -1, and `cell` is the cell that it is attached to, or 0. Returns false when it could not do what it had to.
   */
  Perform(house: number, object: ObjectClass | null, id: number, cell: number): boolean {
    /*
    **	Otherwise, take an appropriate action.
    */
    const hptr = HouseClass.As_Pointer(house)
    let trig: TriggerClass | null = null
    if (id !== -1) {
      trig = Triggers.Raw_Ptr(id)
    }
    let success = true

    /*
    **	Ensure that the specified object is not actually dead. A dead object could
    **	be passed to this routine in the case of a multiple event trigger that
    **	had the first event kill the object.
    */
    if (object !== null && !object.IsActive) {
      object = null
    }

    switch (this.Action) {
      /*
      **	Display a text message overlayed onto the tactical map.
      */
      case TACTION_TEXT_TRIGGER:
        Session.Messages.Add_Message(null, 0, TutorialText[this.Data] ?? null, PCOLOR_GREEN, TPF_6PT_GRAD | TPF_USE_GRAD_PAL | TPF_FULLSHADOW, Int_Times_Fixed(TICKS_PER_MINUTE, Rule.MessageDelay))
        break

      /*
      ** Launch nuclear missiles (duds) from all mslo's
      */
      case TACTION_LAUNCH_NUKES:
        for (let index = 0; index < Buildings.Count(); index++) {
          const bldg = Buildings.Ptr(index)
          if (BuildingTypes.Raw_Ptr(bldg.Class).Type === STRUCT_MSLO) {
            bldg.Assign_Mission(MISSION_MISSILE)
          }
        }
        break

      /*
      **	Set the preferred target for the house.
      */
      case TACTION_PREFERRED_TARGET:
        if (hptr !== null) {
          hptr.PreferredTarget = this.Data_Enum()
        }
        break

      /*
      **	Initiate (or disable) the computer AI. When active, the computer will
      **	build bases and units.
      */
      case TACTION_BASE_BUILDING:
        if (this.Data_Enum() !== 0) {
          hptr!.IsBaseBuilding = true
        } else {
          hptr!.IsBaseBuilding = false
        }
        break

      /*
      **	Cause the shadow to creep back one step.
      */
      case TACTION_CREEP_SHADOW:
        Map.Encroach_Shadow()
        break

      /*
      **	Set a scenario global.
      */
      case TACTION_SET_GLOBAL:
        Scen.Set_Global_To(this.Data, true)
        break

      /*
      **	Clear a scenario global.
      */
      case TACTION_CLEAR_GLOBAL:
        Scen.Set_Global_To(this.Data, false)
        break

      /*
      **	Reveal the map around the area specified.
      */
      case TACTION_REVEAL_SOME:
        if (!G.PlayerPtr!.IsVisionary) {
          Map.Sight_From(Scen.Waypoint[this.Data]!, Rule.GapShroudRadius, G.PlayerPtr, false)
        }
        break

      /*
      **	Reveal all cells of the zone that the specified waypoint is located
      **	in. This can be used to reveal whole islands or bodies of water
      */
      case TACTION_REVEAL_ZONE:
        if (!G.PlayerPtr!.IsVisionary) {
          const zone = Map.Array[Scen.Waypoint[this.Data]!]!.Zones[MZONE_CRUSHER]

          for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
            if (Map.Array[cell]!.Zones[MZONE_CRUSHER] === zone) {
              Map.Map_Cell(cell, G.PlayerPtr)
            }
          }
        }
        break

      /*
      **	Reveal the entire map.
      */
      case TACTION_REVEAL_ALL:
        if (!G.PlayerPtr!.IsVisionary) {
          G.PlayerPtr!.IsVisionary = true
          for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
            Map.Map_Cell(cell, G.PlayerPtr)
          }
        }
        break

      /*
      **	Star the mission timer.
      */
      case TACTION_START_TIMER:
        if (!Scen.MissionTimer.Is_Active()) {
          Scen.MissionTimer.Start()
          Map.Redraw_Tab()
        }
        break

      /*
      **	Stop the mission timer. This will really just
      **	suspend the timer.
      */
      case TACTION_STOP_TIMER:
        if (Scen.MissionTimer.Is_Active()) {
          Scen.MissionTimer.Stop()
          Map.Redraw_Tab()
        }
        break

      /*
      **	Add time to the mission timer.
      */
      case TACTION_ADD_TIMER:
        Scen.MissionTimer.Set(Scen.MissionTimer.Value() + Math.imul(this.Data, TICKS_PER_MINUTE / 10))
        Map.Redraw_Tab()
        break

      /*
      **	Remove time from the mission timer.
      */
      case TACTION_SUB_TIMER:
        if (Scen.MissionTimer.Value() <= Math.imul(this.Data, TICKS_PER_MINUTE / 10) >>> 0) {
          Scen.MissionTimer.Set(0)
        } else {
          Scen.MissionTimer.Set(Scen.MissionTimer.Value() - Math.imul(this.Data, TICKS_PER_MINUTE / 10))
        }
        Map.Redraw_Tab()
        break

      /*
      **	Set the mission timer to the value specified.
      */
      case TACTION_SET_TIMER:
        Scen.MissionTimer.Set(Math.imul(this.Data, TICKS_PER_MINUTE / 10))
        Scen.MissionTimer.Start()
        Map.Redraw_Tab()
        break

      /*
      **	Play a movie immediately. The game is temporarily
      **	suspended while the movie plays. Films are left out here.
      */
      case TACTION_PLAY_MOVIE:
        Map.Flag_To_Redraw(true)
        break

      /*
      **	Play a sound effect.
      */
      case TACTION_PLAY_SOUND:
        Sound_Effect_Voctype_Fixed_Int_Short_Housestype((this.Data << 16) >> 16)
        break

      /*
      **	Play a musical theme.
      */
      case TACTION_PLAY_MUSIC:
        Theme.Queue_Song(this.Data_Enum())
        break

      /*
      **	Play the speech data specified.
      */
      case TACTION_PLAY_SPEECH:
        Speak(this.Data_Enum())
        break

      /*
      **	Give the special weapon to the house.
      */
      case TACTION_1_SPECIAL:
      case TACTION_FULL_SPECIAL:
        hptr!.SuperWeapon[this.Data_Enum()]!.Enable(this.Action === TACTION_1_SPECIAL, false)

        if (G.PlayerPtr === hptr) {
          Map.Add(RTTI_SPECIAL, this.Data_Enum())
          Map.Column[1]!.Flag_To_Redraw()
        }
        break

      /*
      **	Destroying a trigger means that all triggers of that type will be destroyed.
      */
      case TACTION_DESTROY_TRIGGER:
        if (this.Trigger !== -1) {
          for (let index = 0; index < Triggers.Count(); index++) {
            if (Triggers.Ptr(index).Class === this.Trigger) {
              Detach_This_From_All(Triggers.Ptr(index).As_Target())
              Triggers.Ptr(index).Delete()
              index--
            }
          }
        }
        break

      /*
      **	A forced trigger will force an existing trigger of that type or
      **	will create a trigger of that type and then force it to be sprung.
      */
      case TACTION_FORCE_TRIGGER:
        if (this.Trigger !== -1) {
          Find_Or_Make(TriggerTypes.Deref(this.Trigger))!.Spring(TEVENT_ANY, null, 0, true)
        }
        break

      /*
      **	Place a smoke marker at the waypoint specified.
      */
      case TACTION_DZ:
        AnimClass.New(ANIM_LZ_SMOKE, Cell_Coord(Scen.Waypoint[this.Data]!))
        break

      /*
      **	Flag the house specified as the winner. Really the house value
      **	is only used to determine if it is the player or the computer.
      */
      case TACTION_WIN:
        if (this.Data_Enum() === HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) {
          G.PlayerPtr!.Flag_To_Win()
        } else {
          G.PlayerPtr!.Flag_To_Lose()
        }
        break

      /*
      **	Flag the house specified as the loser. The house parameter is only
      **	used to determine if it refers to the player or the computer.
      */
      case TACTION_LOSE:
        if (this.Data_Enum() !== HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) {
          G.PlayerPtr!.Flag_To_Win()
        } else {
          G.PlayerPtr!.Flag_To_Lose()
        }
        break

      /*
      **	This will enable production to begin for the house specified.
      */
      case TACTION_BEGIN_PRODUCTION:
        if (this.Data_Enum() !== HOUSE_NONE) {
          const specified_house = HouseClass.As_Pointer(this.Data_Enum())
          specified_house!.Begin_Production_Void()
        }
        break

      /*
      **	Cause all buildings to be sold and all units to go into
      **	hunt mode.
      */
      case TACTION_FIRE_SALE:
        if (this.Data_Enum() !== HOUSE_NONE) {
          const specified_house = HouseClass.As_Pointer(this.Data_Enum())
          specified_house!.State = STATE_ENDGAME
        }
        break

      /*
      **	Begin the team autocreate logic for the house specified.
      */
      case TACTION_AUTOCREATE:
        if (this.Data_Enum() !== HOUSE_NONE) {
          const specified_house = HouseClass.As_Pointer(this.Data_Enum())
          specified_house!.IsAlerted = true
        }
        break

      /*
      **	Manually create the team specified. Two missions name no team here. The C++ then
      **	reads through a null pointer; this does nothing.
      */
      case TACTION_CREATE_TEAM:
        G.ScenarioInit++
        TeamTypes.Deref(this.Team)?.Create_One_Of()
        G.ScenarioInit--
        break

      /*
      **	Destroy all teams of the type specified.
      */
      case TACTION_DESTROY_TEAM:
        TeamTypes.Deref(this.Team)?.Destroy_All_Of()
        break

      /*
      **	Create a reinforcement of the team specified.
      */
      case TACTION_REINFORCEMENTS:
        success = Do_Reinforcements(TeamTypes.Deref(this.Team))
        break

      /*
      **	Force all units of the house specified to go into
      **	hunt mode.
      */
      case TACTION_ALL_HUNT:
        HouseClass.As_Pointer(this.Data_Enum())!.Do_All_To_Hunt()
        break

      /*
      **	This will destroy all objects that this trigger is
      **	attached to.
      */
      case TACTION_DESTROY_OBJECT:
        if (object !== null) {
          const damage = { Value: object.Strength }
          object.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
        } else {
          success = false
        }

        /*
        **	If the trigger is attached to a bridge, then the bridge
        **	gets destroyed regardless of whether the trigger was a
        **	forced or natural spring event.
        */
        if (cell !== 0) {
          Map.Destroy_Bridge_At(cell)
        }

        /*
        **	Loop through and destroy all objects that have this trigger
        **	attached to them. One that is gone at once moves the next into its place, which is passed over.
        */
        if (trig !== null) {
          for (let u_index = 0; u_index < Units.Count(); u_index++) {
            const unit = Units.Ptr(u_index)

            if (Triggers.Deref(unit.Trigger) === trig) {
              unit.Trigger = -1
              const damage = { Value: unit.Strength }
              unit.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
            }
          }

          for (let i_index = 0; i_index < Infantry.Count(); i_index++) {
            const infantry = Infantry.Ptr(i_index)

            if (Triggers.Deref(infantry.Trigger) === trig) {
              infantry.Trigger = -1
              const damage = { Value: infantry.Strength }
              infantry.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
            }
          }

          for (let a_index = 0; a_index < Aircraft.Count(); a_index++) {
            const aircraft = Aircraft.Ptr(a_index)

            if (Triggers.Deref(aircraft.Trigger) === trig) {
              aircraft.Trigger = -1
              const damage = { Value: aircraft.Strength }
              aircraft.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
            }
          }

          for (let b_index = 0; b_index < Buildings.Count(); b_index++) {
            const building = Buildings.Ptr(b_index)

            if (Triggers.Deref(building.Trigger) === trig) {
              building.Trigger = -1
              const damage = { Value: building.Strength }
              building.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
            }
          }
        }
        break

      /*
      **	Do no action at all.
      */
      case TACTION_NONE:
      default:
        break
    }
    return success
  }
}

export function Action_From_Name(name: string | null): number {
  if (name === null) {
    return TACTION_NONE
  }

  for (let i = TACTION_NONE; i < ActionText.length; i++) {
    if (name.toLowerCase() === ActionText[i]!.toLowerCase()) {
      return i
    }
  }

  return TACTION_NONE
}

export function Name_From_Action(action: number): string {
  return ActionText[action]!
}

/** What kind of data an action needs. */
export function Action_Needs(action: number): number {
  switch (action) {
    case TACTION_1_SPECIAL:
    case TACTION_FULL_SPECIAL:
      return NEED_SPECIAL

    case TACTION_FIRE_SALE:
    case TACTION_WIN:
    case TACTION_LOSE:
    case TACTION_ALL_HUNT:
    case TACTION_BEGIN_PRODUCTION:
    case TACTION_AUTOCREATE:
      return NEED_HOUSE

    case TACTION_BASE_BUILDING:
      return NEED_BOOL

    case TACTION_CREATE_TEAM:
    case TACTION_DESTROY_TEAM:
    case TACTION_REINFORCEMENTS:
      return NEED_TEAM

    case TACTION_FORCE_TRIGGER:
    case TACTION_DESTROY_TRIGGER:
      return NEED_TRIGGER

    case TACTION_DZ:
      return NEED_WAYPOINT

    case TACTION_REVEAL_SOME:
    case TACTION_REVEAL_ZONE:
      return NEED_WAYPOINT

    case TACTION_PLAY_MUSIC:
      return NEED_THEME

    case TACTION_PLAY_MOVIE:
      return NEED_MOVIE

    case TACTION_PLAY_SOUND:
      return NEED_SOUND

    case TACTION_PLAY_SPEECH:
      return NEED_SPEECH

    case TACTION_TEXT_TRIGGER:
    case TACTION_ADD_TIMER:
    case TACTION_SUB_TIMER:
    case TACTION_SET_TIMER:
    case TACTION_SET_GLOBAL:
    case TACTION_CLEAR_GLOBAL:
      return NEED_NUMBER

    case TACTION_PREFERRED_TARGET:
      return NEED_QUARRY

    default:
      break
  }
  return NEED_NONE
}
