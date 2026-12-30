// Shows a part of the map as text, and who is on it.

import * as ra from '../../src/engine/all.ts'
import { all, cellOf, isBuilding, nameOf, type Player } from './player.ts'

const { Map: map } = ra

function ground(cell: ra.CellClass): string {
  const land = cell.Land_Type()
  if (cell.Zones[ra.MZONE_NORMAL]) return land === ra.LAND_TIBERIUM ? '$' : land === ra.LAND_ROAD ? '=' : '.'
  return cell.Zones[ra.MZONE_WATER] ? '~' : land === ra.LAND_WALL ? '+' : cell.Cell_Terrain() ? '^' : ' '
}

/**
 * The player's are in capitals: B or b a building, T or t one that shoots, I i men, D d dogs, U u vehicles, S s ships, A a aircraft. The ground: . free, = road,
 * $ ore, + wall, ^ tree, ~ water. Whom a target or a way leads somewhere has -> behind him.
 */
export function look(player: Player, [x0 = map.MapCellX, y0 = map.MapCellY, x1 = map.MapCellX + map.MapCellWidth - 1, y1 = map.MapCellY + map.MapCellHeight - 1]: number[]): void {
  const signs = new Map<number, string>()
  const lists: string[] = []
  const heaps = { b: ra.Buildings, u: ra.Units, i: ra.Infantry, s: ra.Vessels, a: ra.Aircraft } as unknown as Record<string, ra.TFixedIHeapClass<ra.TechnoClass>>
  for (const [letter, heap] of Object.entries(heaps)) {
    const found = all(heap)
    for (const object of found) {
      const small = nameOf(object) === 'DOG' ? 'd' : isBuilding(object) && object.Is_Weapon_Equipped() ? 't' : letter
      const sign = player.mine(object) ? small.toUpperCase() : small
      if (!isBuilding(object)) signs.set(cellOf(object), sign)
      else for (const offset of object.Occupy_List()) {
        if (offset === ra.REFRESH_EOL) break
        signs.set(ra.Coord_Cell(object.Coord) + offset, sign)
      }
    }
    const where = (cell: number) => `${ra.Cell_X(cell)},${ra.Cell_Y(cell)}`
    const inside = found.filter((o) => ra.Cell_X(cellOf(o)) >= x0 && ra.Cell_X(cellOf(o)) <= x1 && ra.Cell_Y(cellOf(o)) >= y0 && ra.Cell_Y(cellOf(o)) <= y1)
    for (const house of ra.Houses.ActivePointers) {
      const own = inside.filter((o) => ra.Houses.Raw_Ptr(o.House) === house)
      if (own.length > 0) lists.push(`${ra.HouseTypes.Raw_Ptr(house.Class).IniName} ${own.map((o) => {
        const to = isBuilding(o) ? 0 : (o as ra.FootClass).NavCom || o.TarCom
        return `${nameOf(o)}:${heap.ID(o)}@${where(cellOf(o))} ${o.Strength}${to ? `->${where(ra.As_Cell(to))}` : ''}`
      }).join(', ')}`)
    }
  }
  console.log(`    ${Array.from({ length: x1 - x0 + 1 }, (_, i) => ((x0 + i) % 10 === 0 ? String((x0 + i) / 10).at(-1) : ' ')).join('')}`)
  for (let y = y0; y <= y1; y++) {
    const line = Array.from({ length: x1 - x0 + 1 }, (_, i) => signs.get(ra.XY_Cell(x0 + i, y)) ?? ground(map.Array[ra.XY_Cell(x0 + i, y)]!))
    console.log(String(y).padStart(3), line.join(''))
  }
  console.log(lists.join('\n'))
}
