# The judge

It runs a mission in the original and in the port, with the same seed and the same orders, and names the first tick, object and field in which they
differ, and the C++ function that writes that field.

## Set up

The judge needs the game's data (the MIX files), the C++ and a compiler: clang and the 32-bit libraries (`g++-multilib` on Ubuntu), CMake, Ninja.

```sh
git clone https://github.com/Daft-Freak/CnC_and_Red_Alert ../original-source
tools/original/build.sh ../original-source build/original native
tools/original/build.sh ../original-source build/original detail
export RA_DATA=/folder/with/the/mix/files
```

The game writes a few small files into that folder, so it has to be writable. It also reads `REDALERT.INI` there: with another `GameSpeed` than the
usual 3 the run is another one.

`build.sh` lists the other variants. `RA_ORIGINAL` names the folder with the builds, if it is not `build/original`. `native` is the reference.

## Use

```sh
node judge/run.ts                         # every mission, 5000 ticks, side by side
node judge/run.ts SCG01EA --ticks 500     # one
node judge/run.ts SCU02EA --orders judge/orders/SCU02EA-build.txt
node judge/run.ts --player 7 --ticks 12000     # orders by chance: the player with seed 7 plays each mission in the port, then both get his orders
node judge/run.ts --player 7 --skirmish random # and a skirmish on each map, against 1 to 7 computers
node judge/run.ts --out judge/results/port.json && node judge/table.ts    # the table in README.md
node judge/detail.ts SCG01EA 77           # what the original does in tick 77, function by function
node judge/detail.ts SCG01EA 77 UNIT 1    # and only to this vehicle
```

A run that crashes, stops early or cannot load is reported as `FAILED`, never as an agreement. `run.ts` can also hold the original against itself
(`--port native`), against its WASM build (`--port wasm`), or against a copy with a planted fault (`--port native --fault "77 draw"`).

## Files

| File | What |
|---|---|
| `format.ts` | The record that both sides write once per tick, and the file of orders |
| `port.ts` | Plays the port. Its `Engine` says what the engine has to export |
| `compare.ts` | Holds two records against each other |
| `plays/` | A player who watches the port play and gives orders by chance: `hands.ts` is his mouse and keyboard, `random.ts` what he does with them |
| `options.ts` | The command line that the original, the port and the players share |
| `original.ts` | Starts the programs and reads the original's log of a tick |
| `writers.ts` | Which C++ functions write which field, made by `find-writers.ts` from the original's logs |
| `../tools/original` | The changes to the C++: `changes.patch`, `judge.cpp` and a stand-in for SDL |

## What the original's build changes

No rule of the game. There is no window, no sound and no clock: time passes when the game asks for events. No menu, film or box with text opens. A
mission that is won or lost goes on until the last tick, since nobody is there to be asked.

The C++ is not quite the game of 1996, because today's compilers read it in another way than Watcom's did. The patch puts these places right:

- 16 calls draw two random numbers in one list of arguments, and C++ leaves the order open. Watcom took the last argument first.
- The numbers of triggers and teams have rubbish in their upper bits. Watcom's enums were one byte wide and cut it off (`Narrow` in `judge.h`).
- `VesselClass::Take_Damage` no longer overrode the one of its base class, so ships never sank.
- `ExitSub`, the cells where a submarine leaves its pen, has no end. What the search reads behind it is the next list, as in the original's own build.
- The speed of a projectile was one byte wide.
- A construction yard that packs up and finds no place for its vehicle pays its owner, whom its destructor had just cleared.
- An object without a mission reads what lies before an array, and teams of the computer write behind two others. Both now have a place of their own.

All builds of the patched source agree on every mission: 32 and 64 bits, clang and gcc, native and WASM.
