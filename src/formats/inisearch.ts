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

// Translated to TypeScript and changed: SEARCH.H.

/** The binary search of the C library. `compare` says on which side of the element at `index` the wanted one lies. Returns -1 for none. */
export function bsearch(count: number, compare: (index: number) => number): number {
  let low = 0
  let high = count
  while (low < high) {
    const index = (low + high) >> 1
    const side = compare(index)
    if (side === 0) return index
    if (side < 0) high = index
    else low = index + 1
  }
  return -1
}

/**
 * Finds data by a number. Several elements may have the same number. Which of them is found then depends on the order in which they were
 * added, on the sorting, which keeps the order of equal ones as glibc's qsort does, and on the element that was found last.
 */
export class IndexClass<T> {
  private IndexTable: { ID: number; Data: T }[] = []
  private IsSorted = false
  /** The place of the element that was found last, or -1. */
  private Archive = -1
  /** The room in the original's table. When it is used up, the table moves and the last found element is forgotten. */
  private IndexSize = 0

  Clear(): void {
    this.IndexTable = []
    this.IndexSize = 0
    this.IsSorted = false
    this.Archive = -1
  }

  Count(): number {
    return this.IndexTable.length
  }

  Is_Present(id: number): boolean {
    if (this.IndexTable[this.Archive]?.ID === id) return true
    const index = this.Search_For_Node(id)
    if (index === -1) return false
    this.Archive = index
    return true
  }

  Fetch_Index(id: number): T | null {
    return this.Is_Present(id) ? this.IndexTable[this.Archive]!.Data : null
  }

  Add_Index(id: number, data: T): void {
    if (this.IndexTable.length + 1 > this.IndexSize) {
      this.IndexSize = this.IndexSize === 0 ? 10 : this.IndexSize * 2
      this.Archive = -1
    }
    this.IndexTable.push({ ID: id, Data: data })
    this.IsSorted = false
  }

  Remove_Index(id: number): boolean {
    const found = this.IndexTable.findIndex((node) => node.ID === id)
    if (found === -1) return false
    this.IndexTable.splice(found, 1)
    this.Archive = -1
    return true
  }

  private Search_For_Node(id: number): number {
    if (!this.IsSorted) {
      this.IndexTable.sort((a, b) => a.ID - b.ID)
      this.Archive = -1
      this.IsSorted = true
    }
    return bsearch(this.IndexTable.length, (index) => id - this.IndexTable[index]!.ID)
  }
}
