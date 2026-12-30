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

// Translated to TypeScript and changed: VORTEX.CPP and its header. The picture of the vortex belongs to the browser.

import {
  As_Object, As_Target_Coordinate, BuildingClass, CELL_LEPTON_H, CELL_LEPTON_W, Coord_X, Coord_XCell, Coord_Y, Coord_YCell, DisplayClass, Distance, Frame,
  HOUSE_GOOD, LAYER_GROUND, Lepton_To_Pixel, Map, ObjectClass, Pixel_To_Lepton, Random_Pick, STRUCT_TESLA, Sound_Effect_Voctype_Coordinate_Int_Housestype,
  TARGET_NONE, THEATER_NONE, Target_Legal, Untranslated, VOC_TESLA_ZAP, WARHEAD_TESLA, XY_Cell, XY_Coord,
  ChronalVortexClass_STATE_GROW as STATE_GROW, ChronalVortexClass_STATE_ROTATE as STATE_ROTATE, ChronalVortexClass_STATE_SHRINK as STATE_SHRINK,
} from './all.ts'

/** Number of frames in one complete rotation of the vortex. */
const VORTEX_FRAMES = 16

const ZAP_COUNT = 1

/** The Chronal vortex sometimes appears when the chronosphere is used. */
export class ChronalVortexClass {
  /** Position of the top left of the vortex. */
  Position: number = 0
  /** Direction of rotation. */
  AnimateDir: number = 0
  /** Current frame of animation. */
  AnimateFrame: number = 0
  /** Animation flag. When 0 vortex will animate 1 frame. */
  Animate: number = 0
  /** One of STATE_GROW, STATE_ROTATE and STATE_SHRINK. */
  State: number = STATE_GROW
  /** Color lookup table to make the blue lightning orange. */
  LightningRemap: Uint8Array = new Uint8Array(256)
  /** Is vortex currently active? */
  Active: boolean = false
  /** Is the vortex winding down? */
  StartShutdown: boolean = false
  /** Is the vortex about to hide from view? */
  StartHiding: boolean = false
  /** Is the vortex active but hidden? */
  Hidden: boolean = false
  /** Theater that the lookup tables are good for. */
  Theater: number = THEATER_NONE
  /** Last frame that vortex attacked on. */
  LastAttackFrame: number = 0
  /** How many times lightning has zapped on this attack. */
  ZapFrame: number = 0
  /** The object that the vortex is zapping, as a TARGET. */
  TargetObject: number = TARGET_NONE
  /** Distance to the target object. */
  TargetDistance: number = 0
  /** Game frame that vortex hid on. */
  HiddenFrame: number = 0
  /** Direction vortex is going in. */
  XDir: number = 0
  YDir: number = 0
  /** Direction vortex should be going in. */
  DesiredXDir: number = 0
  DesiredYDir: number = 0
  /** Range in cells of the vortex lightning. */
  Range: number = 10
  /** Max speed in leptons per frame of the vortex. */
  Speed: number = 10
  /** Damage of vortex lightning zap. */
  Damage: number = 200

  /** Makes a chronal vortex appear at the given coordinate. It does nothing if the vortex is already active. */
  Appear(coordinate: number): void {
    if (this.Active) return

    /*
    ** Adjust the given coordinate so the vortex appears in a central position
    */
    let x = Lepton_To_Pixel(Coord_X(coordinate))
    let y = Lepton_To_Pixel(Coord_Y(coordinate))

    x -= 32
    y -= 32

    const lx = Pixel_To_Lepton(x)
    const ly = Pixel_To_Lepton(y)

    this.Position = XY_Coord(lx, ly)

    /*
    ** Initialise the vortex variables.
    */
    this.AnimateDir = 1
    this.AnimateFrame = 0
    this.State = STATE_GROW
    this.Active = true
    this.Animate = 0
    this.StartShutdown = false
    this.LastAttackFrame = Frame
    this.TargetObject = TARGET_NONE
    this.ZapFrame = 0
    this.Hidden = false
    this.StartHiding = false
    this.XDir = 0
    this.YDir = 0

    /*
    ** Vortex starts off in a random direction.
    */
    this.DesiredXDir = Random_Pick(-this.Speed, this.Speed)
    this.DesiredYDir = Random_Pick(-this.Speed, this.Speed)
  }

  /** Makes the chronal vortex go away. */
  Disappear(): void {
    if (this.Hidden) {
      this.Active = false
    } else {
      this.StartShutdown = true
    }
  }

  /** Makes the vortex hide. It might come back later. */
  Hide(): void {
    if (!this.StartShutdown) {
      this.StartHiding = true
    }
  }

  /** Makes a hidden vortex visible again. */
  Show(): void {
    /*
    ** Dont do anything if vortx is dying.
    */
    if (!this.StartShutdown) {
      /*
      ** If the vortex is hidden then show it again.
      */
      if (this.Hidden) {
        this.Hidden = false
        this.StartHiding = false
        this.AnimateFrame = 0
        this.State = STATE_GROW
        this.XDir = 0
        this.YDir = 0
      } else {
        /*
        ** If the vortex is in the process of hiding then reverse it.
        */
        this.StartHiding = false
        if (this.State === STATE_SHRINK) {
          this.State = STATE_GROW
          this.AnimateFrame = VORTEX_FRAMES - this.AnimateFrame
        }
      }
    }
  }

  /** Stops the vortex without going through the hide animation. */
  Stop(): void {
    if (this.Active) this.Active = false
  }

  /** AI for the vortex. Includes movement and firing. */
  AI(): void {
    /*
    ** No AI if vortex isnt active
    */
    if (this.Active) {
      /*
      ** Do the movement AI
      */
      this.Movement()

      /*
      ** Do the attack AI
      */
      this.Zap_Target()

      if (this.Hidden && Frame - this.HiddenFrame > 50) {
        /*
        ** Vortex is hidden. Chance of it showing itself increases the longer its stays hidden.
        */
        const chance = Random_Pick(0, 2000)
        if (chance <= Frame - this.HiddenFrame) {
          this.Show()
        }
      } else {
        if (this.Animate === 0) {
          /*
          ** Its time to animate the vortex.
          */
          this.AnimateFrame += this.AnimateDir

          if (this.AnimateFrame > VORTEX_FRAMES) {
            /*
            ** State changes can only occur on final animation frames.
            */
            this.AnimateFrame = 1

            if (this.StartShutdown) {
              /*
              ** Vortex is in the process of dying.
              */
              if (this.State === STATE_SHRINK) {
                this.Set_Redraw()
                this.Active = false
                this.AnimateFrame = 0
              } else {
                this.Attack()
                this.State = STATE_SHRINK
              }
            } else {
              if (this.StartHiding) {
                /*
                ** Vortex wants to hide.
                */
                if (this.State === STATE_SHRINK) {
                  /*
                  ** Hide the vortex now.
                  */
                  this.Set_Redraw()
                  this.StartHiding = false
                  this.Hidden = true
                  this.HiddenFrame = Frame
                  if (Random_Pick(0, 4) === 4) {
                    this.Disappear()
                  }
                } else {
                  /*
                  ** Start hiding the vortex.
                  */
                  this.Attack()
                  this.State = STATE_SHRINK
                }
              } else {
                this.Attack()
                if (this.State === STATE_GROW) {
                  this.State = STATE_ROTATE
                }
              }
            }
          } else {
            if (this.AnimateFrame === VORTEX_FRAMES / 2) this.Attack()
          }
        }
        this.Animate++
        this.Animate &= 1
      }
    }
  }

  /** Movement AI for the vortex. */
  private Movement(): void {
    let newpick = true

    /*
    ** Update the vortex position by applying the x and y direction variables
    */
    const x = (Coord_X(this.Position) + this.XDir) & 0xFFFF
    const y = (Coord_Y(this.Position) + this.YDir) & 0xFFFF

    this.Position = XY_Coord(x, y)

    /*
    ** Reverse the direction of the vortex if its drifting off the map.
    */
    if (x > CELL_LEPTON_W * (Map.MapCellX + Map.MapCellWidth - 4)) {
      newpick = false
      if (this.DesiredXDir > 0) this.DesiredXDir = -this.DesiredXDir
    }

    if (y > CELL_LEPTON_H * (Map.MapCellY + Map.MapCellHeight - 4)) {
      newpick = false
      if (this.DesiredYDir > 0) this.DesiredYDir = -this.DesiredYDir
    }

    if (x < CELL_LEPTON_W * Map.MapCellX + 2 * CELL_LEPTON_W) {
      newpick = false
      if (this.DesiredXDir < 0) this.DesiredXDir = -this.DesiredXDir
    }

    if (y < CELL_LEPTON_H * Map.MapCellY + 2 * CELL_LEPTON_W) {
      newpick = false
      if (this.DesiredYDir < 0) this.DesiredYDir = -this.DesiredYDir
    }

    /*
    ** Vortex direction tends towards the desired direction unless the vortex is shutting down or
    **	appearing in which case the direction tends towards 0.
    */
    if (this.State === STATE_ROTATE || this.Hidden) {
      if (this.XDir < this.DesiredXDir) this.XDir++
      if (this.XDir > this.DesiredXDir) this.XDir--
      if (this.YDir < this.DesiredYDir) this.YDir++
      if (this.YDir > this.DesiredYDir) this.YDir--
    } else {
      const slower = Math.trunc(this.Speed / 8)
      if (this.XDir > 0) this.XDir -= slower
      if (this.XDir < 0) this.XDir += slower
      if (this.YDir > 0) this.YDir -= slower
      if (this.YDir < 0) this.YDir += slower
    }

    /*
    ** Occasionally change the direction of the vortex.
    */
    if (newpick && Random_Pick(0, 100) === 100) {
      this.DesiredXDir = Random_Pick(-this.Speed, this.Speed)
      this.DesiredYDir = Random_Pick(-this.Speed, this.Speed)
    }
  }

  /** Make the vortex zap a particular object. */
  Set_Target(target: ObjectClass | null): void {
    if (this.Active) {
      this.ZapFrame = 0
      this.TargetObject = TARGET_NONE
      if (target !== null) this.TargetObject = target.As_Target()
      this.LastAttackFrame = Frame
      this.TargetDistance = target !== null ? Distance(target.Center_Coord(), this.Position) : 0
    }
  }

  /** Look for objects to attack. */
  private Attack(): void {
    /*
    ** Calculate the position of the center of the vortex.
    */
    const here = this.Center()
    const ground = DisplayClass.Layer[LAYER_GROUND]!

    /*
    ** Scan through the ground layer objects and see who we should attack
    */

    /*
    ** First scan - find any object directly above the vortex.
    */
    for (let i = 0; i < ground.Count(); i++) {
      const obj = ground.Objects[i]!

      if (obj.Is_Techno() && obj.Strength > 0) {
        const distance = Distance(obj.Center_Coord(), here)

        if (distance <= CELL_LEPTON_W * 2) {
          this.Set_Target(obj)
          break
        }
      }
    }

    /*
    ** The original's comment says that it returns if it found something to attack. It does the opposite: without a target it stops here,
    ** and with one it may still choose another below.
    */
    if (!Target_Legal(this.TargetObject)) return

    /*
    ** Scan through all ground level objects.
    **
    ** Objects within range have a chance of being selected based on their distance from the vortex.
    */
    let chance = Random_Pick(0, 1000)
    if (chance > Frame - this.LastAttackFrame) return

    for (let i = 0; i < ground.Count(); i++) {
      const obj = ground.Objects[i]!

      if (obj.Is_Techno()) {
        const distance = Distance(obj.Center_Coord(), this.Position)

        if (distance < CELL_LEPTON_W * this.Range) {
          chance = Random_Pick(0, distance)
          if (chance < CELL_LEPTON_W) {
            this.Set_Target(obj)
            break
          }
        }
      }
    }
  }

  /** If the vortex has a target object then zap it with lightning. */
  private Zap_Target(): void {
    if (!this.Hidden && Target_Legal(this.TargetObject) && this.ZapFrame < ZAP_COUNT) {
      /*
      ** Get the center of the vortex.
      */
      const here = this.Center()

      /*
      ** Create a temporary techno object se we can access the lightning ability of the tesla.
      */
      const temptech = BuildingClass.New(STRUCT_TESLA, HOUSE_GOOD)
      if (temptech !== null) {
        temptech.Coord = here
        const obj = As_Object(this.TargetObject)!
        const target = As_Target_Coordinate(obj.Center_Coord())
        Sound_Effect_Voctype_Coordinate_Int_Housestype(VOC_TESLA_ZAP, obj.Center_Coord())
        temptech.Electric_Zap(target, 0, here, this.LightningRemap)
        temptech.Delete()

        /*
        ** Flag the whole map to redraw to cover the lightning.
        */
        Map.Flag_To_Redraw(true)

        /*
        ** Zap the target 3 times but only do damage on the last frame.
        */
        this.ZapFrame++

        if (this.ZapFrame === ZAP_COUNT) {
          this.ZapFrame = 0
          const damage = { Value: this.Damage }
          obj.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, this.TargetDistance, WARHEAD_TESLA, null, true)
          this.TargetObject = TARGET_NONE
        }
      }

      /*
      ** Vortex might pretend to go away after zapping the target.
      */
      if (Random_Pick(0, 2) === 2) this.Hide()
    }
  }

  /** Where the lightning leaves the vortex. */
  private Center(): number {
    let x = Lepton_To_Pixel(Coord_X(this.Position))
    let y = Lepton_To_Pixel(Coord_Y(this.Position))

    x += 32
    y += 12

    const lx = Pixel_To_Lepton(x)
    const ly = Pixel_To_Lepton(y)

    return XY_Coord(lx, ly)
  }

  Render(): void {
    throw new Untranslated('ChronalVortexClass::Render')
  }

  /** Flags the cells under the vortex to redraw. */
  private Set_Redraw(): void {
    if (this.Active) {
      const xc = Coord_XCell(this.Position)
      const yc = Coord_YCell(this.Position)

      for (let y = Math.max(0, yc - 1); y < yc + 4; y++) {
        for (let x = Math.max(0, xc - 1); x < xc + 4; x++) {
          Map.Array[XY_Cell(x, y)]!.Redraw_Objects()
        }
      }
    }
  }

  /**
   * Initialises the color remap tables based on theater.
   *
   * The original also loads or computes the shading of the vortex here. Only its picture needs that, so the browser does it for `Theater`.
   */
  Setup_Remap_Tables(theater: number): void {
    this.Theater = theater

    /*
    ** Set up the remap table for the lightning
    */
    for (let i = 0; i < 256; i++) {
      this.LightningRemap[i] = i
    }
    for (let i = 192; i < 200; i++) {
      this.LightningRemap[i] = i + 16
    }
  }

  Is_Active(): boolean {
    return this.Active
  }

  Get_Range(): number {
    return this.Range
  }

  Get_Speed(): number {
    return this.Speed
  }

  Get_Damage(): number {
    return this.Damage
  }

  Set_Range(range: number): void {
    this.Range = range
  }

  Set_Speed(speed: number): void {
    this.Speed = speed
  }

  Set_Damage(damage: number): void {
    this.Damage = damage
  }

  Build_Fading_Table(_palette: unknown, _dest: unknown, _color: number, _frac: number): void {
    throw new Untranslated('ChronalVortexClass::Build_Fading_Table')
  }

  Coordinate_Remap(_inbuffer: unknown, _x: number, _y: number, _width: number, _height: number, _remap_table: unknown): void {
    throw new Untranslated('ChronalVortexClass::Coordinate_Remap')
  }

  /** C++ `Detach`. */
  Detach_Target(target: number): void {
    if (Target_Legal(target) && target === this.TargetObject) {
      this.Set_Target(null)
    }
  }
}
