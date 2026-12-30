# How the C++ is translated

The source is `https://github.com/Daft-Freak/CnC_and_Red_Alert` at `b181326e2b4228ca57c93e03a0c9db9c6d0bf70f`. Where that fork rewrote
assembly, Electronic Arts' first release (`https://github.com/electronicarts/CnC_Red_Alert`) decides.

- One C++ file becomes one TypeScript file of the same name: `RA/drive.cpp` becomes `src/engine/drive.ts`.
- Classes, functions, fields and constants keep their C++ names. Statements keep their order, above all calls that draw a random number.
- Each file starts with the original's copyright and GPL notice, and a line that says it was translated to TypeScript and changed.
- `int` and `long` are 32 bits wide and wrap (`| 0`, `Math.imul`). Division truncates toward zero. `char`, `short` and bit fields keep their widths.
- The engine runs in Node without a browser. It reads no clock, no `Math.random` and no DOM. Drawing, sound and input read its state or queue orders.
- No special case for a mission, a tick or an object. A difference from the original has a cause in the translation.
- Node runs the files as they are, so only TypeScript that can be stripped: no `enum`, no `namespace`, no parameter properties. Imports end in `.ts`.
- The game's data is never committed. Tools find it in the folder named by `RA_DATA`, or in `data/`.

Folders: `src/engine` the game, `src/formats` the file formats, `src/browser` drawing, sound and input, `judge` the comparison with the original.

## Objects and memory

- `src/engine/defines.ts` holds every enum of `DEFINES.H`. `node tools/enums.ts <C++ folder>` writes it. Do not edit it by hand.
- An object lives at a fixed place in the heap of its class (`src/engine/heap.ts`), and its `ID` is that place. The first free place is given out again, and
  `ActivePointers` keeps the order of allocation. All loops of the game run over that order.
- A place keeps one JavaScript object for good. `Allocate` blanks it, as `memset` does. So an old pointer to a freed object sees the new one, as in the original.
- `new InfantryClass(...)` in the C++ becomes: allocate, stop at `null`, set `IsActive`, then run the constructor's body as a method. `delete` runs the destructor's body,
  clears `IsActive` and frees the place.
- A `CCPtr` is a heap place kept as a number, with -1 for none, and is resolved through the heap at each use. A plain pointer is a reference or `null`.
- A `TARGET` is the packed 32-bit number of the original: kind in the upper 8 bits, value in the lower 24.
- Bit fields of one bit are booleans.
- The original writes past the end of some arrays and works with what lies behind them. `HouseClass::BQuantity` is three places too short, for example. Keep the effect, and say so in a comment.
- The C++ leaves open in which order the arguments of a call are evaluated, and 16 calls draw two random numbers in one argument list. Watcom, which built the original, evaluates
  the last argument first. So does the port: draw for the last argument, then for the one before it, each into a `const`. JavaScript by itself would go from left to right.
- `DirType` is an unsigned 8-bit number: a direction wraps at 256 wherever it is stored.

- `new X(..., Random_Pick(...))` asks the heap for a place first. On a full heap the arguments are not evaluated, so nothing is drawn. Allocate, stop at `null`, and only then draw.
- Watcom made an enum as narrow as its values allow, one byte for most and two for `VocType`. The missions rely on it: `Data` of a trigger or a team mission holds rubbish in its upper bits.
  Narrow the value by its kind when it is read: -252 is special weapon 4.
- `docs/source-map.md` lists more traps, the order of one tick, and every place that draws a random number. Read its first two chapters before translating.

## Files and names

- A file that the source map marks as both becomes `src/engine/X.ts` for what decides the game and `src/browser/X.ts` for what only shows it.

- `new InfantryClass(type, house)` is `InfantryClass.New(type, house)`, and `delete p` is `p.Delete()`. A constructor is `Construct_Techno(rtti, id, house)` and calls its base's first; a
  destructor is `Destruct_Techno()` and calls its base's last. The class is in the name because the parameters differ between base and heir.
- `Map[cell]` is `Map.Array[cell]!`, and `Map[coord]` is `Map.Array[Coord_Cell(coord)]!`.
- An order is made by one of the functions `EventClass_...` of `event.ts` and goes in with `OutList.Add(...)`.
- Every engine file imports from `src/engine/all.ts` and from nowhere else in the engine. `all.ts` lists each class behind its base, since the classes refer to each other in circles.
- A function without a translation throws `Untranslated` with its C++ name. Translating means replacing that line.
- A C++ name with several signatures has the types of its parameters as an ending: `What_Action_Object`, `What_Action_Cell`.
- A parameter that the C++ takes by reference and writes to is a `Ref`: `damage.Value`.
- Where a class has several bases, the first is the base and the others are members: `Flasher`, `Stage`, `Cargo`, `Door`, `Fly`, `Fuse`.
- A field that hides one of the base class has the class as an ending: `IsToRedraw_Radar`.
- Saving, loading and the debug dumps copy raw memory in the C++ and have no function in the classes. Saved games have one mechanism for all of them,
  `src/engine/saveload.ts`: it walks what `all.ts` exports. So a new field is saved by itself. State belongs into a field, a static field or an exported object, not into a variable
  that a file keeps to itself: a test looks for those.
- Globals are in `src/engine/globals.ts`. Heaps and single objects are constants (`Infantry`, `Map`, `Scen`); plain variables are fields of `G` (`G.PlayerPtr`, `G.GameActive`).
- A `COORDINATE` is kept as a signed 32-bit number. Where the C++ compares two of them, compare `a >>> 0` with `b >>> 0`.
