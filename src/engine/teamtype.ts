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

// Translated to TypeScript and changed: TEAMTYPE.CPP and its header.

import {
  AIRCRAFT_NONE, HOUSE_NONE, INFANTRY_NONE, NEED_FORMATION, NEED_HEX_NUMBER, NEED_MISSION, NEED_NONE, NEED_NUMBER, NEED_QUARRY, NEED_WAYPOINT, RTTI_TEAMTYPE,
  TMISSION_ATTACK, TMISSION_ATT_WAYPT, TMISSION_COUNT, TMISSION_DO, TMISSION_FIRST, TMISSION_FORMATION, TMISSION_GUARD, TMISSION_LOOP, TMISSION_MOVE,
  TMISSION_MOVECELL, TMISSION_NONE, TMISSION_PATROL, TMISSION_SET_GLOBAL, TMISSION_SPY, TXT_NONE, UNIT_NONE, VESSEL_NONE,
  AbstractTypeClass, AircraftTypeClass, CCINIClass, G, HouseClass, HouseTypes, InfantryTypeClass, Random_Pick, TeamClass, TeamTypes, Teams, TechnoTypeClass,
  TriggerTypes, UnitTypeClass, VesselTypeClass, As_TriggerType, Is_Target_TriggerType, type CCPtr,
} from './all.ts'

const stricmp = (a: string, b: string): number => (a.toLowerCase() === b.toLowerCase() ? 0 : 1)

const atoi = (text: string): number => parseInt(text, 10) | 0

/** C++ `strtok` over one text, with other delimiters in each call. Where no token is left the C++ reads through a null pointer and dies. */
function Tokens(text: string): (delimiters: string) => string {
  let at = 0
  return (delimiters) => {
    while (at < text.length && delimiters.includes(text[at]!)) at++
    if (at >= text.length) throw new Error('strtok: no token is left')
    const start = at
    while (at < text.length && !delimiters.includes(text[at]!)) at++
    return text.slice(start, at++)
  }
}

export class TeamMissionClass {
  Mission: number = 0
  /** All 32 bits of the C++ union. As a formation, a quarry or a mission it is one byte wide, and the bytes above hold rubbish in some missions. */
  Data: number = 0
}

export class TeamMemberClass {
  Quantity: number = 0
  Class: TechnoTypeClass | null = null
}

export class TeamTypeClass extends AbstractTypeClass {
  IsActive: boolean = false
  IsRoundAbout: boolean = false
  IsSuicide: boolean = false
  IsAutocreate: boolean = false
  IsPrebuilt: boolean = false
  IsReinforcable: boolean = false
  IsTransient: boolean = false
  RecruitPriority: number = 0
  InitNum: number = 0
  MaxAllowed: number = 0
  Fear: number = 0
  House: number = 0
  Trigger: CCPtr = -1
  Origin: number = 0
  Number: number = 0
  MissionCount: number = 0
  MissionList: TeamMissionClass[] = Array.from({ length: 20 }, () => new TeamMissionClass())
  ClassCount: number = 0
  Members: TeamMemberClass[] = Array.from({ length: 5 }, () => new TeamMemberClass())

  static readonly TMissions: readonly string[] = [
    'Attack...',
    'Attack Waypoint...',
    'Change Formation to...',
    'Move to waypoint...',
    'Move to Cell...',
    'Guard area (1/10th min)...',
    'Jump to line #...',
    'Attack Tarcom',
    'Unload',
    'Deploy',
    'Follow friendlies',
    'Do this...',
    'Set global...',
    'Invulnerable',
    'Load onto Transport',
    'Spy on bldg @ waypt...',
    'Patrol to waypoint...',
  ]

  /** C++ new: null when the heap is full. */
  static New(): TeamTypeClass | null {
    const object = TeamTypes.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_TeamType()
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_TeamType()
    this.IsActive = false
    TeamTypes.Free(this)
  }

  Construct_TeamType(): void {
    this.Construct_AbstractType(RTTI_TEAMTYPE, TeamTypes.ID(this), TXT_NONE, '')
    this.IsRoundAbout = false
    this.IsSuicide = false
    this.IsAutocreate = false
    this.IsPrebuilt = true
    this.IsReinforcable = true
    this.IsTransient = false
    this.RecruitPriority = 7
    this.InitNum = 0
    this.MaxAllowed = 0
    this.Fear = 0
    this.House = HOUSE_NONE
    this.Trigger = -1
    this.Origin = -1
    this.Number = 0
    this.MissionCount = 0
    this.ClassCount = 0
    for (const member of this.Members) {
      member.Class = null
      member.Quantity = 0
    }
  }

  Destruct_TeamType(): void {
    this.Destruct_AbstractType()
  }

  static Init(): void {
    TeamTypes.Free_All()
  }

  static INI_Name(): string {
    return 'TeamTypes'
  }

  static As_Pointer(name: string | null): TeamTypeClass | null {
    if (name !== null) {
      for (let index = 0; index < TeamTypes.Count(); index++) {
        if (stricmp(name, TeamTypes.Ptr(index).IniName) === 0) {
          return TeamTypes.Ptr(index)
        }
      }
    }
    return null
  }

  static Mission_From_Name(name: string | null): number {
    if (name !== null) {
      for (let order = TMISSION_FIRST; order < TMISSION_COUNT; order++) {
        if (stricmp(TeamTypeClass.TMissions[order]!, name) === 0) {
          return order
        }
      }
    }
    return TMISSION_NONE
  }

  static Name_From_Mission(order: number): string {
    return TeamTypeClass.TMissions[order]!
  }

  /** Creates a team of this type. Null when there are as many as allowed, or when the heap is full. */
  Create_One_Of(): TeamClass | null {
    if (G.ScenarioInit || this.Number < this.MaxAllowed) {
      return TeamClass.New(this, HouseClass.As_Pointer(this.House))
    }
    return null
  }

  Destroy_All_Of(): void {
    for (let index = 0; index < Teams.Count(); index++) {
      const team = Teams.Ptr(index)

      if (TeamTypes.Deref(team.Class) === this) {
        team.Delete()
        index--
      }
    }
  }

  /**
   * Picks one at random from the first 20 team types that the house may create now: the autocreate types when it is alerted, the others when
   * it is not. The kinds of objects that the house can build make no difference.
   */
  static Suggested_New_Team(house: HouseClass, _atypes: number, _utypes: number, _itypes: number, _vtypes: number, alerted: boolean): TeamTypeClass | null {
    const choices: TeamTypeClass[] = []

    for (let index = 0; index < TeamTypes.Count(); index++) {
      const ttype = TeamTypes.Ptr(index)

      let maxnum = ttype.MaxAllowed
      if ((alerted && !ttype.IsAutocreate) || (!alerted && ttype.IsAutocreate)) {
        maxnum = 0
      }

      if (choices.length >= 20) break

      if (ttype.House === HouseTypes.Deref(house.Class)!.House && ttype.Number < maxnum) {
        choices.push(ttype)
      }
    }

    if (choices.length > 0) {
      return choices[Random_Pick(0, choices.length - 1)]!
    }
    return null
  }

  static From_Name(name: string | null): TeamTypeClass | null {
    if (name !== null) {
      for (let index = 0; index < TeamTypes.Count(); index++) {
        if (stricmp(name, TeamTypes.Ptr(index).IniName) === 0) {
          return TeamTypes.Ptr(index)
        }
      }
    }
    return null
  }

  Detach_Target_Bool(target: number, _all: boolean = true): void {
    if (Is_Target_TriggerType(target) && this.Trigger !== -1 && TriggerTypes.Deref(this.Trigger) === As_TriggerType(target)) {
      this.Trigger = -1
    }
  }

  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(TeamTypeClass.INI_Name())

    /*
    **	Loop for all team entries, create and fill in.
    */
    for (let index = 0; index < len; index++) {
      const team = TeamTypeClass.New()
      if (team !== null) {
        const entry = ini.Get_Entry(TeamTypeClass.INI_Name(), index)!
        const buf = ini.Get_String(TeamTypeClass.INI_Name(), entry, null, 500)
        team.Fill_In(entry, buf)
      }
    }
  }

  /** Takes the values from the text of an INI entry. `G.NewINIFormat` says how old its form is. */
  Fill_In(name: string, entry: string): void {
    const strtok = Tokens(entry)

    /*
    **	Set its name
    */
    this.Set_Name(name)

    this.House = (atoi(strtok(',')) << 24) >> 24

    let code: number
    switch (G.NewINIFormat) {
      default:
        code = atoi(strtok(','))
        this.IsRoundAbout = (code & 0x0001) !== 0
        this.IsSuicide = (code & 0x0002) !== 0
        this.IsAutocreate = (code & 0x0004) !== 0
        this.IsPrebuilt = (code & 0x0008) !== 0
        this.IsReinforcable = (code & 0x0010) !== 0
        break

      // Here the C++ puts the whole number into a field of one bit.
      case 0:
      case 1:
        this.IsRoundAbout = (atoi(strtok(',')) & 1) !== 0
        this.IsSuicide = (atoi(strtok(',')) & 1) !== 0
        this.IsAutocreate = (atoi(strtok(',')) & 1) !== 0
        this.IsPrebuilt = (atoi(strtok(',')) & 1) !== 0
        this.IsReinforcable = (atoi(strtok(',')) & 1) !== 0
        break
    }

    this.RecruitPriority = atoi(strtok(','))
    this.InitNum = atoi(strtok(',')) & 0xFF
    this.MaxAllowed = atoi(strtok(',')) & 0xFF
    this.Origin = atoi(strtok(','))

    switch (G.NewINIFormat) {
      default:
        this.Trigger = atoi(strtok(','))
        break

      case 0:
      case 1:
        // Throw this token away -- it isn't used.
        strtok(',')
        break
    }

    /*
    **	Fetch the team member types and quantity values.
    */
    this.ClassCount = atoi(strtok(','))
    for (let index = 0; index < this.ClassCount; index++) {
      const p1 = strtok(',:')
      const p2 = strtok(',:')
      let otype: TechnoTypeClass | null = null

      /*
      **	See if this is an infantry name
      */
      const i_id = InfantryTypeClass.From_Name(p1)
      if (i_id !== INFANTRY_NONE) {
        otype = InfantryTypeClass.As_Reference(i_id)
      } else {
        /*
        **	See if this is a unit name
        */
        const u_id = UnitTypeClass.From_Name(p1)
        if (u_id !== UNIT_NONE) {
          otype = UnitTypeClass.As_Reference(u_id)
        } else {
          /*
          **	See if this is an aircraft name
          */
          const a_id = AircraftTypeClass.From_Name(p1)
          if (a_id !== AIRCRAFT_NONE) {
            otype = AircraftTypeClass.As_Reference(a_id)
          } else {
            /*
            **	See if this is a vessel name.
            */
            const v_id = VesselTypeClass.From_Name(p1)
            if (v_id !== VESSEL_NONE) {
              otype = VesselTypeClass.As_Reference(v_id)
            }
          }
        }
      }

      /*
      **	If the name was resolved, add this class. (The original stopped when the first name was unknown, took what follows as the missions, and
      **	crashed when a computer thought of building the member that is none.)
      */
      if (otype !== null) {
        this.Members[index]!.Class = otype
        this.Members[index]!.Quantity = atoi(p2)
      } else {
        this.ClassCount--
        index--
      }
    }

    /*
    **	Fetch the missions assigned to this team type.
    */
    this.MissionCount = atoi(strtok(','))
    for (let index = 0; index < this.MissionCount; index++) {
      this.MissionList[index]!.Mission = (atoi(strtok(',:')) << 24) >> 24
      this.MissionList[index]!.Data = atoi(strtok(',:'))
    }

    if (G.NewINIFormat < 2) {
      /*
      **	Fetch the trigger ID.
      */
      this.Trigger = atoi(strtok(','))
    }
  }

  static Write_INI(ini: CCINIClass): void {
    ini.Clear('TeamTypes')
    ini.Clear(TeamTypeClass.INI_Name())

    /*
    **	Now write all the team data out
    */
    for (let index = 0; index < TeamTypes.Count(); index++) {
      const team = TeamTypes.Ptr(index)
      ini.Put_String(TeamTypeClass.INI_Name(), team.IniName, team.Build_INI_Entry())
    }
  }

  /** The text that Fill_In reads. */
  Build_INI_Entry(): string {
    let code = 0
    code |= this.IsRoundAbout ? 0x0001 : 0
    code |= this.IsSuicide ? 0x0002 : 0
    code |= this.IsAutocreate ? 0x0004 : 0
    code |= this.IsPrebuilt ? 0x0008 : 0
    code |= this.IsReinforcable ? 0x0010 : 0

    /*
    **	Output the general data for this team type.
    */
    const trigger = TriggerTypes.Logical_ID(TriggerTypes.Deref(this.Trigger))
    let buf = `${this.House},${code},${this.RecruitPriority},${this.InitNum},${this.MaxAllowed},${this.Origin},${trigger}`

    /*
    **	For every class in the team, record the class's name & desired count
    */
    buf += `,${this.ClassCount}`
    for (let i = 0; i < this.ClassCount; i++) {
      buf += `,${this.Members[i]!.Class!.IniName}:${this.Members[i]!.Quantity}`
    }

    /*
    **	Record the # of missions, and each mission name & argument value.
    */
    buf += `,${this.MissionCount}`
    for (let i = 0; i < this.MissionCount; i++) {
      buf += `,${this.MissionList[i]!.Mission}:${this.MissionList[i]!.Data}`
    }
    return buf
  }
}

/** The kind of data that a team mission needs. */
export function TeamMission_Needs(tmtype: number): number {
  switch (tmtype) {
    /*
    **	Requires a formation type.
    */
    case TMISSION_FORMATION:
      return NEED_FORMATION

    /*
    **	Team mission requires a target quarry value.
    */
    case TMISSION_ATTACK:
      return NEED_QUARRY

    /*
    **	Team mission requires a data value.
    */
    case TMISSION_MOVECELL:
      return NEED_HEX_NUMBER

    case TMISSION_SET_GLOBAL:
    case TMISSION_GUARD:
    case TMISSION_LOOP:
      return NEED_NUMBER

    /*
    **	Team mission requires a waypoint.
    */
    case TMISSION_PATROL:
    case TMISSION_MOVE:
    case TMISSION_ATT_WAYPT:
    case TMISSION_SPY:
      return NEED_WAYPOINT

    /*
    **	Team mission requires a general mission type.
    */
    case TMISSION_DO:
      return NEED_MISSION

    default:
      break
  }
  return NEED_NONE
}
