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

// Translated to TypeScript and changed, December 2026: what RA/building.cpp draws.

import {
  BSTATE_CONSTRUCTION, BuildingClass, BuildingTypeClass, BuildingTypes, Coord_X, Coord_Y, Factories, G, HouseTypes, Houses, Lepton_To_Pixel, ObjectTypeClass,
  RTTI_BUILDING, Rule, SELECT_WRENCH, STRUCT_FAKEWEAP, STRUCT_WEAP, TechnoClass,
} from '../../engine/all.ts'
import { CC_Draw_Shape, SHAPE_CENTER, SHAPE_WIN_REL } from './shared.ts'

BuildingClass.prototype.Draw_It = function (this: BuildingClass, x, y, window) {
  const Class = BuildingTypes.Raw_Ptr(this.Class)

  /*
  **	The shape file to use for rendering depends on whether the building
  **	is undergoing construction or not.
  */
  const shapefile = this.Get_Image_Data()
  if (shapefile === null) return

  /*
  **	Actually draw the building shape.
  */
  this.Techno_Draw_Object(shapefile, this.Shape_Number(), x, y, window)

  /*
  ** Patch for adding overlay onto weapon factory.  Only add the overlay if
  ** the building has more than 1 hp.  Also, if the building's in radio
  ** contact, he must be unloading a constructed vehicle, so draw that
  ** vehicle before drawing the overlay.
  */
  if (this.BState !== BSTATE_CONSTRUCTION) {
    /*
    **	A Tethered object is always rendered AFTER the building.
    */
    const contact = this.Contact_With_Whom()
    if (this.IsTethered && contact !== null && !contact.IsInLimbo && contact.What_Am_I() !== RTTI_BUILDING) {
      const theirs = contact.Render_Coord()
      const ours = this.Render_Coord()
      const xxx = x + (Lepton_To_Pixel(Coord_X(theirs)) - Lepton_To_Pixel(Coord_X(ours)))
      const yyy = y + (Lepton_To_Pixel(Coord_Y(theirs)) - Lepton_To_Pixel(Coord_Y(ours)))
      contact.Draw_It(xxx, yyy, window)
      contact.IsToDisplay = false
    }

    /*
    **	Draw the weapon factory custom overlay graphic.
    */
    if (Class.Type === STRUCT_WEAP || Class.Type === STRUCT_FAKEWEAP) {
      let shapenum = this.Door.Door_Stage()
      if (this.Health_Ratio() <= Rule.ConditionYellow) shapenum += 4
      this.Techno_Draw_Object(BuildingTypeClass.WarFactoryOverlay, shapenum, x, y, window)
    }

    /*
    **	Draw any repair feedback graphic required.
    */
    if (this.IsRepairing && this.IsWrenchVisible) {
      CC_Draw_Shape(ObjectTypeClass.SelectShapes, SELECT_WRENCH, x, y, window, SHAPE_CENTER | SHAPE_WIN_REL)
    }
  }

  TechnoClass.prototype.Draw_It.call(this, x, y, window)

  /*
  ** If this is a factory that we're spying on, show what it's producing
  */
  if (this.SpiedBy & (1 << HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) && this.IsSelected) {
    /*
    **	Fetch the factory that is associate with this building. For computer controlled buildings, the
    **	factory pointer is integral to the building itself. For human controlled buildings, the factory
    **	pointer is part of the house structure and must be retrieved from there.
    */
    const House = Houses.Raw_Ptr(this.House)
    const factory = House.IsHuman ? House.Fetch_Factory(Class.ToBuild) : this.Factory === -1 ? null : Factories.Raw_Ptr(this.Factory)

    /*
    **	If there is a factory associated with this building, then fetch any attached
    **	object under production and display its cameo image over the top of this building.
    */
    const obj = factory === null ? null : factory.Get_Object()
    if (obj !== null) {
      CC_Draw_Shape(obj.Techno_Type_Class().Get_Cameo_Data(), 0, x, y, window, SHAPE_CENTER | SHAPE_WIN_REL)
    }
  }
}
