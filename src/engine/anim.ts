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

// Translated to TypeScript and changed: ANIM.CPP and its header.

import {
  ANIM_ATOM_BLAST, ANIM_CORPSE1, ANIM_CORPSE3, ANIM_COUNT, ANIM_FIRE_MED, ANIM_FIRE_MED2, ANIM_FIRE_SMALL, ANIM_FIRST, ANIM_LZ_SMOKE, ANIM_MOVE_FLASH, ANIM_NAPALM1, ANIM_NAPALM2, ANIM_NAPALM3,
  ANIM_NONE, AnimTypeClass, AnimTypes, Anims, As_Object, BuildingClass, BuildingTypes, CELL_LEPTON_W, Cell_Coord, Coord_Add, Coord_Cell, Coord_Scatter, Coord_Spillage_List,
  Coord_Spillage_List_Rect, Coord_Sub, FADE_PALETTE_SLOW, FLIGHT_LEVEL,
  Fixed_Minus, Fixed_Plus, Fixed_To_Int, G, GAME_NORMAL, HOUSE_NONE, Interludes, LAYER_AIR, LAYER_GROUND, LAYER_SURFACE, Logic, MAP_CELL_W, MARK_CHANGE, MARK_OVERLAP_DOWN, MARK_OVERLAP_UP, MARK_UP, Map,
  ObjectClass, ObjectTypeClass, Options, Percent_Chance, REFRESH_EOL, Rect_Is_Valid, RESULT_DESTROYED, RTTI_ANIM, RTTI_BUILDING, Random_Pick, Rule, SMUDGE_CRATER1, SMUDGE_SCORCH1, SMUDGE_SCORCH6, STRUCT_MSLO,
  Session, Shake_The_Screen, SmudgeClass, Smudges, Sound_Effect_Coordinate, StageClass, TARGET_NONE, Target_Legal, TechnoClass, Untranslated, WARHEAD_FIRE, Wide_Area_Damage, XYP_Coord, fixed, type CCPtr,
  type LayerClass, type LogicClass,
} from './all.ts'
import { Get_Build_Frame_Count } from '../formats/keyframe.ts'

const NO_CELLS: readonly number[] = [REFRESH_EOL]

const OverlapAtom: readonly number[] = [
  (-MAP_CELL_W * 2) - 1, (-MAP_CELL_W * 2), (-MAP_CELL_W * 2) + 1,
  (-MAP_CELL_W * 1) - 1, (-MAP_CELL_W * 1), (-MAP_CELL_W * 1) + 1,
  -1, 0, 1,
  (MAP_CELL_W * 1) - 1, (MAP_CELL_W * 1), (MAP_CELL_W * 1) + 1,
  (MAP_CELL_W * 2) - 1, (MAP_CELL_W * 2), (MAP_CELL_W * 2) + 1,
  REFRESH_EOL,
]

/**
 * The number of frames in the picture decides how long an animation lasts. The first animation of a type fills it in.
 * The C++ has these lines four times. IsTheaterShape, which it sets around them, only matters to Build_Frame.
 */
function Fill_In_Stages(Class: AnimTypeClass): void {
  if (Class.Stages === -1) {
    const image = Class.Get_Image_Data() as Uint8Array | null
    Class.Stages = image === null ? 0 : Get_Build_Frame_Count(image)
  }
  if (Class.LoopEnd === -1) {
    Class.LoopEnd = Class.Stages
  }
}

/** Shows a shape over the map, such as an explosion or a fire. Some of them do damage and leave craters. */
export class AnimClass extends ObjectClass {
  Stage = new StageClass()
  /** Which type of animation this is. */
  Class: CCPtr = -1
  /** The object that this animation follows as it moves, as a TARGET. */
  xObject: number = 0
  /** Who is to blame for the damage that the animation does in its middle. */
  OwnerHouse: number = 0
  /** How many more times it runs, 0 to 255. */
  Loops: number = 0
  /** Something outside ended it. It goes at its next turn. */
  IsToDelete: boolean = false
  /** It has not had a turn yet. */
  IsBrandNew: boolean = false
  IsInvisible: boolean = false
  /** Ticks until it starts. */
  Delay: number = 0
  /** The damage below one point that waits to be done to the object. */
  Accum: fixed = 0

  Make_Invisible(): void {
    this.IsInvisible = true
  }

  override Class_Of(): ObjectTypeClass {
    return AnimTypes.Raw_Ptr(this.Class)
  }

  override Sort_Y(): number {
    if (this.xObject !== TARGET_NONE) {
      return Coord_Add(As_Object(this.xObject)!.Sort_Y(), 0x00010000)
    }
    const Class = AnimTypes.Raw_Ptr(this.Class)
    if (Class.Type === ANIM_MOVE_FLASH) {
      return Coord_Add(this.Center_Coord(), XYP_Coord(0, -24))
    }
    if (Class.IsGroundLayer || Class.Type === ANIM_LZ_SMOKE) {
      return Coord_Add(this.Center_Coord(), XYP_Coord(0, 14))
    }
    return this.Coord
  }

  /** While it is attached, Coord is the way from the object to the animation. */
  override Center_Coord(): number {
    if (this.xObject !== TARGET_NONE) {
      return Coord_Add(this.Coord, As_Object(this.xObject)!.Target_Coord())
    }
    return this.Coord
  }

  override Render(forced: boolean): boolean {
    if (this.Delay) return false
    if (Map.Array[Coord_Cell(this.Center_Coord())]!.IsVisible) {
      this.IsToDisplay = true
    }
    return super.Render(forced)
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('AnimClass::Draw_It')
  }

  override Mark(mark: number = MARK_CHANGE): boolean {
    if (super.Mark(mark)) {
      Map.Refresh_Cells(Coord_Cell(this.Center_Coord()), this.Overlap_List_Void())
      return true
    }
    return false
  }

  /** The cells to draw again: what the frame covers when it is shown for the first time, and what the size of the type says every other time. */
  Overlap_List_Void(): readonly number[] {
    if (this.IsToDelete) {
      return NO_CELLS
    }

    const Class = AnimTypes.Raw_Ptr(this.Class)
    if (Class.Type === ANIM_ATOM_BLAST) {
      return OverlapAtom
    }

    const image = Class.Get_Image_Data() as Uint8Array | null
    if (image !== null) {
      const shapenum = Math.min(Class.Start + this.Stage.Fetch_Stage(), Get_Build_Frame_Count(image) - 1)
      Class.DimensionData ??= []
      if (!Rect_Is_Valid(Class.DimensionData[shapenum])) {
        return Coord_Spillage_List_Rect(this.Center_Coord(), Class.Frame_Dimensions(image, shapenum))
      }
    }
    return Coord_Spillage_List(this.Center_Coord(), Class.Size)
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    return NO_CELLS
  }

  static override Init(): void {
    Anims.Free_All()
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Anims.Avail() first. */
  static New(animnum: number, coord: number, timedelay: number = 0, loop: number = 1): AnimClass | null {
    const object = Anims.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Anim(animnum, coord, timedelay, loop)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Anim()
    this.IsActive = false
    Anims.Free(this)
  }

  Construct_Anim(animnum: number, coord: number, timedelay: number = 0, loop: number = 1): void {
    this.Construct_Object(RTTI_ANIM, Anims.ID(this))
    const Class = AnimTypes.Ptr(animnum)
    this.Class = Class.ID
    this.xObject = TARGET_NONE
    this.OwnerHouse = HOUSE_NONE
    this.Loops = 1
    this.IsToDelete = false
    this.IsBrandNew = true
    this.IsInvisible = false
    this.Delay = timedelay & 0xFF
    this.Accum = 0

    Fill_In_Stages(Class)
    if (Class.IsNormalized) {
      this.Stage.Set_Rate(Options.Normalize_Delay(Class.Delay))
    } else {
      this.Stage.Set_Rate(Class.Delay)
    }
    this.Stage.Set_Stage(0)

    if (Class.IsGroundLayer) {
      this.Height = FLIGHT_LEVEL
    }

    this.Unlimbo(coord)

    /*
    **	Drop zone smoke always reveals the map around itself.
    */
    if (Class.Type === ANIM_LZ_SMOKE) {
      Map.Sight_From(Coord_Cell(coord), Math.trunc(Rule.DropZoneRadius / CELL_LEPTON_W), G.PlayerPtr, false)
    }

    this.Loops = Math.imul(Math.max(loop & 0xFF, 1), Class.Loops) & 0xFF
    this.Loops = Math.max(this.Loops, 1)

    /*
    **	If the animation starts immediately, then play the associated sound effect now.
    */
    if (!this.Delay) {
      this.Start()
    }
  }

  Destruct_Anim(): void {
    if (G.GameActive) {
      /*
      **	If this anim is attached to another object
      **	then check to see if this is the last anim attached to it. If this
      **	is the case, then inform the object that it is no longer attached to
      **	an animation.
      */
      const to = Target_Legal(this.xObject) ? As_Object(this.xObject) : null
      if (to !== null) {
        /*
        **	Remove the object from the appropriate display list.
        */
        Map.Remove(this, this.In_Which_Layer())

        /*
        **	Scan for any other animations that are attached to the object that
        **	this animation is attached to. If there are no others, then inform the
        **	attached object of this fact.
        */
        let index = 0
        for (; index < Anims.Count(); index++) {
          if (Anims.Ptr(index) !== this && Anims.Ptr(index).xObject === this.xObject) break
        }

        /*
        **	Tell the object that it is no longer being damaged.
        */
        if (index === Anims.Count()) {
          to.Fire_Out()
          to.Mark(MARK_OVERLAP_UP)
          to.IsAnimAttached = false
          to.Mark(MARK_OVERLAP_DOWN)
        }
        this.Coord = Coord_Add(to.Center_Coord(), this.Coord)
        this.xObject = TARGET_NONE
      }

      this.Limbo()
    }

    this.xObject = TARGET_NONE
    this.Class = -1
    this.ID = -1
    this.Destruct_Object()
  }

  override AI(): void {
    let Class = AnimTypes.Raw_Ptr(this.Class)

    /*
    **	For ground level based animations (ones that can run slowly as well as
    **	occur behind other ground objects) always cause the cell to be redrawn.
    */
    if (!this.Delay && Class.IsGroundLayer) {
      Map.Refresh_Cells(Coord_Cell(this.Center_Coord()), this.Overlap_List_Void())
    }

    /*
    **	Special case check to make sure that building on top of a smoke marker
    **	causes the smoke marker to vanish.
    */
    if (Class.Type === ANIM_LZ_SMOKE && Map.Array[Coord_Cell(this.Center_Coord())]!.Cell_Building() !== null) {
      this.IsToDelete = true
    }

    /*
    **	Delete this animation and bail early if the animation is flagged to be deleted
    **	immediately.
    */
    if (this.IsToDelete) {
      this.Delete()
      return
    }

    /*
    **	If this is a brand new animation, then don't process it the first logic pass
    **	since it might end up skipping the first animation frame before it has had a
    **	chance to draw it.
    */
    if (this.IsBrandNew) {
      this.IsBrandNew = false
      return
    }

    Fill_In_Stages(Class)

    if (this.Delay) {
      this.Delay--
      if (!this.Delay) {
        this.Start()
      }
    } else {
      /*
      **	This is necessary because there is no recording of animations on the map
      **	and thus the animation cannot be intelligently flagged for redraw. Most
      **	animations move fast enough that they would need to be redrawn every
      **	game frame anyway so this isn't TOO bad.
      */
      this.Mark(MARK_CHANGE)

      if (this.Stage.Graphic_Logic()) {
        const stage = this.Stage.Fetch_Stage()

        /*
        **	If this animation is attached to another object and it is a
        **	damaging kind of animation, then do the damage to the other
        **	object.
        */
        if (this.xObject !== TARGET_NONE && Class.Damage > fixed(0)) {
          this.Accum = Fixed_Plus(this.Accum, Class.Damage)

          if (this.Accum >= fixed(1)) {
            /*
            **	Administer the damage. If the object was destroyed by this anim,
            **	then the attached damaging anim is also destroyed.
            **	The damage is rounded to the nearest. Where that is up, Accum wraps from below zero to almost 256, as in the original.
            */
            const damage = Fixed_To_Int(this.Accum)
            this.Accum = Fixed_Minus(this.Accum, fixed(damage))
            if (As_Object(this.xObject)!.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: damage }, 0, WARHEAD_FIRE) === RESULT_DESTROYED) {
              this.Delete()
              return
            }
          }
        }

        /*
        **	During the biggest stage (covers the most ground), perform any ground altering
        **	action required. This masks craters and scorch marks, so that they appear
        **	naturally rather than "popping" into existence while in plain sight.
        */
        if (Class.Biggest && Class.Start + stage === Class.Biggest) {
          this.Middle()
        }

        /*
        **	Check to see if the last frame has been displayed. If so, then the
        **	animation either ends or loops.
        */
        if ((this.Loops <= 1 && stage >= Class.Stages) || (this.Loops > 1 && stage >= Class.LoopEnd - Class.Start)) {
          /*
          **	Determine if this animation should loop another time. If so, then start the loop
          **	but if not, then proceed into the animation termination handler.
          */
          if (this.Loops) this.Loops--
          if (this.Loops) {
            this.Stage.Set_Stage(Class.LoopStart)
          } else {
            /*
            **	The animation should end now, but first check to see if
            **	it needs to chain into another animation. If so, then the
            **	animation isn't technically over. It metamorphoses into the
            **	new form.
            */
            if (Class.ChainTo !== ANIM_NONE) {
              Class = AnimTypeClass.As_Reference(Class.ChainTo)
              this.Class = Class.ID

              Fill_In_Stages(Class)

              this.IsToDelete = false
              this.Loops = Class.Loops & 0xFF
              this.Accum = 0
              if (Class.IsNormalized) {
                this.Stage.Set_Rate(Options.Normalize_Delay(Class.Delay))
              } else {
                this.Stage.Set_Rate(Class.Delay)
              }
              this.Stage.Set_Stage(Class.Start)
              this.Start()
            } else {
              this.Delete()
            }
          }
        }
      }
    }
  }

  Attach_To(obj: ObjectClass | null): void {
    if (obj === null) return

    obj.Mark(MARK_OVERLAP_UP)
    obj.IsAnimAttached = true
    obj.Mark(MARK_OVERLAP_DOWN)
    Map.Remove(this, this.In_Which_Layer())
    this.xObject = obj.As_Target()
    Map.Submit(this, this.In_Which_Layer())
    this.Coord = Coord_Sub(this.Coord, obj.Target_Coord())
  }

  override In_Which_Layer(): number {
    const Class = AnimTypes.Raw_Ptr(this.Class)
    if (Class.Type >= ANIM_CORPSE1 && Class.Type <= ANIM_CORPSE3) {
      return LAYER_SURFACE
    }

    if (Target_Legal(this.xObject) || Class.IsGroundLayer) {
      return LAYER_GROUND
    }
    return LAYER_AIR
  }

  /** What an animation does when it starts: its sound, and its middle if that is the first frame. */
  Start(): void {
    this.Mark()

    /*
    **	Play the sound effect for this animation.
    */
    const Class = AnimTypes.Raw_Ptr(this.Class)
    Sound_Effect_Coordinate(Class.Sound, this.Coord)

    /*
    **	If the stage where collateral effects occur is the first stage of the animation, then
    **	perform this action now. Subsequent checks against this stage value starts with the
    **	second frame of the animation.
    */
    if (!Class.Biggest) {
      this.Middle()
    }
  }

  /** What an animation does to the ground when it is at its biggest, and the fires that it starts. */
  Middle(): void {
    const cell = Coord_Cell(this.Center_Coord())
    const cellptr = Map.Array[cell]!
    const Class = AnimTypes.Raw_Ptr(this.Class)

    if (Class.Type === ANIM_ATOM_BLAST) {
      AnimClass.Do_Atom_Damage(this.OwnerHouse, cell)
    }

    /*
    **	If this animation leaves scorch marks (e.g., napalm), then do so at this time.
    */
    if (Class.IsScorcher) {
      if (Smudges.Avail() > 0) {
        SmudgeClass.New(Random_Pick(SMUDGE_SCORCH1, SMUDGE_SCORCH6), this.Center_Coord())
      }
    }

    /*
    **	Some animations leave a crater when they occur. Artillery is a good example.
    **	Craters always remove the Tiberium where they occur.
    */
    if (Class.IsCraterForming) {
      /*
      **	Craters reduce the level of Tiberium in the cell.
      */
      cellptr.Reduce_Tiberium(6)

      /*
      **	If there already is a crater in the cell, then just expand the
      **	crater.
      */
      SmudgeClass.New(SMUDGE_CRATER1, this.Center_Coord())
    }

    /*
    **	If this animation spawns side effects during its lifetime, then
    **	do so now. Usually, these side effects are in the form of other
    **	animations.
    */
    switch (Class.Type) {
      case ANIM_NAPALM1:
      case ANIM_NAPALM2:
      case ANIM_NAPALM3:
        this.Spawn_Fire(ANIM_FIRE_SMALL, 0x0040)
        if (Percent_Chance(50)) {
          this.Spawn_Fire(ANIM_FIRE_SMALL, 0x00A0)
        }
        if (Percent_Chance(50)) {
          this.Spawn_Fire(ANIM_FIRE_MED, 0x0070)
        }
        break

      case ANIM_FIRE_MED:
      case ANIM_FIRE_MED2:
        if (Anims.Avail() > 0) {
          const newanim = AnimClass.New(ANIM_FIRE_SMALL, this.Center_Coord(), 0, Random_Pick(1, 2))
          if (newanim !== null && this.xObject !== TARGET_NONE) {
            newanim.Attach_To(As_Object(this.xObject))
          }
        }
        break

      default:
        break
    }
  }

  /** A fire of its own near the animation, for one or two loops. The loops are drawn before the place, since the original evaluates the last argument first. */
  private Spawn_Fire(anim: number, scatter: number): void {
    if (Anims.Avail() > 0) {
      const loop = Random_Pick(1, 2)
      const coord = Map.Closest_Free_Spot(Coord_Scatter(this.Center_Coord(), scatter), true)
      AnimClass.New(anim, coord, 0, loop)
    }
  }

  /** The object that it is attached to goes away. The animation stays where it is until its next turn, and then goes too. */
  override Detach_Target_Bool(target: number, all: boolean = true): void {
    if (this.xObject === target && all) {
      Map.Remove(this, this.In_Which_Layer())
      this.xObject = TARGET_NONE
      this.IsToDelete = true
      this.Mark(MARK_UP)
    }
  }

  static Do_Atom_Damage(ownerhouse: number, cell: number): void {
    /*
    **	Find someone to blame the explosion on. This is necessary in
    **	order to properly enact retribution and record the kill for
    **	score purposes.
    */
    let building: TechnoClass | null = null
    let backup: TechnoClass | null = null
    if (ownerhouse !== HOUSE_NONE) {
      const logic = Logic as LogicClass & LayerClass<ObjectClass> // Plain Logic will do once LogicClass has its base on main.
      for (let index = 0; index < logic.Count(); index++) {
        const obj = logic.Objects[index]!

        if (obj.Is_Techno() && obj.Owner() === ownerhouse) {
          backup = obj as TechnoClass
          if (obj.What_Am_I() === RTTI_BUILDING && BuildingTypes.Raw_Ptr((obj as BuildingClass).Class).Type === STRUCT_MSLO) {
            building = obj as BuildingClass
            break
          }
        }
      }

      if (building === null) building = backup
    }

    let radius: number
    let rawdamage: number
    if (Session.Type === GAME_NORMAL) {
      radius = 4
      rawdamage = Rule.AtomDamage
      Interludes.push({ What: 'White', Time: FADE_PALETTE_SLOW })
    } else {
      radius = 3
      rawdamage = Math.trunc(Rule.AtomDamage / 5)
    }

    Wide_Area_Damage(Cell_Coord(cell), radius * CELL_LEPTON_W, rawdamage, building, WARHEAD_FIRE)
    Shake_The_Screen(3)
    if (Session.Type === GAME_NORMAL) {
      Interludes.push({ What: 'Back', Time: FADE_PALETTE_SLOW })
    }
  }
}

/** The type of animation with this name, or ANIM_NONE. */
export function Anim_From_Name(name: string | null): number {
  if (name === null) return ANIM_NONE

  for (let anim = ANIM_FIRST; anim < ANIM_COUNT; anim++) {
    if (AnimTypeClass.As_Reference(anim).IniName.toLowerCase() === name.toLowerCase()) {
      return anim
    }
  }
  return ANIM_NONE
}

/** Lets the animations on an object run out without another loop, so that it can go sooner. */
export function Shorten_Attached_Anims(obj: ObjectClass | null): void {
  if (obj !== null) {
    for (let index = 0; index < Anims.Count(); index++) {
      const anim = Anims.Ptr(index)

      if (As_Object(anim.xObject) === obj) {
        anim.Loops = 0
      }
    }
  }
}
