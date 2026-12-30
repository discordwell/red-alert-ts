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

// Translated to TypeScript and changed: BDATA.CPP and its header.

import {
  AIRCRAFT_HIND, BSIZE_11, BSIZE_12, BSIZE_21, BSIZE_22, BSIZE_32, BSIZE_33, BSIZE_42, BSTATE_ACTIVE, BSTATE_AUX1, BSTATE_AUX2, BSTATE_CONSTRUCTION, BSTATE_COUNT, BSTATE_IDLE, DIR_N, DIR_NE,
  FACING_NONE, FACING_S, HOUSE_NEUTRAL, MAP_CELL_W, REFRESH_EOL, REMAP_ALTERNATE, REMAP_NONE, RTTI_AIRCRAFTTYPE, RTTI_BUILDINGTYPE, RTTI_INFANTRYTYPE, RTTI_NONE, RTTI_UNITTYPE, RTTI_VESSELTYPE,
  SMUDGE_BIB1, SMUDGE_BIB2, SMUDGE_BIB3, SMUDGE_NONE, SPEED_FLOAT, SPEED_NONE, STRUCT_AAGUN, STRUCT_ADVANCED_POWER, STRUCT_ADVANCED_TECH, STRUCT_AIRSTRIP, STRUCT_APMINE, STRUCT_AVMINE,
  STRUCT_BARBWIRE_WALL, STRUCT_BARRACKS, STRUCT_BARREL, STRUCT_BARREL3, STRUCT_BIO_LAB, STRUCT_BRICK_WALL, STRUCT_CAMOPILLBOX, STRUCT_CHRONOSPHERE, STRUCT_CONST, STRUCT_COUNT,
  STRUCT_CYCLONE_WALL, STRUCT_FAKECONST, STRUCT_FAKEWEAP, STRUCT_FAKE_PEN, STRUCT_FAKE_RADAR, STRUCT_FAKE_YARD, STRUCT_FENCE, STRUCT_FIRST, STRUCT_FLAME_TURRET, STRUCT_FORWARD_COM, STRUCT_GAP,
  STRUCT_HELIPAD, STRUCT_HOSPITAL, STRUCT_IRON_CURTAIN, STRUCT_KENNEL, STRUCT_LARVA1, STRUCT_LARVA2, STRUCT_MISSION, STRUCT_MSLO, STRUCT_NONE, STRUCT_PILLBOX, STRUCT_POWER, STRUCT_PUMP,
  STRUCT_QUEEN, STRUCT_RADAR, STRUCT_REFINERY, STRUCT_REPAIR, STRUCT_SAM, STRUCT_SANDBAG_WALL, STRUCT_SHIP_YARD, STRUCT_SOVIET_TECH, STRUCT_STORAGE, STRUCT_SUB_PEN, STRUCT_TENT, STRUCT_TESLA,
  STRUCT_TURRET, STRUCT_V01, STRUCT_V02, STRUCT_V03, STRUCT_V04, STRUCT_V05, STRUCT_V06, STRUCT_V07, STRUCT_V08, STRUCT_V09, STRUCT_V10, STRUCT_V11, STRUCT_V12, STRUCT_V13, STRUCT_V14,
  STRUCT_V15, STRUCT_V16, STRUCT_V17, STRUCT_V18, STRUCT_V20, STRUCT_V21, STRUCT_V22, STRUCT_V23, STRUCT_V24, STRUCT_V25, STRUCT_V26, STRUCT_V27, STRUCT_V28, STRUCT_V29, STRUCT_V30, STRUCT_V31,
  STRUCT_V32, STRUCT_V33, STRUCT_V34, STRUCT_V35, STRUCT_V36, STRUCT_V37, STRUCT_WEAP, STRUCT_WOOD_WALL, TICKS_PER_MINUTE, TICKS_PER_SECOND, TXT_AAGUN, TXT_ADVANCED_POWER, TXT_ADVANCED_TECH,
  TXT_AIRSTRIP, TXT_APMINE, TXT_AVMINE, TXT_BARBWIRE_WALL, TXT_BARRACKS, TXT_BARREL, TXT_BIO_LAB, TXT_BRICK_WALL, TXT_CAMOPILLBOX, TXT_CHRONOSPHERE, TXT_CIV1, TXT_CIV10, TXT_CIV11, TXT_CIV12,
  TXT_CIV13, TXT_CIV14, TXT_CIV15, TXT_CIV16, TXT_CIV17, TXT_CIV18, TXT_CIV2, TXT_CIV20, TXT_CIV21, TXT_CIV22, TXT_CIV23, TXT_CIV24, TXT_CIV25, TXT_CIV26, TXT_CIV27, TXT_CIV28, TXT_CIV29,
  TXT_CIV3, TXT_CIV30, TXT_CIV31, TXT_CIV32, TXT_CIV33, TXT_CIV34, TXT_CIV35, TXT_CIV36, TXT_CIV37, TXT_CIV4, TXT_CIV5, TXT_CIV6, TXT_CIV7, TXT_CIV8, TXT_CIV9, TXT_CIVILIAN_BUILDING,
  TXT_CIVMISS, TXT_COMMAND, TXT_CONST_YARD, TXT_CYCLONE_WALL, TXT_FAKE_CONST, TXT_FAKE_PEN, TXT_FAKE_RADAR, TXT_FAKE_WEAP, TXT_FAKE_YARD, TXT_FENCE, TXT_FIX_IT, TXT_FLAME_TURRET,
  TXT_FORWARD_COM, TXT_GAP_GENERATOR, TXT_HELIPAD, TXT_HOSPITAL, TXT_IRON_CURTAIN, TXT_KENNEL, TXT_MSLO, TXT_NONE, TXT_PILLBOX, TXT_POWER, TXT_PUMP, TXT_REFINERY, TXT_SAM, TXT_SANDBAG_WALL,
  TXT_SHIP_YARD, TXT_SOVIET_TECH, TXT_STORAGE, TXT_SUB_PEN, TXT_TESLA, TXT_TURRET, TXT_WEAPON_FACTORY, TXT_WOOD_WALL, UNIT_HARVESTER,
  AircraftTypeClass, AnimControlType, BuildingClass, BuildingTypes, CCINIClass, G, HouseClass, HouseTypes, Houses, Map, ObjectClass, Retrieve, Rule, SmudgeTypeClass, TechnoTypeClass, Theaters, UnitTypeClass,
  CELL_LEPTON_H, CELL_LEPTON_W, CELL_PIXEL_H, CELL_PIXEL_W, Cell_Coord, Coord_Whole, ICON_PIXEL_H, ICON_PIXEL_W, Int_Times_Fixed, Target_Legal, XYP_Coord, XY_Coord, type FootClass, type Ref,
} from './all.ts'
import { Get_Build_Frame_Count } from '../formats/keyframe.ts'

const MCW = MAP_CELL_W
const XYCELL = (x: number, y: number): number => y * MAP_CELL_W + x

// Offsets from the cell in the upper left corner of the building: ways out of it, the cells that it occupies (List) and those that only its picture covers (OList).
const ExitPyle: readonly number[] = [XYCELL(1, 2), XYCELL(2, 2), XYCELL(0, 2), XYCELL(-1, 2), XYCELL(-1, -1), XYCELL(0, -1), XYCELL(1, -1), XYCELL(2, -1), XYCELL(2, -1), XYCELL(-1, 0), XYCELL(2, 0), XYCELL(2, 1), XYCELL(-1, 1), REFRESH_EOL]
const ExitWeap: readonly number[] = [XYCELL(1, 2), XYCELL(-1, 3), XYCELL(0, 3), XYCELL(1, 3), XYCELL(-2, 3), XYCELL(2, 3), REFRESH_EOL]
// In the C++ this list has no end, and whoever reads it goes on into the one behind it. The original's compiler put ExitWeap there.
const ExitSub: readonly number[] = [XYCELL(0, 2), XYCELL(2, 2), XYCELL(-1, 2), XYCELL(1, 2), XYCELL(3, 2), ...ExitWeap]
const ComList: readonly number[] = [0, 1, MCW, MCW + 1, REFRESH_EOL]
const List000111111: readonly number[] = [MCW, MCW + 1, MCW + 2, 2 * MCW, 2 * MCW + 1, 2 * MCW + 2, REFRESH_EOL]
const List0010: readonly number[] = [MCW, REFRESH_EOL]
const List0011: readonly number[] = [MCW, MCW + 1, REFRESH_EOL]
const List010111100: readonly number[] = [1, MCW, MCW + 1, MCW + 2, 2 * MCW, REFRESH_EOL]
const List0111: readonly number[] = [1, MCW, MCW + 1, REFRESH_EOL]
const List1000: readonly number[] = [0, REFRESH_EOL]
const List101000011: readonly number[] = [0, 2, 2 * MCW + 1, 2 * MCW + 2, REFRESH_EOL]
const List1100: readonly number[] = [0, 1, REFRESH_EOL]
const List1101: readonly number[] = [0, 1, MCW + 1, REFRESH_EOL]
const List11: readonly number[] = [0, 1, REFRESH_EOL]
const List12: readonly number[] = [MCW, REFRESH_EOL]
const List1: readonly number[] = [0, REFRESH_EOL]
const List21: readonly number[] = [0, 1, REFRESH_EOL]
const List22: readonly number[] = [0, 1, MCW, MCW + 1, REFRESH_EOL]
const List22_0011: readonly number[] = [MCW, MCW + 1, REFRESH_EOL]
const List22_1100: readonly number[] = [0, 1, REFRESH_EOL]
const List2: readonly number[] = [0, 1, MCW + 1, MCW, REFRESH_EOL]
const List32: readonly number[] = [0, 1, 2, MCW, MCW + 1, MCW + 2, REFRESH_EOL]
const ListFix: readonly number[] = [1, MCW, MCW + 1, MCW + 2, 2 * MCW + 1, REFRESH_EOL]
const ListWeap: readonly number[] = [0, 1, 2, MCW, MCW + 1, MCW + 2, REFRESH_EOL]
const ListWestwood: readonly number[] = [1, 2, 3, MCW + 1, MCW + 2, MCW + 3, REFRESH_EOL]
const OListSAM: readonly number[] = [-MCW, -(MCW - 1), REFRESH_EOL]
const ListSPen: readonly number[] = [0, 1, 2, MCW, MCW + 1, MCW + 2, 2 * MCW, 2 * MCW + 1, 2 * MCW + 2, REFRESH_EOL]
const OListSPen: readonly number[] = [REFRESH_EOL]
const OListWestwood: readonly number[] = [0, MCW, REFRESH_EOL]
const StoreList: readonly number[] = [0, REFRESH_EOL]
const ListFactory: readonly number[] = [0, 1, 2, MCW, MCW + 1, MCW + 2, 2 * MCW, 2 * MCW + 1, 2 * MCW + 2, REFRESH_EOL]
const OListFix: readonly number[] = [0, 2, 2 * MCW, 2 * MCW + 2, REFRESH_EOL]
const OListWeap: readonly number[] = [REFRESH_EOL]
const OComList: readonly number[] = [1, REFRESH_EOL]
const OList12: readonly number[] = [0, REFRESH_EOL]
const OListTmpl: readonly number[] = [0, 1, 2, REFRESH_EOL]

/**
 * What each building type is made from, in the order of the parameters of `Construct_BuildingType`:
 *
 * type, name, name in the INI files, direction of the foundation, exit point, sidebar remap, vertical offset, primary offset, primary lateral,
 * is_fake, is_regulated, is_nominal, is_wall, is_simpledamage, is_stealthy, is_selectable, is_legal_target, is_insignificant, is_theater, is_turret_equipped, is_remappable,
 * what it builds, first frame, size, exit list, occupied cells, overlapped cells.
 *
 * The order of the types is that of StructType, since the place in the heap is the number of the type.
 */
const Types: readonly Parameters<BuildingTypeClass['Construct_BuildingType']>[] = [
  [STRUCT_ADVANCED_TECH, TXT_ADVANCED_TECH, 'ATEK', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, List22, null],
  [STRUCT_IRON_CURTAIN, TXT_IRON_CURTAIN, 'IRON', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, List22_0011, List22_1100],
  [STRUCT_WEAP, TXT_WEAPON_FACTORY, 'WEAP', FACING_NONE, XY_Coord(CELL_LEPTON_W + (CELL_LEPTON_W / 2), CELL_LEPTON_H), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, false, false, true, true, false, false, false, true, RTTI_UNITTYPE, DIR_N, BSIZE_32, ExitWeap, ListWeap, OListWeap],
  [STRUCT_CHRONOSPHERE, TXT_CHRONOSPHERE, 'PDOX', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, List22, null],
  [STRUCT_PILLBOX, TXT_PILLBOX, 'PBOX', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0x0010, 0x0040, 0,
    false, false, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_CAMOPILLBOX, TXT_CAMOPILLBOX, 'HBOX', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0x0010, 0x0040, 0,
    false, false, false, false, true, false, true, true, false, true, false, true, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_RADAR, TXT_COMMAND, 'DOME', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, ComList, null],
  [STRUCT_GAP, TXT_GAP_GENERATOR, 'GAP', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_12, null, List0010, List1],
  [STRUCT_TURRET, TXT_TURRET, 'GUN', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0x0030, 0x0080, 0,
    false, false, false, false, false, false, true, true, false, false, true, true, RTTI_NONE, 208, BSIZE_11, null, List1, null],
  [STRUCT_AAGUN, TXT_AAGUN, 'AGUN', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, false, false, true, true, false, false, true, true, RTTI_NONE, DIR_NE, BSIZE_12, null, List12, OList12],
  [STRUCT_FLAME_TURRET, TXT_FLAME_TURRET, 'FTUR', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_CONST, TXT_CONST_YARD, 'FACT', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, false, false, true, true, false, false, false, true, RTTI_BUILDINGTYPE, DIR_N, BSIZE_33, null, ListFactory, null],
  [STRUCT_REFINERY, TXT_REFINERY, 'PROC', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_33, null, List010111100, List101000011],
  [STRUCT_STORAGE, TXT_STORAGE, 'SILO', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_11, null, StoreList, null],
  [STRUCT_HELIPAD, TXT_HELIPAD, 'HPAD', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, false, false, true, true, false, false, false, true, RTTI_AIRCRAFTTYPE, DIR_N, BSIZE_22, null, List2, null],
  [STRUCT_SAM, TXT_SAM, 'SAM', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0x0030, 0x0080, 0,
    false, false, false, false, false, false, true, true, false, false, true, true, RTTI_NONE, DIR_N, BSIZE_21, null, List21, OListSAM],
  [STRUCT_AIRSTRIP, TXT_AIRSTRIP, 'AFLD', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_AIRCRAFTTYPE, DIR_N, BSIZE_32, null, List32, null],
  [STRUCT_POWER, TXT_POWER, 'POWR', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, List22, List22_1100],
  [STRUCT_ADVANCED_POWER, TXT_ADVANCED_POWER, 'APWR', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_33, null, List000111111, OListTmpl],
  [STRUCT_SOVIET_TECH, TXT_SOVIET_TECH, 'STEK', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_33, null, List000111111, OListTmpl],
  [STRUCT_HOSPITAL, TXT_HOSPITAL, 'HOSP', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, List2, null],
  [STRUCT_BARRACKS, TXT_BARRACKS, 'BARR', FACING_NONE, XYP_Coord(18, 47), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_INFANTRYTYPE, DIR_N, BSIZE_22, ExitPyle, List22, null],
  [STRUCT_TENT, TXT_BARRACKS, 'TENT', FACING_NONE, XYP_Coord(24, 47), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_INFANTRYTYPE, DIR_N, BSIZE_22, ExitPyle, List22, null],
  [STRUCT_KENNEL, TXT_KENNEL, 'KENN', FACING_NONE, XYP_Coord(8, 16), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_INFANTRYTYPE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_REPAIR, TXT_FIX_IT, 'FIX', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_33, null, ListFix, OListFix],
  [STRUCT_BIO_LAB, TXT_BIO_LAB, 'BIO', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, List2, null],
  [STRUCT_MISSION, TXT_CIVMISS, 'MISS', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_32, null, List32, null],
  [STRUCT_SHIP_YARD, TXT_SHIP_YARD, 'SYRD', FACING_NONE, XYP_Coord(22 + (CELL_PIXEL_W / 2), ((CELL_PIXEL_H * 2) - (CELL_PIXEL_H / 2))), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, false, false, true, true, false, false, false, true, RTTI_VESSELTYPE, DIR_N, BSIZE_33, null, ListSPen, OListSPen],
  [STRUCT_SUB_PEN, TXT_SUB_PEN, 'SPEN', FACING_NONE, XYP_Coord(22 + (CELL_PIXEL_W / 2), ((CELL_PIXEL_H * 2) - (CELL_PIXEL_H / 2))), REMAP_ALTERNATE, 0, 0, 0,
    false, false, false, false, false, false, true, true, false, false, false, true, RTTI_VESSELTYPE, DIR_N, BSIZE_33, ExitSub, ListSPen, OListSPen],
  [STRUCT_MSLO, TXT_MSLO, 'MSLO', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, false, false, true, true, false, true, false, true, RTTI_NONE, DIR_N, BSIZE_21, null, List21, OListSAM],
  [STRUCT_FORWARD_COM, TXT_FORWARD_COM, 'FCOM', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, false, false, true, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, List22_0011, List22_1100],
  [STRUCT_TESLA, TXT_TESLA, 'TSLA', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0x00C8, 0, 0,
    false, false, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_12, null, List12, OList12],
  [STRUCT_FAKEWEAP, TXT_FAKE_WEAP, 'WEAF', FACING_NONE, XYP_Coord(10 + (CELL_PIXEL_W / 2), ((CELL_PIXEL_H * 3) - (CELL_PIXEL_H / 2)) - 21), REMAP_ALTERNATE, 0, 0, 0,
    true, false, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_32, ExitWeap, ListWeap, OListWeap],
  [STRUCT_FAKECONST, TXT_FAKE_CONST, 'FACF', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    true, false, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_33, null, ListFactory, null],
  [STRUCT_FAKE_YARD, TXT_FAKE_YARD, 'SYRF', FACING_NONE, XYP_Coord(22 + (CELL_PIXEL_W / 2), ((CELL_PIXEL_H * 2) - (CELL_PIXEL_H / 2))), REMAP_ALTERNATE, 0, 0, 0,
    true, false, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_33, ExitWeap, ListSPen, OListSPen],
  [STRUCT_FAKE_PEN, TXT_FAKE_PEN, 'SPEF', FACING_NONE, XYP_Coord(22 + (CELL_PIXEL_W / 2), ((CELL_PIXEL_H * 2) - (CELL_PIXEL_H / 2))), REMAP_ALTERNATE, 0, 0, 0,
    true, false, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_33, ExitSub, ListSPen, OListSPen],
  [STRUCT_FAKE_RADAR, TXT_FAKE_RADAR, 'DOMF', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    true, true, false, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_22, null, ComList, OComList],
  [STRUCT_SANDBAG_WALL, TXT_SANDBAG_WALL, 'SBAG', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, true, true, false, false, false, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_CYCLONE_WALL, TXT_CYCLONE_WALL, 'CYCL', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, true, true, false, false, false, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_BRICK_WALL, TXT_BRICK_WALL, 'BRIK', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, true, true, false, false, false, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_BARBWIRE_WALL, TXT_BARBWIRE_WALL, 'BARB', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, true, true, false, false, false, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_WOOD_WALL, TXT_WOOD_WALL, 'WOOD', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, true, true, false, false, false, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_FENCE, TXT_FENCE, 'FENC', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, true, true, false, false, false, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_AVMINE, TXT_AVMINE, 'MINV', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, false, false, true, true, false, false, true, false, false, true, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_APMINE, TXT_APMINE, 'MINP', FACING_NONE, XYP_Coord(0, 0), REMAP_NONE, 0, 0, 0,
    false, false, false, false, true, true, false, false, true, false, false, true, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V01, TXT_CIV1, 'V01', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List0011, List1100],
  [STRUCT_V02, TXT_CIV2, 'V02', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List0011, List1100],
  [STRUCT_V03, TXT_CIV3, 'V03', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List0111, List1000],
  [STRUCT_V04, TXT_CIV4, 'V04', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List0011, List1100],
  [STRUCT_V05, TXT_CIV5, 'V05', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V06, TXT_CIV6, 'V06', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V07, TXT_CIV7, 'V07', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V08, TXT_CIV8, 'V08', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V09, TXT_CIV9, 'V09', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V10, TXT_CIV10, 'V10', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V11, TXT_CIV11, 'V11', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V12, TXT_CIV12, 'V12', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V13, TXT_CIV13, 'V13', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V14, TXT_CIV14, 'V14', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V15, TXT_CIV15, 'V15', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V16, TXT_CIV16, 'V16', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V17, TXT_CIV17, 'V17', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V18, TXT_CIV18, 'V18', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, true, true, true, true, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_PUMP, TXT_PUMP, 'V19', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, false, false, true, true, false, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V20, TXT_CIV20, 'V20', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, false, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List0011, List1100],
  [STRUCT_V21, TXT_CIV21, 'V21', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, false, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List1101, List0010],
  [STRUCT_V22, TXT_CIV22, 'V22', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, false, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V23, TXT_CIV23, 'V23', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, false, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V24, TXT_CIV24, 'V24', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List0011, List1100],
  [STRUCT_V25, TXT_CIV25, 'V25', FACING_S, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_22, null, List0111, List1000],
  [STRUCT_V26, TXT_CIV26, 'V26', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V27, TXT_CIV27, 'V27', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V28, TXT_CIV28, 'V28', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V29, TXT_CIV29, 'V29', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V30, TXT_CIV30, 'V30', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V31, TXT_CIV31, 'V31', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V32, TXT_CIV32, 'V32', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V33, TXT_CIV33, 'V33', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_V34, TXT_CIV34, 'V34', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V35, TXT_CIV35, 'V35', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V36, TXT_CIV36, 'V36', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_V37, TXT_CIV37, 'V37', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, true, false, true, true, false, true, false, false, RTTI_NONE, DIR_N, BSIZE_42, null, ListWestwood, OListWestwood],
  [STRUCT_BARREL, TXT_BARREL, 'BARL', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, true, false, true, true, true, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_BARREL3, TXT_BARREL, 'BRL3', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, true, false, true, true, false, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_QUEEN, TXT_NONE, 'QUEE', FACING_NONE, XYP_Coord(24, 47), REMAP_ALTERNATE, 0, 0, 0,
    false, true, true, false, false, false, true, true, false, false, false, true, RTTI_NONE, DIR_N, BSIZE_21, null, List11, null],
  [STRUCT_LARVA1, TXT_NONE, 'LAR1', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, true, false, true, true, true, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
  [STRUCT_LARVA2, TXT_NONE, 'LAR2', FACING_NONE, XYP_Coord(0, 0), REMAP_ALTERNATE, 0, 0, 0,
    false, false, true, false, true, true, true, true, true, false, false, false, RTTI_NONE, DIR_N, BSIZE_11, null, List1, null],
]

/** The animations of the buildings: type, state, first frame, number of frames, ticks for each frame. */
const _anims: readonly (readonly [type: number, stage: number, start: number, length: number, rate: number])[] = [
  [STRUCT_CHRONOSPHERE, BSTATE_IDLE, 0, 4, 3],
  [STRUCT_CHRONOSPHERE, BSTATE_ACTIVE, 4, 16, 3],
  [STRUCT_MSLO, BSTATE_IDLE, 0, 0, 0],
  [STRUCT_MSLO, BSTATE_ACTIVE, 0, 5, 2],
  [STRUCT_MSLO, BSTATE_AUX1, 4, 1, 0],
  [STRUCT_MSLO, BSTATE_AUX2, 5, 3, 2],
  [STRUCT_CAMOPILLBOX, BSTATE_ACTIVE, 0, 2, 1],
  [STRUCT_GAP, BSTATE_IDLE, 0, 32, 3],
  [STRUCT_AIRSTRIP, BSTATE_IDLE, 0, 0, 0],
  [STRUCT_AIRSTRIP, BSTATE_AUX1, 0, 8, 3],
  [STRUCT_BARRACKS, BSTATE_ACTIVE, 0, 10, 3],
  [STRUCT_BARRACKS, BSTATE_IDLE, 0, 10, 3],
  [STRUCT_TENT, BSTATE_ACTIVE, 0, 10, 3],
  [STRUCT_TENT, BSTATE_IDLE, 0, 10, 3],
  [STRUCT_QUEEN, BSTATE_IDLE, 0, 10, 3],
  [STRUCT_CONST, BSTATE_ACTIVE, 0, 26, 3],
  [STRUCT_FAKECONST, BSTATE_ACTIVE, 0, 26, 3],
  [STRUCT_HELIPAD, BSTATE_ACTIVE, 0, 7, 4],
  [STRUCT_HELIPAD, BSTATE_IDLE, 0, 0, 0],
  [STRUCT_HOSPITAL, BSTATE_IDLE, 0, 4, 3],
  [STRUCT_PUMP, BSTATE_IDLE, 0, 14, 4],
  [STRUCT_REPAIR, BSTATE_ACTIVE, 0, 7, 2],
  [STRUCT_REPAIR, BSTATE_IDLE, 0, 1, 0],
  [STRUCT_V20, BSTATE_IDLE, 0, 3, 3],
  [STRUCT_V21, BSTATE_IDLE, 0, 3, 3],
  [STRUCT_V22, BSTATE_IDLE, 0, 3, 3],
  [STRUCT_V23, BSTATE_IDLE, 0, 3, 3],
  [STRUCT_WEAP, BSTATE_ACTIVE, 0, 1, 0],
  [STRUCT_WEAP, BSTATE_IDLE, 0, 1, 0],
  [STRUCT_FAKEWEAP, BSTATE_ACTIVE, 0, 1, 0],
  [STRUCT_FAKEWEAP, BSTATE_IDLE, 0, 1, 0],
  [STRUCT_IRON_CURTAIN, BSTATE_ACTIVE, 0, 11, 3],
  [STRUCT_TESLA, BSTATE_ACTIVE, 0, 10, 2],
]

/** BuildingTypeClass::Occupy_List puts a list together here. The next call overwrites it, as in the C++. */
const _list: number[] = new Array(25).fill(0)
const _templap: readonly number[] = [REFRESH_EOL]

/** By BSizeType, in cells. */
const width = [1, 2, 1, 2, 2, 3, 3, 4, 5]
const height = [1, 1, 2, 2, 3, 2, 3, 2, 5]

/** The picture of a tesla coil's lightning. */
export let LightningShapes: Uint8Array | null = null

export class BuildingTypeClass extends TechnoTypeClass {
  /** The picture over the door of the weapons factory. */
  static WarFactoryOverlay: Uint8Array | null = null

  IsBase: boolean = false
  IsFake: boolean = false
  IsBibbed: boolean = false
  IsWall: boolean = false
  IsSimpleDamage: boolean = false
  IsCaptureable: boolean = false
  IsRegulated: boolean = false
  IsPowered: boolean = false
  IsUnsellable: boolean = false
  FoundationFace: number = 0
  Adjacent: number = 0
  ToBuild: number = 0
  ExitCoordinate: number = 0
  /** Null for a building that an object may leave on any side. */
  ExitList: readonly number[] | null = null
  Type: number = 0
  StartFace: number = 0
  Capacity: number = 0
  Power: number = 0
  Drain: number = 0
  Size: number = 0
  Anims: AnimControlType[] = Array.from({ length: BSTATE_COUNT }, () => new AnimControlType())
  OccupyList: readonly number[] | null = null
  OverlapList: readonly number[] | null = null
  BuildupData: Uint8Array | null = null

  /** C++ new: null when the heap is full. */
  static New(...args: Parameters<BuildingTypeClass['Construct_BuildingType']>): BuildingTypeClass | null {
    const object = BuildingTypes.Allocate()
    if (object === null) return null
    object.Construct_BuildingType(...args)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_BuildingType()
    BuildingTypes.Free(this)
  }

  Construct_BuildingType(
    type: number, name: number, ininame: string, foundation: number, exitpoint: number, remap: number, verticaloffset: number, primaryoffset: number, primarylateral: number,
    is_fake: boolean, is_regulated: boolean, is_nominal: boolean, is_wall: boolean, is_simpledamage: boolean, is_stealthy: boolean, is_selectable: boolean, is_legal_target: boolean,
    is_insignificant: boolean, is_theater: boolean, is_turret_equipped: boolean, is_remappable: boolean,
    tobuild: number, sframe: number, size: number, exitlist: readonly number[] | null, sizelist: readonly number[] | null, overlap: readonly number[] | null,
  ): void {
    this.Construct_TechnoType(
      RTTI_BUILDINGTYPE, type, name, ininame, remap, verticaloffset, primaryoffset, primarylateral, primaryoffset, primarylateral,
      is_nominal, is_stealthy, is_selectable, is_legal_target, is_insignificant, false, is_theater, is_turret_equipped, is_remappable, true,
      is_turret_equipped ? 32 : 1, SPEED_NONE,
    )
    this.IsBase = true
    this.IsFake = is_fake
    this.IsBibbed = false
    this.IsWall = is_wall
    this.IsSimpleDamage = is_simpledamage
    this.IsCaptureable = false
    this.IsRegulated = is_regulated
    this.IsPowered = false
    this.IsUnsellable = false
    this.FoundationFace = foundation
    this.Adjacent = 1
    this.ToBuild = tobuild
    this.ExitCoordinate = exitpoint
    this.ExitList = exitlist
    this.Type = type
    this.StartFace = sframe
    this.Capacity = 0
    this.Power = 0
    this.Drain = 0
    this.Size = size
    this.OccupyList = sizelist
    this.OverlapList = overlap
    this.BuildupData = null

    // BSTATE_FULL is left out. It keeps a count of 0.
    for (const state of [BSTATE_CONSTRUCTION, BSTATE_IDLE, BSTATE_ACTIVE, BSTATE_AUX1, BSTATE_AUX2]) this.Init_Anim(state, 0, 1, 0)
  }

  Destruct_BuildingType(): void {
    this.Destruct_TechnoType()
  }

  /** Makes all building types. To be called only once. */
  static Init_Heap(): void {
    for (const args of Types) BuildingTypeClass.New(...args)
  }

  /** Fetches the pictures of all building types and sets their animations. To be called only once. */
  static override One_Time(): void {
    for (let sindex: number = STRUCT_FIRST; sindex < STRUCT_COUNT; sindex++) {
      const building = BuildingTypeClass.As_Reference(sindex)

      /*
      **	Fetch the sidebar cameo image for this building.
      */
      if ((building.Level | 0) !== -1) {
        let buffer = `${building.Graphic_Name()}ICON`
        if (building.IsFake) {
          buffer = `${buffer.slice(0, 3)}F${buffer.slice(4)}`
        }
        building.CameoData = Retrieve(`${buffer}.SHP`)
      }

      /*
      **	Fetch the construction animation for this building.
      */
      const dataptr = Retrieve(`${building.Graphic_Name()}MAKE.SHP`)
      building.BuildupData = dataptr
      if (dataptr !== null) {
        let timedelay = 1
        const count = Get_Build_Frame_Count(dataptr)
        if (count > 0) {
          timedelay = (Int_Times_Fixed(TICKS_PER_MINUTE, Rule.BuildupTime) / count) | 0
        }
        building.Init_Anim(BSTATE_CONSTRUCTION, 0, count, timedelay)
      }

      /*
      **	Fetch the normal game shape for this building.
      */
      building.ImageData = Retrieve(`${building.Graphic_Name()}.SHP`)
    }

    // Try to load weap2.shp and tesla coil's lightning shapes
    BuildingTypeClass.WarFactoryOverlay = Retrieve('WEAP2.SHP')
    LightningShapes = Retrieve('LITNING.SHP')

    /*
    **	Install all the special animation sequences for the different building types.
    */
    for (const [type, stage, start, length, rate] of _anims) {
      BuildingTypeClass.As_Reference(type).Init_Anim(stage, start, length, rate)
    }
  }

  /** The number of the building type with this name in the INI files, or STRUCT_NONE. */
  static From_Name(name: string | null): number {
    if (name !== null) {
      for (let classid: number = STRUCT_FIRST; classid < STRUCT_COUNT; classid++) {
        if (BuildingTypeClass.As_Reference(classid).IniName.toLowerCase() === name.toLowerCase()) {
          return classid
        }
      }
    }
    return STRUCT_NONE
  }

  override Create_And_Place(cell: number, house: number): boolean {
    const ptr = BuildingClass.New(this.Type, house)
    if (ptr !== null) {
      return ptr.Unlimbo(Cell_Coord(cell), DIR_N)
    }
    return false
  }

  override Create_One_Of(house: HouseClass | null): ObjectClass | null {
    let htype: number = HOUSE_NEUTRAL
    if (house !== null) {
      htype = HouseTypes.Raw_Ptr(house.Class).House
    }
    return BuildingClass.New(this.Type, htype)
  }

  Init_Anim(state: number, start: number, count: number, rate: number): void {
    const anim = this.Anims[state]!
    anim.Start = start
    anim.Count = count
    anim.Rate = rate
  }

  /** Fetches the pictures that differ from theater to theater. */
  static Init(theater: number): void {
    if (theater !== G.LastTheater) {
      for (let sindex: number = STRUCT_FIRST; sindex < STRUCT_COUNT; sindex++) {
        const classptr = BuildingTypeClass.As_Reference(sindex)

        if (classptr.IsTheater) {
          const suffix = Theaters[theater]!.Suffix
          classptr.ImageData = Retrieve(`${classptr.Graphic_Name()}.${suffix}`)

          /*
          **	Buildup data is probably theater specific as well. Fetch a pointer to the
          **	data at this time as well.
          */
          classptr.BuildupData = Retrieve(`${classptr.Graphic_Name()}MAKE.${suffix}`)
          if (classptr.BuildupData !== null) {
            let timedelay = 1
            const count = Get_Build_Frame_Count(classptr.BuildupData)
            if (count !== 0) {
              timedelay = ((5 * TICKS_PER_SECOND) / count) | 0
            }
            classptr.Init_Anim(BSTATE_CONSTRUCTION, 0, count, timedelay)
          }
        }
      }
    }
  }

  /** In pixels, for the frame around a selected building and its health bar. */
  override Dimensions(width: Ref<number>, height: Ref<number>): void {
    width.Value = this.Width() * ICON_PIXEL_W
    width.Value -= (width.Value / 5) | 0
    height.Value = this.Height() * ICON_PIXEL_H
    height.Value -= (height.Value / 5) | 0
  }

  static As_Reference(type: number): BuildingTypeClass {
    return BuildingTypes.Ptr(type)
  }

  /** The cells that the building occupies. With `placement` also those of its bib, for asking whether it may be placed. */
  override Occupy_List(placement = false): readonly number[] {
    const bib: Ref<number> = { Value: SMUDGE_NONE }
    const cell: Ref<number> = { Value: 0 }

    if (placement && this.Bib_And_Offset(bib, cell)) {
      const smudge = SmudgeTypeClass.As_Reference(bib.Value)
      let dest = 0

      /*
      **	Copy the bib overlap list into the working buffer.
      */
      const src = smudge.Occupy_List()
      for (let index = 0; src[index] !== REFRESH_EOL; index++) {
        _list[dest++] = ((src[index]! + cell.Value) << 16) >> 16
      }

      /*
      **	Append the building occupy list to this working buffer.
      */
      if (this.OccupyList !== null) {
        for (let index = 0; this.OccupyList[index] !== REFRESH_EOL; index++) {
          _list[dest++] = this.OccupyList[index]!
        }
      }
      _list[dest] = REFRESH_EOL

      return _list
    }

    if (this.OccupyList !== null) {
      return this.OccupyList
    }

    return _templap
  }

  /** The cells that the picture of the building covers without occupying them. */
  override Overlap_List_Void(): readonly number[] {
    if (this.OverlapList !== null) {
      return this.OverlapList
    }

    return _templap
  }

  /** In cells. */
  Width(): number {
    return width[this.Size]!
  }

  /** In cells. */
  Height(bib = false): number {
    return height[this.Size]! + (bib && this.IsBibbed ? 1 : 0)
  }

  /** Which bib belongs to this building, if any. The place of the bib's upper left corner is added to `cell`. */
  Bib_And_Offset(bib: Ref<number>, cell: Ref<number>): boolean {
    bib.Value = SMUDGE_NONE

    if (this.IsBibbed) {
      switch (this.Width()) {
        case 2:
          bib.Value = SMUDGE_BIB3
          break

        case 3:
          bib.Value = SMUDGE_BIB2
          break

        case 4:
          bib.Value = SMUDGE_BIB1
          break

        default:
          bib.Value = SMUDGE_NONE
          break
      }

      /*
      **	Adjust the bib position for special buildings that have the bib as part
      **	of the building art itself.
      */
      if (bib.Value !== SMUDGE_NONE) {
        cell.Value = ((cell.Value + (this.Height() - 1) * MAP_CELL_W) << 16) >> 16
      }
    }
    return bib.Value !== SMUDGE_NONE
  }

  /** One pip for each 100 credits that the building can store, as far as they fit. */
  override Max_Pips(): number {
    const maxpips = ((this.Width() * ICON_PIXEL_W) / 4) | 0
    return Math.max(0, Math.min((this.Capacity / 100) | 0, maxpips))
  }

  /** The cost without the aircraft or the harvester that comes with the building. */
  override Raw_Cost(): number {
    let cost = super.Raw_Cost()

    if (this.Type === STRUCT_HELIPAD && !Rule.IsSeparate) {
      cost -= ((AircraftTypeClass.As_Reference(AIRCRAFT_HIND).Cost + AircraftTypeClass.As_Reference(AIRCRAFT_HIND).Cost) / 2) | 0
    }
    if (this.Type === STRUCT_REFINERY) {
      cost -= UnitTypeClass.As_Reference(UNIT_HARVESTER).Cost
    }
    return cost
  }

  override Cost_Of(): number {
    if (Rule.IsSeparate && this.Type === STRUCT_HELIPAD) {
      return this.Raw_Cost()
    }
    return super.Cost_Of()
  }

  /** Asks the objects that stand where the building shall go to move away. Returns whether there are any, so that the caller tries again later. */
  Flush_For_Placement(cell: number, house: HouseClass | null): boolean {
    let again = false
    if (cell > 0) {
      const list = this.Occupy_List(true)

      for (let index = 0; list[index] !== REFRESH_EOL; index++) {
        const newcell = ((cell + list[index]!) << 16) >> 16

        if (Map.In_Radar(newcell)) {
          const occupier = Map.Array[newcell]!.Cell_Techno()
          if (occupier !== null) {
            again = true
            if (Houses.Raw_Ptr(occupier.House).Is_Ally_House(house) && occupier.Is_Foot() && !Target_Legal((occupier as FootClass).NavCom)) {
              Map.Array[newcell]!.Incoming(0, true)
            }
          }
        }
      }
    }
    return again
  }

  override Read_INI(ini: CCINIClass): boolean {
    if (super.Read_INI(ini)) {
      this.Speed = ini.Get_Bool(this.Name(), 'WaterBound', this.Speed === SPEED_FLOAT) ? SPEED_FLOAT : SPEED_NONE
      this.Capacity = ini.Get_Int(this.Name(), 'Storage', this.Capacity)
      this.Adjacent = ini.Get_Int(this.Name(), 'Adjacent', this.Adjacent)
      this.IsCaptureable = ini.Get_Bool(this.Name(), 'Capturable', this.IsCaptureable)
      this.IsPowered = ini.Get_Bool(this.Name(), 'Powered', this.IsPowered)
      this.IsBibbed = ini.Get_Bool(this.Name(), 'Bib', this.IsBibbed)
      this.IsUnsellable = ini.Get_Bool(this.Name(), 'Unsellable', this.IsUnsellable)
      this.IsBase = ini.Get_Bool(this.Name(), 'BaseNormal', this.IsBase)
      this.Power = ini.Get_Int(this.Name(), 'Power', this.Power > 0 ? this.Power : -this.Drain | 0)
      if (this.Power < 0) {
        this.Drain = -this.Power
        this.Power = 0
      }
      return true
    }
    return false
  }

  /** Buildings lie in the upper left corner of a cell. */
  override Coord_Fixup(coord: number): number {
    return Coord_Whole(coord)
  }

  /** The number of the name's text. The C++ also gives the true name of a civilian building in the map editor. */
  override Full_Name(): number {
    if (Rule.IsNamed || this.Type < STRUCT_V01 || this.Type > STRUCT_V37) {
      return super.Full_Name()
    }
    return TXT_CIVILIAN_BUILDING
  }

  Get_Buildup_Data(): Uint8Array | null {
    return this.BuildupData
  }

  Is_Factory(): boolean {
    return this.ToBuild !== RTTI_NONE
  }
}
