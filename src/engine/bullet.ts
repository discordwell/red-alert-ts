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

// Translated to TypeScript and changed: BULLET.CPP and its header.

import {
  ANIM_ATOM_BLAST, ANIM_FBALL_FADE, ANIM_NONE, ANIM_PARA_BOMB, ANIM_SMOKE_PUFF, ANIM_VEH_HIT1, ANIM_WATER_EXP1, ANIM_WATER_EXP3, Adjacent_Coord, AnimClass, As_Aircraft, As_Coord, As_Object,
  As_Vessel, BULLET_GPS_SATELLITE, BULLET_NUKE_UP, BulletTypes, Bullets, CELL_LEPTON_H, CELL_LEPTON_W, Cell_Coord, Combat_Anim, Coord_Add, Coord_Cell, Coord_Fraction, Coord_Move, Coord_Scatter,
  Coord_Snap, Coord_Spillage_List, DIR_N, DIR_S, DO_DOG_MAUL, Dir_To_32, Direction, Distance, Explosion_Damage, FLIGHT_LEVEL, FacingClass, FlyClass, Frame, FuseClass, G, HOUSE_NONE, HouseTypes,
  Houses, IMPACT_EDGE, InfantryClass, InfantryTypes, Is_Target_Aircraft, Is_Target_Cell, Is_Target_Infantry, Is_Target_Vessel, LAND_NONE, LAND_WATER, LAYER_GROUND, LAYER_SURFACE, LAYER_TOP,
  MAP_CELL_TOTAL, MAP_CELL_W, MARK_CHANGE, MARK_DOWN, MOVE_OK, MPH_IMMOBILE, MPH_LIGHT_SPEED, Map, OVERLAY_NONE, ObjectClass, ObjectTypeClass, OverlayTypeClass, REFRESH_EOL, RTTI_BULLET,
  RTTI_INFANTRY, Random_Pick, Rule, TARGET_NONE, Target_Legal, TechnoClass, Untranslated, WARHEAD_AP, XY_Coord, type CCPtr, type Ref,
} from './all.ts'

const _gigundo: readonly number[] = [
  -1, 0, 1,
  MAP_CELL_W * 1 - 1, MAP_CELL_W * 1, MAP_CELL_W * 1 + 1,
  -MAP_CELL_W * 1 - 1, -MAP_CELL_W * 1, -MAP_CELL_W * 1 + 1,
  MAP_CELL_W * 2 - 1, MAP_CELL_W * 2, MAP_CELL_W * 2 + 1,
  -MAP_CELL_W * 2 - 1, -MAP_CELL_W * 2, -MAP_CELL_W * 2 + 1,
  -MAP_CELL_W * 3 - 1, -MAP_CELL_W * 3, -MAP_CELL_W * 3 + 1,
  REFRESH_EOL,
]

/** A projectile, from the shot to the explosion. */
export class BulletClass extends ObjectClass {
  Fly = new FlyClass()
  Fuse = new FuseClass()
  /** Which type of projectile this is. */
  Class: CCPtr = -1
  /** Who fired it. */
  Payback: TechnoClass | null = null
  /** The direction it flies in. */
  PrimaryFacing: FacingClass = new FacingClass()
  /** Something outside makes it miss, such as a shot by a moving tank. */
  IsInaccurate: boolean = false
  /** Leaves smoke in every other tick. */
  IsToAnimate: boolean = false
  IsLocked: boolean = false
  /** What it is fired at, as a TARGET. */
  TarCom: number = 0
  MaxSpeed: number = 0
  Warhead: number = 0

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Bullets.Avail() first. */
  static New(id: number, target: number, Payback: TechnoClass | null, strength: number, warhead: number, speed: number): BulletClass | null {
    const object = Bullets.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Bullet(id, target, Payback, strength, warhead, speed)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Bullet()
    this.IsActive = false
    Bullets.Free(this)
  }

  Construct_Bullet(id: number, target: number, payback: TechnoClass | null, strength: number, warhead: number, speed: number): void {
    this.Construct_Object(RTTI_BULLET, Bullets.ID(this))
    this.Class = BulletTypes.Ptr(id).ID
    this.Payback = payback
    this.PrimaryFacing.Set(DIR_N)
    this.IsInaccurate = false
    this.IsToAnimate = false
    this.IsLocked = true
    this.TarCom = target
    this.MaxSpeed = speed
    this.Warhead = warhead

    this.Strength = (strength << 16) >> 16
    this.Height = FLIGHT_LEVEL
  }

  Destruct_Bullet(): void {
    if (G.GameActive) {
      /*
      **	SPECIAL CASE:
      **	The dog is attached to the dog bullet in a limbo state. When the bullet is
      **	destroyed, the dog must come back out of limbo at the closest location possible to
      **	the bullet.
      */
      if (this.Is_Dog_Bullet()) {
        const dog = this.Payback as InfantryClass
        let unlimbo = false
        let newcoord = this.Coord

        /*
        **	Ensure that the coordinate, that the dog is to appear at, is legal. If not,
        **	then find a nearby legal location.
        **	A bullet can enter every cell, so this never happens. The C++ also mixes up cells and coordinates here.
        */
        if (this.Can_Enter_Cell((newcoord << 16) >> 16) !== MOVE_OK) {
          newcoord = Map.Nearby_Location(Coord_Cell(newcoord), InfantryTypes.Raw_Ptr(dog.Class).Speed)
        }

        /*
        ** Try to put the dog down where the target impacted.  If we can't
        ** put it in that cell, then scan through the adjacent cells,
        ** starting with our current heading, until we find a place where
        ** we can put him down.  If all 8 adjacent cell checks fail, then
        ** just delete the dog.
        */
        for (let i = -1; i < 8; i++) {
          if (i !== -1) {
            newcoord = Adjacent_Coord(this.Coord, i)
          }
          G.ScenarioInit++
          if (dog.Unlimbo(newcoord, dog.PrimaryFacing.Current())) {
            dog.Mark(MARK_DOWN)
            dog.Do_Action(DO_DOG_MAUL, true)
            if (dog.WasSelected) {
              dog.Select()
            }
            G.ScenarioInit--
            unlimbo = true
            break
          }
          G.ScenarioInit--
        }

        this.Payback = null

        if (!unlimbo) {
          dog.Delete()
        }
      }
      this.Limbo()
    }

    this.Class = -1
    this.Payback = null
    this.Destruct_Object()
  }

  /** The dog that jumps at its victim is the bullet: it is in limbo until the bullet is gone. */
  private Is_Dog_Bullet(): boolean {
    return this.Payback !== null && this.Payback.What_Am_I() === RTTI_INFANTRY && InfantryTypes.Raw_Ptr((this.Payback as InfantryClass).Class).IsDog
  }

  override Class_Of(): ObjectTypeClass {
    return BulletTypes.Raw_Ptr(this.Class)
  }

  Assign_Target(target: number): void {
    this.TarCom = target
  }

  static override Init(): void {
    Bullets.Free_All()
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    /*
    **	Super-gigundo units use the >= 64 coord spillage list logic.
    */
    if (BulletTypes.Raw_Ptr(this.Class).IsGigundo) {
      return _gigundo
    }

    /*
    **	Flying units need a special adjustment to the spillage list to take into account
    **	that the bullet imagery and the shadow are widely separated.
    */
    if (this.Height > 0) {
      const list: number[] = []
      const cell1 = Coord_Cell(this.Coord)
      for (const offset of Coord_Spillage_List(this.Coord, 5)) {
        if (offset === REFRESH_EOL) break
        list.push(offset)
      }

      const coord = Coord_Move(this.Coord, DIR_N, this.Height)
      const cell2 = Coord_Cell(coord)
      for (const offset of Coord_Spillage_List(coord, 5)) {
        if (offset === REFRESH_EOL) break
        list.push(offset + (cell2 - cell1))
      }
      list.push(REFRESH_EOL)
      return list
    }

    return Coord_Spillage_List(this.Coord, 10)
  }

  Overlap_List_Void(): readonly number[] {
    return this.Occupy_List(false)
  }

  override Mark(mark: number = MARK_CHANGE): boolean {
    if (super.Mark(mark)) {
      if (!BulletTypes.Raw_Ptr(this.Class).IsInvisible) {
        Map.Refresh_Cells(Coord_Cell(this.Coord), this.Occupy_List())
      }
      return true
    }
    return false
  }

  override AI(): void {
    super.AI()

    if (!this.IsActive) return

    const Class = BulletTypes.Raw_Ptr(this.Class)

    /*
    **	Ballistic objects are handled here.
    */
    let forced = false // Forced explosion.
    if ((Class.IsArcing || Class.IsDropping) && !this.IsFalling) {
      forced = true
    }

    /*
    **	Homing projectiles constantly change facing to face toward the target but
    **	they only do so every other game frame (improves game speed and makes
    **	missiles not so deadly).
    */
    if ((Frame & 0x01) && Class.ROT !== 0 && Target_Legal(this.TarCom)) {
      this.PrimaryFacing.Set_Desired(Direction(this.Coord, As_Coord(this.TarCom)))
    }

    /*
    **	Move the projectile forward according to its speed
    **	and direction.
    */
    const coord: Ref<number> = { Value: this.Coord }
    if (Class.IsFlameEquipped) {
      if (this.IsToAnimate) {
        if (Class.GraphicName.toUpperCase() === 'FB1') {
          AnimClass.New(ANIM_FBALL_FADE, coord.Value, 1)
        } else {
          AnimClass.New(ANIM_SMOKE_PUFF, coord.Value, 1)
        }
      }
      this.IsToAnimate = !this.IsToAnimate
    }

    /*
    **	Handle any body rotation at this time. This process must
    **	occur every game fame in order to achieve smooth rotation.
    */
    if (this.PrimaryFacing.Is_Rotating()) {
      this.PrimaryFacing.Rotation_Adjust(Class.ROT)
    }
    switch (this.Fly.Physics(coord, this.PrimaryFacing.Current())) {
      /*
      **	When a projectile reaches the edge of the world, it
      **	vanishes from existence -- presumed to explode off
      **	map.
      */
      case IMPACT_EDGE:
        this.Mark()
        if (Class.Type === BULLET_GPS_SATELLITE) {
          this.Reveal_Map()
        }
        this.Delete()
        break

      /*
      **	The projectile has moved. Check its fuse. If detonation
      **	is signaled, then do so. Otherwise, just move.
      */
      default:
        this.Mark()
        if (Class.Type === BULLET_NUKE_UP) {
          if (this.Payback !== null) {
            if (this.Distance_Target(this.Payback.As_Target()) > 0x0C00) {
              this.Delete()
              return
            }
          }
        }
        this.Coord = coord.Value

        /*
        **	See if the bullet should be forced to explode now in spite of what
        **	the fuse would otherwise indicate. Maybe the bullet hit a wall?
        */
        if (!forced) {
          forced = this.Is_Forced_To_Explode(coord)
          this.Coord = coord.Value
        }

        /*
        **	If the bullet is not to explode, then perform normal flight
        **	maintenance (usually nothing). Otherwise, explode and then
        **	delete the bullet.
        */
        if (!forced && (Class.IsDropping || !this.Fuse.Fuse_Checkup(this.Coord))) {
          /*
          **	Certain projectiles lose strength when they travel.
          */
          if (Class.IsDegenerate && this.Strength > 5) {
            this.Strength--
          }
        } else {
          this.Bullet_Explodes(forced)
          this.Delete()
        }
        break
    }
  }

  Shape_Number(): number {
    const Class = BulletTypes.Raw_Ptr(this.Class)
    let shapenum = 0

    if (!Class.IsFaceless) {
      shapenum = TechnoClass.BodyShape[Dir_To_32(this.PrimaryFacing.Current())]!
    }

    /*
    **	For tumbling projectiles, fetch offset stage.
    */
    if (Class.Tumble > 0) {
      shapenum += Frame % Class.Tumble
    }

    return shapenum
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('BulletClass::Draw_It')
  }

  override Detach_Target_Bool(target: number, all: boolean = true): void {
    const obj = As_Object(target)
    if (this.Payback !== null && obj === this.Payback) {
      /*
      ** If we're being called as a result of the dog that fired us being put
      ** in limbo, then don't detach.  If for any other reason, detach.
      */
      if (!this.Is_Dog_Bullet()) {
        this.Payback = null
      }
    }

    if (all && target === this.TarCom) {
      this.TarCom = TARGET_NONE
    }
  }

  override Unlimbo(coord: number, dir: number = DIR_N): boolean {
    const Class = BulletTypes.Raw_Ptr(this.Class)

    /*
    **	Try to unlimbo the bullet as far as the base class is concerned. Use the already
    **	set direction and strength if the "punt" values were passed in. This allows a bullet
    **	to be setup prior to being launched.
    */
    if (!Class.IsHigh) {
      this.Height = 0
    }
    if (super.Unlimbo(coord)) {
      Map.Remove(this, this.In_Which_Layer())

      let tcoord = As_Coord(this.TarCom)

      /*
      **	Homing projectiles (missiles) do NOT override facing. They just fire in the
      **	direction specified and let the chips fall where they may.
      */
      if (Class.ROT === 0 && !Class.IsDropping) {
        dir = this.Direction_Coordinate(tcoord)
      }

      /*
      **	Possibly adjust the target if this projectile is inaccurate. This occurs whenever
      **	certain weapons are trained upon targets they were never designed to attack. Example: when
      **	turrets or anti-tank missiles are fired at infantry. Indirect
      **	fire is inherently inaccurate.
      */
      if (this.IsInaccurate || Class.IsInaccurate ||
        ((Is_Target_Cell(this.TarCom) || Is_Target_Infantry(this.TarCom)) && (this.Warhead === WARHEAD_AP || Class.IsFueled))) {
        /*
        **	Inaccuracy for low velocity or homing projectiles manifests itself as a standard
        **	Circular Error of Probability (CEP) algorithm. High speed projectiles usually
        **	just overshoot the target by extending the straight line flight.
        */
        let scatterdist = Math.trunc(Distance(coord, tcoord) / 16) - 0x0040
        if (Class.IsArcing) {
          scatterdist = Math.min(scatterdist, Rule.HomingScatter)
          scatterdist = Math.max(scatterdist, 0)

          dir = (dir + (Random_Pick(0, 10) - 5)) & 0x00FF
          tcoord = Coord_Scatter(tcoord, Random_Pick(0, scatterdist))
        } else {
          scatterdist = Math.min(scatterdist, Rule.BallisticScatter)
          scatterdist = Math.max(scatterdist, 0)
          tcoord = Coord_Move(tcoord, dir, Random_Pick(0, scatterdist))
        }
      }

      /*
      **	For very fast and invisible projectiles, just make the projectile exist at the target
      **	location and dispense with the actual flight.
      */
      if (this.MaxSpeed === MPH_LIGHT_SPEED && Class.IsInvisible) {
        this.Coord = tcoord
      }

      /*
      **	Set the range equal to either the class defined range or the calculated
      **	number of game frames it would take for the projectile to reach the target.
      */
      let range = 0xFF
      if (!Class.IsDropping) {
        range = Math.trunc(Distance(tcoord, this.Coord) / this.MaxSpeed) + 4
      }

      /*
      **	Projectile speed is usually the default value for that projectile, but
      **	certain projectiles alter speed according to the distance to the
      **	target.
      */
      let speed = this.MaxSpeed
      if (speed === MPH_LIGHT_SPEED) speed = MPH_IMMOBILE
      if (Class.IsArcing) {
        speed = this.MaxSpeed + Math.trunc(this.Distance_Coordinate(tcoord) / 32)

        /*
        **	Set minimum speed (i.e., distance) for arcing projectiles.
        */
        speed = Math.max(speed, 25)
      }
      if (!Class.IsDropping) {
        this.Fly.Fly_Speed(255, speed & 0xFF) // An MPHType is one byte wide in the original.
      }

      /*
      **	Arm the fuse.
      */
      this.Fuse.Arm_Fuse(this.Coord, tcoord, range, As_Aircraft(this.TarCom) !== null ? 0 : Class.Arming)

      /*
      **	Projectiles that make a ballistic flight to impact point must determine a
      **	vertical component for the projectile launch. This is crudely simulated
      **	by biasing ground speed according to target distance and then giving
      **	enough vertical velocity to keep the projectile airborne for the
      **	desired amount of time. The mathematically correct solution would be to
      **	calculate launch angle (given fixed projectile velocity) and then derive
      **	the vertical and horizontal components. That solution would require a
      **	square root and an arcsine lookup table. OUCH!
      */
      this.Riser = 0
      if (Class.IsArcing) {
        this.IsFalling = true
        this.Height = 1
        this.Riser = Math.imul(Math.trunc(Math.trunc(this.Distance_Coordinate(tcoord) / 2) / (speed + 1)), Rule.Gravity)
        this.Riser = Math.max(this.Riser, 10)
      }
      if (Class.IsDropping) {
        this.IsFalling = true
        this.Height = FLIGHT_LEVEL
        this.Riser = 0
        if (Class.IsParachuted) {
          const anim = AnimClass.New(ANIM_PARA_BOMB, this.Target_Coord())
          if (anim !== null) {
            anim.Attach_To(this)
          }
        }
      }
      Map.Submit(this, this.In_Which_Layer())

      this.PrimaryFacing.Set(dir)
      return true
    }
    return false
  }

  override Target_Coord(): number {
    return Coord_Add(XY_Coord(0, -this.Height), this.Coord)
  }

  override Sort_Y(): number {
    return Coord_Move(this.Coord, DIR_S, CELL_LEPTON_H / 2)
  }

  override In_Which_Layer(): number {
    if (BulletTypes.Raw_Ptr(this.Class).IsSubSurface) {
      return LAYER_SURFACE
    }
    return super.In_Which_Layer()
  }

  /** Whether something stops the bullet where it is, whatever the fuse says. `coord` becomes the place of the explosion. */
  Is_Forced_To_Explode(coord: Ref<number>): boolean {
    const Class = BulletTypes.Raw_Ptr(this.Class)
    coord.Value = this.Coord
    const cellptr = Map.Array[Coord_Cell(coord.Value)]!

    /*
    **	Check for impact on a wall or other high obstacle.
    */
    if (!Class.IsHigh && cellptr.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(cellptr.Overlay).IsHigh) {
      coord.Value = Cell_Coord(Coord_Cell(coord.Value))
      return true
    }

    /*
    **	Check to make sure that underwater projectiles (torpedoes) will not
    **	travel in anything but water.
    */
    if (Class.IsSubSurface) {
      const d = Distance(Coord_Fraction(coord.Value), XY_Coord(CELL_LEPTON_W / 2, CELL_LEPTON_W / 2))
      if (cellptr.Land_Type() !== LAND_WATER || (d < Math.trunc(CELL_LEPTON_W / 3) && cellptr.Cell_Techno() !== null && cellptr.Cell_Techno() !== this.Payback)) {
        /*
        **	Force explosion to be at center of techno object if one is present.
        */
        const techno = cellptr.Cell_Techno()
        if (techno !== null) {
          coord.Value = techno.Target_Coord()
        }

        /*
        **	However, if the torpedo was blocked by a bridge, then force the
        **	torpedo to explode on top of that bridge cell.
        */
        if (cellptr.Is_Bridge_Here()) {
          coord.Value = Coord_Snap(coord.Value)
        }

        return true
      }
    }

    /*
    **	Bullets are generally more effective when they are fired at aircraft.
    */
    if (Class.IsAntiAircraft && As_Aircraft(this.TarCom) !== null && this.Distance_Target(this.TarCom) < 0x0080) {
      return true
    }

    /*
    **	No reason for forced explosion was detected, so return 'false' to
    **	indicate that no forced explosion is required.
    */
    return false
  }

  /** Does the damage and shows the explosion. The caller deletes the bullet afterwards. */
  Bullet_Explodes(forced: boolean): void {
    const Class = BulletTypes.Raw_Ptr(this.Class)

    /*
    **	When the target is reached, explode and do the damage
    **	required of it. For homing objects, don't force the explosion to
    **	match the target position. Non-homing projectiles adjust position so
    **	that they hit the target. This compensates for the error in line of
    **	flight logic.
    */
    if (this.Is_Dog_Bullet() || (!forced && !Class.IsArcing && Class.ROT === 0 && this.Fuse.Fuse_Target() !== 0)) {
      this.Coord = this.Fuse.Fuse_Target()
    }

    /*
    **	Non-aircraft targets apply damage to the ground.
    */
    if (!Is_Target_Aircraft(this.TarCom) || As_Aircraft(this.TarCom)!.In_Which_Layer() === LAYER_GROUND) {
      Explosion_Damage(this.Coord, this.Strength, this.Payback, this.Warhead)
      if (!this.IsActive) return
    } else {
      /*
      **	Special damage apply for SAM missiles. This is the only way that missile
      **	damage affects the aircraft target.
      */
      if (this.Distance_Target(this.TarCom) < 0x0080) {
        const object = As_Aircraft(this.TarCom)
        if (object !== null) {
          object.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: this.Strength }, 0, this.Warhead, this.Payback)
        }
      }
    }

    /*
    **	For projectiles that are invisible while travelling toward the target,
    **	allow scatter effect for the impact animation.
    */
    if (Class.IsInvisible) {
      this.Coord = Coord_Scatter(this.Coord, 0x0020)
    }

    /*
    **	Fetch the land type that the explosion will be upon. Special case for
    **	flying aircraft targets, their land type will be LAND_NONE.
    */
    const cellptr = Map.Array[Coord_Cell(this.Coord)]!
    let land = cellptr.Land_Type()
    if (Is_Target_Aircraft(this.TarCom) && As_Aircraft(this.TarCom)!.In_Which_Layer() === LAYER_TOP) {
      land = LAND_NONE
    }

    let anim = Combat_Anim(this.Strength, this.Warhead, land)

    /*
    ** If it's a water explosion that's going to play, don't play it
    ** if its cell is the same as the center cell of the target ship.
    */
    if (anim >= ANIM_WATER_EXP1 && anim <= ANIM_WATER_EXP3 && Is_Target_Vessel(this.TarCom)) {
      if (Coord_Cell(this.Coord) === Coord_Cell(As_Vessel(this.TarCom)!.Center_Coord())) {
        anim = ANIM_VEH_HIT1 + (anim - ANIM_WATER_EXP1)
      }
    }

    if (anim !== ANIM_NONE) {
      const aptr = AnimClass.New(anim, this.Coord)
      /*
      ** Special case trap: if they're making the nuclear explosion,
      ** and no anim is available, force the nuclear damage anyway
      ** because nuke damage is done in the middle of the animation
      ** and if there's no animation, there won't be any damage.
      */
      if (aptr === null && anim === ANIM_ATOM_BLAST) {
        let house = HOUSE_NONE
        if (this.Payback !== null) {
          house = HouseTypes.Raw_Ptr(Houses.Raw_Ptr(this.Payback.House).Class).House
        }
        AnimClass.Do_Atom_Damage(house, Coord_Cell(this.Coord))
      }
    }

    if (Class.Type === BULLET_GPS_SATELLITE) {
      this.Reveal_Map()
    }
  }

  /** The GPS satellite is up: whoever sent it sees the whole map from now on. The C++ has this twice. */
  private Reveal_Map(): void {
    if (this.Payback === null) return

    const house = Houses.Raw_Ptr(this.Payback.House)
    if (house === G.PlayerPtr) {
      if (!Map.Is_Radar_Active()) {
        Map.Radar_Activate(1)
      }
      for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
        Map.Map_Cell(cell, G.PlayerPtr)
      }
      Map.Flag_To_Redraw(true)
    }
    house.IsGPSActive = true
    house.IsVisionary = true
  }
}
