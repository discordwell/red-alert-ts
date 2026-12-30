# Red Alert in TypeScript

The engine of Command & Conquer: Red Alert (1996), translated into TypeScript from the C++ that Electronic Arts published, to run in a browser.

It is not made or supported by Electronic Arts. The C++ is under the GPL v3 with additional terms (`LICENSE.md`), and so is this. The game's data is not in this repository.

How to play it stands [below the table](#play-it).

## How far it is

Both campaigns and the ant missions are also won in one go, from the first mission to the names of the makers, with what each mission leaves to the next: 425,392 ticks for
the Allies, 301,531 for the Soviets, 85,991 against the ants. The original agrees in every one of them. What it shows between two missions is the same too, pixel by pixel.

<!-- judge/table.ts writes from here -->

How many ticks each mission runs exactly like the original, of 5000, without orders from the player (seed 1, difficulty 1). Behind it stand the first field that differs and the C++ function that writes it.

Whole missions: 0 in the older port, 46 of 46 in this one (2026-12-30).

With orders: 46 of 46 missions run 12000 ticks like the original while a player builds, moves, attacks and sells by chance.

Whole plays: 46 missions are won and 46 lost by orders kept in `judge/orders`. With the plays by mouse in `judge/clicks`, 106 of 106 agree with the original from the first tick to the last. The table says how many ticks each has.

Not compared in the older port, because its record does not hold it: AIRCRAFT.head, AIRCRAFT.path, AIRCRAFT.speed, AIRCRAFT.status, ANIM, BUILDING.cargo, BUILDING.cloak, BUILDING.limbo, BUILDING.stage, BUILDING.state, BUILDING.status, BULLET.limbo, BULLET.type, FACTORY.special, GAME.speed, HOUSE.aircraft, HOUSE.buildings, HOUSE.center, HOUSE.infantry, HOUSE.timer, HOUSE.units, HOUSE.vessels, INFANTRY.speed, INFANTRY.status, INFANTRY.turn, TERRAIN.limbo, TERRAIN.stage, UNIT.status, VESSEL.status.

| Mission | Older port: first difference | Older port: the game takes another course at | This port | With orders | A won play | A lost play |
|---|---|---|---|---|---|---|
| SCA01EA | - | - | **all 5000** | **all 12000** | **all 27742** | **all 7894** |
| SCA02EA | - | - | **all 5000** | **all 12000** | **all 49243** | **all 34349** |
| SCA03EA | - | - | **all 5000** | **all 12000** | **all 25585** | **all 5590** |
| SCA04EA | - | - | **all 5000** | **all 12000** | **all 11608** | **all 9723** |
| SCG01EA | differs at loading: TERRAIN.strength | 247 | **all 5000** | **all 12000** | **all 1814** | **all 1317** |
| SCG02EA | differs at loading: TERRAIN.strength | 1076 | **all 5000** | **all 12000** | **all 7408** | **all 5209** |
| SCG03EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** | **all 12000** | **all 5054** | **all 1266** |
| SCG03EB | differs at loading: TERRAIN.strength | all 5000 | **all 5000** | **all 12000** | **all 3578** | **all 1892** |
| SCG04EA | differs at loading: TERRAIN.strength | 352 | **all 5000** | **all 12000** | **all 37489** | **all 16008** |
| SCG05EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** | **all 12000** | **all 43331** | **all 2078** |
| SCG05EB | differs at loading: TERRAIN.strength | 2341 | **all 5000** | **all 12000** | **all 40328** | **all 3180** |
| SCG05EC | does not run | - | **all 5000** | **all 12000** | **all 37302** | **all 2893** |
| SCG06EA | differs at loading: TERRAIN.strength | 3333 | **all 5000** | **all 12000** | **all 31713** | **all 4125** |
| SCG06EB | differs at loading: TERRAIN.strength | all 5000 | **all 5000** | **all 12000** | **all 69801** | **all 10782** |
| SCG07EA | differs at loading: TERRAIN.strength | 310 | **all 5000** | **all 12000** | **all 47114** | **all 18123** |
| SCG08EA | differs at loading: TERRAIN.strength | 739 | **all 5000** | **all 12000** | **all 40526** | **all 10186** |
| SCG08EB | differs at loading: TERRAIN.strength | 806 | **all 5000** | **all 12000** | **all 40616** | **all 6340** |
| SCG09EA | differs at loading: TERRAIN.strength | 1953 | **all 5000** | **all 12000** | **all 10649** | **all 15173** |
| SCG09EB | differs at loading: TERRAIN.strength | 1904 | **all 5000** | **all 12000** | **all 12977** | **all 17136** |
| SCG10EA | differs at loading: TERRAIN.strength | 4395 | **all 5000** | **all 12000** | **all 26878** | **all 20497** |
| SCG10EB | 33: INFANTRY.timer, `MissionClass::Commence` | 2754 | **all 5000** | **all 12000** | **all 33935** | **all 8742** |
| SCG11EA | differs at loading: TERRAIN.order | 4128 | **all 5000** | **all 12000** | **all 114251** | **all 25328** |
| SCG11EB | differs at loading: TERRAIN.order | 4114 | **all 5000** | **all 12000** | **all 78921** | **all 18765** |
| SCG12EA | differs at loading: TERRAIN.strength | 32 | **all 5000** | **all 12000** | **all 27321** | **all 10045** |
| SCG13EA | 112: INFANTRY.path, `InfantryClass::Movement_AI` | all 5000 | **all 5000** | **all 12000** | **all 24513** | **all 10927** |
| SCG14EA | differs at loading: TERRAIN.strength | 127 | **all 5000** | **all 12000** | **all 43740** | **all 13746** |
| SCU01EA | differs at loading: HOUSE.blockage | 103 | **all 5000** | **all 12000** | **all 1795** | **all 3393** |
| SCU02EA | differs at loading: TERRAIN.strength | 208 | **all 5000** | **all 12000** | **all 10082** | **all 13568** |
| SCU02EB | differs at loading: TERRAIN.strength | 587 | **all 5000** | **all 12000** | **all 8157** | **all 7404** |
| SCU03EA | differs at loading: TERRAIN.strength | 180 | **all 5000** | **all 12000** | **all 627** | **all 974** |
| SCU04EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** | **all 12000** | **all 28642** | **all 5274** |
| SCU04EB | differs at loading: TERRAIN.strength | 1348 | **all 5000** | **all 12000** | **all 28703** | **all 20651** |
| SCU05EA | differs at loading: TERRAIN.strength | 2568 | **all 5000** | **all 12000** | **all 32866** | **all 33062** |
| SCU06EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** | **all 12000** | **all 26759** | **all 13026** |
| SCU06EB | differs at loading: TERRAIN.strength | 522 | **all 5000** | **all 12000** | **all 43112** | **all 16492** |
| SCU07EA | differs at loading: CELL.visible | 63 | **all 5000** | **all 12000** | **all 8593** | **all 4296** |
| SCU08EA | differs at loading: TERRAIN.strength | 2840 | **all 5000** | **all 12000** | **all 43748** | **all 18233** |
| SCU08EB | differs at loading: TERRAIN.strength | 1310 | **all 5000** | **all 12000** | **all 18881** | **all 9925** |
| SCU09EA | differs at loading: TERRAIN.strength | 521 | **all 5000** | **all 12000** | **all 670** | **all 7482** |
| SCU10EA | differs at loading: TERRAIN.strength | 432 | **all 5000** | **all 12000** | **all 26641** | **all 4504** |
| SCU11EA | differs at loading: TERRAIN.order | 2590 | **all 5000** | **all 12000** | **all 38500** | **all 6709** |
| SCU11EB | differs at loading: TERRAIN.strength | 1924 | **all 5000** | **all 12000** | **all 40101** | **all 18303** |
| SCU12EA | differs at loading: TERRAIN.strength | 145 | **all 5000** | **all 12000** | **all 63793** | **all 25882** |
| SCU13EA | differs at loading: TERRAIN.strength | 3026 | **all 5000** | **all 12000** | **all 60835** | **all 8371** |
| SCU13EB | differs at loading: TERRAIN.strength | 1650 | **all 5000** | **all 12000** | **all 17467** | **all 22484** |
| SCU14EA | differs at loading: TERRAIN.strength | 343 | **all 5000** | **all 12000** | **all 38625** | **all 24565** |

<!-- to here -->

## Play it

You need Node 24, pnpm, and the game's files from a copy of your own: `REDALERT.MIX` and `MAIN.MIX` of the disc, or the MIX files that these contain.

```sh
pnpm install
node tools/page.ts --serve 8000    # then open http://localhost:8000/ and choose the files
```

The files stay in your browser. With `--data FOLDER` the page takes them from a folder of this machine, such as the disc itself. `node tools/page.ts` writes the page into `dist/`, for any web server. `--files ADDRESS` lets it take the game's files from an address; for `MAIN.MIX` and `MOVIES1.MIX` that server has to answer requests for a part of a file.
It runs in Chrome, Firefox and Safari from 2023 or later. Safari deletes what a page has kept, files and games, after seven days of use without a visit to it; a game that is saved to a file stays.
Music needs `SCORES.MIX`, which `MAIN.MIX` contains.

The films are in the `MAIN.MIX` of each disc, or in `MOVIES1.MIX` and `MOVIES2.MIX`. Give the page both discs, at once or one after the other (`Files` in the menu), or only one, or none: a film that is not there is passed over. They stay on your disk, 400 MB for each disc, and the page reads each while it plays. Chrome finds them again at the next start and asks you first. In Firefox and Safari choose them again, or let the browser keep a copy: the box in which you choose the files has a button for it.

The films play where they did in 1996: one at the start, the introduction from the menu, those of a mission before and after it, one in the middle of Allied mission 10, and one before the names at the end of a campaign. The briefing of a mission is then a film. The options show it again, or its text. A browser lets no page make a sound before the first click, so a box with one button may come before the film at the start.

Games are saved in the browser or to a file, from the options. A game of an older version of the page goes on in a newer one. The page also saves by itself, where nobody sees more than a short pause: when a mission begins, when the options are open, when the tab is hidden or closed, and every two minutes in play, or every six where it takes more than a twentieth of a second.

The mouse and the keys do what they did in 1996, and `REDALERT.INI` of an installed game brings its own keys along:

| Key | What it does |
|---|---|
| Escape, space | Options. The game stands still. In Firefox and Safari Escape also ends the full screen |
| Escape in a film | Ends it |
| Ctrl and 1 to 0; the number; with shift; with alt | Makes a group; selects it; adds it to the selection; selects and shows it |
| Ctrl and click; alt and click | Fires at anything; moves there, also onto something |
| S, G, X, F | Stop, guard the area, scatter, keep formation |
| N, B, E, H | Next one, previous one, all in view, home |
| T, Y, U | Repair, sell, map |
| Up, down | Moves the sidebar |
| Ctrl and F9 to F12; the key | Remembers a place; goes there. On a Mac with fn, and F11 may belong to the system |
| Right click | Lets go of whatever is selected or about to be placed |

The options also offer what the game of 1996 had not. All of it is off until you switch it on, and none changes a rule of the game: the arrow keys scroll the map, the wheel moves the column of the sidebar under the pointer, the mouse stays in the window (for a second screen; Escape frees it and opens the options), the game pauses while another window is in use, and films lose the black lines that the original leaves between theirs.

## Judge it

The table is made by a tool that runs the original and the port side by side and compares all objects, houses, triggers and random numbers after each tick. To repeat it on Linux, with clang, cmake, ninja and the 32-bit C++ libraries:

```sh
git clone https://github.com/Daft-Freak/CnC_and_Red_Alert build/fork && git -C build/fork checkout b181326e2b4228ca57c93e03a0c9db9c6d0bf70f
tools/original/build.sh build/fork build/original native
node tools/data.ts ADDRESS    # or put the MIX files of your own copy into data/
node judge/run.ts             # every mission; judge/run.ts says what else it can do
```
