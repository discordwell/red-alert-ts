# Red Alert in TypeScript

The engine of Command & Conquer: Red Alert (1996), translated into TypeScript from the C++ that Electronic Arts published, to run in a browser.

It is not made or supported by Electronic Arts. The C++ is under the GPL v3 with additional terms (`LICENSE.md`), and so is this. The game's data is not in this repository.

## How far it is

<!-- judge/table.ts writes from here -->

How many ticks each mission runs exactly like the original, of 5000, without orders from the player (seed 1, difficulty 1). Behind it stand the first field that differs and the C++ function that writes it.

Whole missions: 0 in the older port, 42 of 42 in this one (2026-12-30).

Not compared in the older port, because its record does not hold it: AIRCRAFT.head, AIRCRAFT.path, AIRCRAFT.speed, AIRCRAFT.status, ANIM, BUILDING.cargo, BUILDING.cloak, BUILDING.limbo, BUILDING.stage, BUILDING.state, BUILDING.status, BULLET.limbo, BULLET.type, FACTORY.special, GAME.speed, HOUSE.aircraft, HOUSE.buildings, HOUSE.center, HOUSE.infantry, HOUSE.timer, HOUSE.units, HOUSE.vessels, INFANTRY.speed, INFANTRY.status, INFANTRY.turn, TERRAIN.limbo, TERRAIN.stage, UNIT.status, VESSEL.status.

| Mission | Older port: first difference | Older port: the game takes another course at | This port |
|---|---|---|---|
| SCG01EA | differs at loading: TERRAIN.strength | 247 | **all 5000** |
| SCG02EA | differs at loading: TERRAIN.strength | 1076 | **all 5000** |
| SCG03EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** |
| SCG03EB | differs at loading: TERRAIN.strength | all 5000 | **all 5000** |
| SCG04EA | differs at loading: TERRAIN.strength | 352 | **all 5000** |
| SCG05EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** |
| SCG05EB | differs at loading: TERRAIN.strength | 2341 | **all 5000** |
| SCG05EC | does not run | - | **all 5000** |
| SCG06EA | differs at loading: TERRAIN.strength | 3333 | **all 5000** |
| SCG06EB | differs at loading: TERRAIN.strength | all 5000 | **all 5000** |
| SCG07EA | differs at loading: TERRAIN.strength | 310 | **all 5000** |
| SCG08EA | differs at loading: TERRAIN.strength | 739 | **all 5000** |
| SCG08EB | differs at loading: TERRAIN.strength | 806 | **all 5000** |
| SCG09EA | differs at loading: TERRAIN.strength | 1953 | **all 5000** |
| SCG09EB | differs at loading: TERRAIN.strength | 1904 | **all 5000** |
| SCG10EA | differs at loading: TERRAIN.strength | 4395 | **all 5000** |
| SCG10EB | 33: INFANTRY.timer, `MissionClass::Commence` | 2754 | **all 5000** |
| SCG11EA | differs at loading: TERRAIN.order | 4128 | **all 5000** |
| SCG11EB | differs at loading: TERRAIN.order | 4114 | **all 5000** |
| SCG12EA | differs at loading: TERRAIN.strength | 32 | **all 5000** |
| SCG13EA | 112: INFANTRY.path, `InfantryClass::Movement_AI` | all 5000 | **all 5000** |
| SCG14EA | differs at loading: TERRAIN.strength | 127 | **all 5000** |
| SCU01EA | differs at loading: HOUSE.blockage | 103 | **all 5000** |
| SCU02EA | differs at loading: TERRAIN.strength | 208 | **all 5000** |
| SCU02EB | differs at loading: TERRAIN.strength | 587 | **all 5000** |
| SCU03EA | differs at loading: TERRAIN.strength | 180 | **all 5000** |
| SCU04EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** |
| SCU04EB | differs at loading: TERRAIN.strength | 1348 | **all 5000** |
| SCU05EA | differs at loading: TERRAIN.strength | 2568 | **all 5000** |
| SCU06EA | differs at loading: TERRAIN.strength | all 5000 | **all 5000** |
| SCU06EB | differs at loading: TERRAIN.strength | 522 | **all 5000** |
| SCU07EA | differs at loading: CELL.visible | 63 | **all 5000** |
| SCU08EA | differs at loading: TERRAIN.strength | 2840 | **all 5000** |
| SCU08EB | differs at loading: TERRAIN.strength | 1310 | **all 5000** |
| SCU09EA | differs at loading: TERRAIN.strength | 521 | **all 5000** |
| SCU10EA | differs at loading: TERRAIN.strength | 432 | **all 5000** |
| SCU11EA | differs at loading: TERRAIN.order | 2590 | **all 5000** |
| SCU11EB | differs at loading: TERRAIN.strength | 1924 | **all 5000** |
| SCU12EA | differs at loading: TERRAIN.strength | 145 | **all 5000** |
| SCU13EA | differs at loading: TERRAIN.strength | 3026 | **all 5000** |
| SCU13EB | differs at loading: TERRAIN.strength | 1650 | **all 5000** |
| SCU14EA | differs at loading: TERRAIN.strength | 343 | **all 5000** |

<!-- to here -->
