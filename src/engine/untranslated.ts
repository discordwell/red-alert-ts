/** Thrown by a function of the original that has no translation yet. The judge reports its name. */
export class Untranslated extends Error {
  constructor(name: string) {
    super(`not translated yet: ${name}`)
    this.name = 'Untranslated'
  }
}

/** A parameter that the C++ passes by reference and writes to. */
export type Ref<T> = { Value: T }

/** A place in the heap of a class, or -1 for no object. */
export type CCPtr = number

/** PathType of DEFINES.H. Command and Overlap belong to whoever asks for the path. */
export class PathType {
  Start = 0
  Cost = 0
  Length = 0
  Command: Int32Array | null = null
  Overlap: Uint32Array | null = null
  LastOverlap = 0
  LastFixup = 0
}

/** DoInfoStruct of DEFINES.H: where the frames of an infantry action lie. */
export class DoInfoStruct {
  Frame = 0
  Count = 0
  Jump = 0
}

/** BuildingTypeClass::AnimControlType of TYPE.H. */
export class AnimControlType {
  Start = 0
  Count = 0
  Rate = 0
}

/** SidebarClass::StripClass::BuildType of SIDEBAR.H. */
export class BuildType {
  BuildableID = 0
  BuildableType = 0
  Factory = 0
}

/** The unnamed structure behind HouseClass::ZoneInfo of HOUSE.H. */
export class ZoneInfoType {
  AirDefense = 0
  ArmorDefense = 0
  InfantryDefense = 0
}
