# Map of the C++

What each file of the original holds, in which order a tick calls it, and how the translation is split. The source is the commit named in `translating.md`.

`tools/source-map.ts` reads the C++ with clang and fills in everything that can be derived: lines, functions, classes, who uses whom, the draws of random numbers. The rest was written by hand after reading the code. To run it again:

    RA_SOURCE=<the C++> RA_BUILD=<its ninja build folder> node tools/source-map.ts

It takes about 20 seconds on eight threads. It keeps what is written by hand and names every file that is missing from a table.

## Traps

These are places where a straightforward translation goes wrong. Each was checked in the C++, and those marked with a compiler were checked in its output.

1. **Order of arguments.** 16 calls draw two or three random numbers in one list of arguments. C++ leaves the order open. GCC, which builds the native original, evaluates the arguments from right to left; clang, which builds the WASM original, from left to right (checked in the output of GCC 13 and clang 18). The original's own compiler went from right to left, as Open Watcom still does. JavaScript goes from left to right. So these calls need their draws taken out in front, the one for the last argument first. They are listed under "Two draws in one call". An unchanged WASM build of the original parts ways with the native one there.
2. **Ships move at half speed.** `DriveClass::While_Moving` halves the speed when `((UnitClass *)this)->Flagged != HOUSE_NONE`, and does not check that `this` is a vehicle. In a `VesselClass` that byte (offset 636 in both, checked with clang) holds `IsToSelfRepair` and `IsSelfRepairing`. It is 0 to 3 and never `HOUSE_NONE`, which is -1. So the halving applies to every ship. It is the only such cast without a check that a search of the engine's files found.
3. **The ground layer is part of the game.** A search over the whole map in `TechnoClass::Greatest_Threat` goes through `Map.Layer[LAYER_GROUND]` and takes the first of equally good targets. The chronal vortex, crates and `All_To_Look` go through it too. Its order comes from `Sort_Y` and from one bubble step per tick, so both belong to the engine.
4. **The sidebar gives orders.** When the player's vehicle, ship, aircraft or infantry is finished, it leaves the factory because `SidebarClass::StripClass::AI` adds a `PLACE` event. That runs inside `Map.Input`, not inside `Logic.AI`. A build of the original without `Map.Input` never lets these out. `HouseClass::Abandon_Production` also goes through the sidebar to reach the factory.
5. **Pictures set times.** The number of frames in a SHP file decides how long an animation lasts (`AnimTypeClass::Stages` starts as -1), how fast a building goes up (`BuildupTime` divided by the frames of its `MAKE` picture), and when a felled tree is gone. The engine needs the frame counts, not the pictures.
6. **The speed setting changes the game.** `OptionsClass::Normalize_Delay` scales by `Options.GameSpeed` the rates of buildings under construction or idle, of idle infantry, of vehicles with an animated picture, and of animations marked `IsNormalized` (3 unless REDALERT.INI says otherwise). Both sides of a comparison need the same setting.
7. **Lists change while they are walked.** The loops in `LogicClass::AI` each correct their index in their own way, and `Teams` not at all: when a team ends itself, the next team misses that tick. In `HouseClass::AI`, a house trigger that removes itself at index 0 makes the next one wait a tick. Keep the index arithmetic as it is.
8. **Timers are not counted down.** `CDTimerClass<FrameTimerClass>` stores the frame at which it was set and compares it with `Frame`. All timers move together at `Frame++`, near the end of `Main_Loop`.
9. **A draw is not always one step.** `RandomClass::operator()(min, max)` draws again while the value is too large for the range, and does not draw at all when `min == max`.
10. **Fields that a constructor leaves out are 0.** `FixedIHeapClass::Allocate` clears the slot first. Slots are reused, lowest free number first, while the active list keeps the order of creation.
11. **`long` is 64 bits in the native original** and 32 in the WASM one and in the first release. It shows where bit 31 counts: `HouseClass::Can_Build` puts `Prerequisite` into an `int`, so the player can never build a type that needs a tesla coil (`1L << STRUCT_TESLA`, bit 31) in the native original. RULES.INI and the missions name no such type; the rules of Aftermath may. The sets of units per house are safe: 22 vehicles, 26 infantry, 7 aircraft, 7 ships, and `Recalc_Attributes` leaves out buildings from number 32 on.
12. **A full heap draws nothing.** `new AnimClass(...)` first asks the heap for a slot. If there is none, the arguments are not evaluated, so their random numbers are not drawn (checked with GCC, clang and Open Watcom). A translation that evaluates the arguments first draws too often. It concerns `anim.cpp` 955, 987, 989, 992, 998; `building.cpp` 1265, 1267, 1269, 1272, 1401, 1407, 1411, 1424, 1734, 1745, 1747; `cell.cpp` 2973; `combat.cpp` 421.
13. **Two special weapons look at the mouse.** `HouseClass::Place_Special_Blast` picks the target of the iron curtain and of the chronosphere with `Cell_Techno(x, y)`, where `x` and `y` are the pixels of the last click (`Keyboard->MouseQX`, `MouseQY`) minus `Map.TacPixelX`, `TacPixelY`. The order itself carries only the cell. With several objects in the cell, the click decides which one is taken. The computer never uses these two. Both sides of a comparison need the same values. Before the first click `MouseQX` and `MouseQY` are 0.
14. **An object can be gone when its own function comes back.** A vehicle or a ship sets out as soon as it gets a destination: `Assign_Destination`, `Scatter`, `Handle_Navigation_List`, `Enter_Idle_Mode` and `Force_Track` all lead to `Start_Driver`, and a crate in the first cell can blow it up. A shot can kill the one who fired it, when a bridge comes down. The original goes on with what was deleted and crashes, since its virtual functions are gone; the port goes on with a number of -1. So ask `IsActive` behind such a call. The wild player of the judge (`--plan wild`) finds places where that is missing.

## One tick

`Main_Loop` in `RA/conquer.cpp`, for one player. What only draws, plays sound or keeps the time is in italics.

1. *Focus, big shape buffer, next song.* `FrameTimer` is set from `Options.GameSpeed`, one higher on easy and one lower on hard. It only decides how long the tick is shown.
2. `Map.Input`. Steps 2 to 4 are left out while a recording is played back, a dialog is open (`SpecialDialog`) or the window is not in front (`GameInFocus`):
   1. `Buttons->Input()`: a click runs the `Action` of a button. Clicks on the map and the sidebar add events to `OutList`.
   2. `Map.AI`, from the outermost class inwards: `MouseClass`, `ScrollClass` (scrolls), `HelpClass`, `TabClass` (`Credits.AI`), `SidebarClass`, `PowerClass`, `RadarClass`, `DisplayClass`. `SidebarClass::AI` calls `Column[0].AI` and `Column[1].AI`, which add a `PLACE` event for each finished object that is not a building.
3. `Keyboard_Process`: orders by key also go to `OutList`. Teams and formations are the exception: they write to the objects at once.
4. *`Map.Render`.* It clears `IsToDisplay` of what it draws.
5. `Do_Record_Playback`, when recording or playing back. What it stores is the list of what a player changes outside events: view, selection, team keys and formations.
6. `DisplayClass::Layer[LAYER_GROUND].Sort()`: one bubble step over the whole list, from the front.
7. `Logic.AI()`, below.
8. `TimeQuake` is cleared, and `TimeQuakeCenter` unless `PendingTimeQuake` is set. *Messages run out.*
9. `Queue_AI`: `OutList` moves to `DoList`; `Execute_DoList` runs `EventClass::Execute` for each event of the player's house whose frame has come, in the order they were given; `Clean_DoList` removes them. So an order given in step 2 or 3 takes effect in the same tick, after the logic.
10. `Score.ElapsedTime` grows by 4. *`Call_Back`: sound, speech, music.*
11. `PlayerWins`, `PlayerLoses`, `PlayerRestarts` lead to `Do_Win`, `Do_Lose`, `Do_Restart`. The tick ends there, without `Frame++`.
12. `Frame++`.
13. *`Sync_Delay` waits for `FrameTimer`.* While it waits it calls `Map.Input`, `Keyboard_Process` and `Map.Render` again, any number of times. Events from here carry the new frame number and run in step 9 of the next tick.

### Logic.AI

`LogicClass::AI` in `RA/logic.cpp`:

1. *`Scen.Do_Fade_AI`: fading to grey.*
2. `LogicTriggers`, by `LogicTriggerID`: `Spring` with `TEVENT_GLOBAL_SET`, `TEVENT_GLOBAL_CLEAR` (when a global changed), `TEVENT_ALL_BRIDGES_DESTROYED` (when a bridge changed), `TEVENT_TIME`, `TEVENT_MISSION_TIMER_EXPIRED` (when the mission timer is at 0). The first that fires ends the turn of that trigger. `~TriggerClass` corrects `LogicTriggerID`.
3. An expired mission timer stops. `IsGlobalChanged` and `IsBridgeChanged` are cleared.
4. `Map.Encroach_Shadow`, when the shroud grows back and its timer is at 0.
5. `Teams`: `TeamClass::AI` of each.
6. A time quake makes a sound and shakes the screen (*both only shown*).
7. `ChronalVortex.AI`.
8. Every object in `Logic`: `obj->AI()`, then the damage of a time quake. Objects are in the order in which they were placed on the map; one placed during the loop is at the end and still gets its turn in this tick. If `Logic[index]` is another object afterwards, the index goes back by one.
9. `HouseClass::Recalc_Attributes`: clears and sets again which kinds of objects each house has (`BScan`, `ActiveBScan` and so on), from `Units`, `Infantry`, `Aircraft`, `Buildings`, `Vessels`.
10. `Map.Logic`: expired crates (not in missions), then a part of the cells for growth and spread of tiberium. Growth and spread themselves happen when the scan has reached the end of the map.
11. `Factories`: `FactoryClass::AI` of each: next stage, and its share of the money.
12. `HouseClass::AI` of each active house, from `HOUSE_FIRST` in a mission and from `HOUSE_MULTI1` otherwise.
13. Outside missions, the sonar pulse that shows lone submarines.

### An object's turn

Aircraft, buildings, infantry, ships, vehicles, projectiles, animations and terrain are in `Logic`. Overlays, smudges and templates are not: they pass into the cells when they are placed.

The common part, called by the heirs in the place marked with its name:

- **`TechnoClass::AI`**: end of recoil; `MissionClass::AI`; stop if inactive, or in the air and not an aircraft; `DoorClass::AI`; self-healing; `Cloaking_AI`; drops a target that became an ally (computer only); drops a target out of range (not for aircraft, team members, or what can walk there); next animation stage (not for buildings); flashing.
- **`MissionClass::AI`**: `ObjectClass::AI` (falling); stop if infantry, a vehicle or a ship is in the air; then, if `Timer` is at 0 and there is strength left, the function of the current mission. What it returns becomes the new `Timer`. Most of them draw a random number for it.
- **`FootClass::AI`** is `TechnoClass::AI`.
- **`DriveClass::AI`**: `FootClass::AI`; return from a chronoshift; then on a track `While_Moving`, and at its end `Start_Of_Move` and `While_Moving` again; otherwise turning, or `Start_Of_Move` and `While_Moving`, or `Stop_Driver`.

| Class | Order |
|---|---|
| `UnitClass` | `Commence` · `DriveClass::AI` · `Firing_AI` · `Rotation_AI` · `Edge_Of_World_AI` · `Reload_AI` · closing the door · `Commence` · `Do_Shimmer` · `Shroud_Regen` |
| `InfantryClass` | `FootClass::AI` · end of firing · `Edge_Of_World_AI` · `Enter_Idle_Mode`, `Commence` · dogs drop cells as target · `Fear_AI` · gesture (draws) · `Firing_AI` · `Doing_AI` · `Movement_AI` |
| `VesselClass` | `Enter_Idle_Mode` · retreat of the unarmed · `Commence` · carrier reloads its aircraft · `DriveClass::AI` · `Rotation_AI` · `Combat_AI` · `Edge_Of_World_AI` · closing the door · `Commence` · `Repair_AI` |
| `AircraftClass` | `Commence` · `FootClass::AI` · `Commence` · `Rotation_AI` · `Movement_AI` · `Look` once per second for the player · `Landing_Takeoff_AI` · `Edge_Of_World_AI` |
| `BuildingClass` | `Animation_AI` · `Commence` · `TechnoClass::AI` · ammunition · `Commence` · change of animation · power after damage · at strength 0 `Limbo`, `Drop_Debris` and gone, when `CountDown` is over · `Charging_AI` · `Repair_AI` · `Factory_AI` · sabotage · `Rotation_AI` · gap generator (draws) · jamming of radar and SAM |
| `BulletClass` | `ObjectClass::AI` · aims anew on odd frames · smoke · turning · `Physics` · at the edge or on target `Bullet_Explodes` and gone |
| `AnimClass` | gone if marked · nothing in its first tick · delay · next stage: damage to what it is attached to, `Middle` at the biggest frame, loop, next animation, or gone. It does not call `ObjectClass::AI` |
| `TerrainClass` | `ObjectClass::AI` · ore mine spreads · next stage of crumbling |

### A team's turn

`TeamClass::AI`: waits while suspended; counts its strength if altered, and ends when nobody is left; falls back to a safe building when it became too weak; starts to move when full (draws one number for the gesture); `Calc_Center`; `Recruit` for each member type; next mission of the list, or its end; then the function of the current mission, such as `Coordinate_Move` or `TMission_Unload`.

### A house's turn

`HouseClass::AI`: starts building a base; win or loss of a mission; `Blowup_All`; automatic teams (draws); the flag's home; `Suggested_New_Team` when `TeamTime` is over; damage from lack of power; *warnings by voice*; `Super_Weapon_Handler`; lone submarines; `MPlayer_Defeated`; `HouseTriggers`; *radar*; `Expert_AI` when `AITimer` is over (draws); `Fire_Sale`; `AI_Building`, `AI_Unit`, `AI_Vessel`, `AI_Infantry`, `AI_Aircraft`; `Map.Recalc` and `Update_Buildables` for the player; `All_To_Look`.

### Start of a mission

`Read_Scenario` calls `Read_Scenario_INI`, then `Fill_In_Data`. The order gives every object its number and its place in `Logic`:

1. `Clear_Scenario`.
2. `Rule` from RULES.INI, from AFTRMATH.INI, from the mission: each time `General`, `Recharge`, `AI`, `Powerups`, `Land_Types`, `Themes`, `IQ`, `Objects`, `Difficulty`.
3. `Scen` from `[Basic]`, `HouseClass::Read_INI` (each house draws one number), `TeamTypeClass::Read_INI`, the player and the money carried over.
4. `TriggerTypeClass`, `Map`, `TerrainClass`, `UnitClass`, `VesselClass`, `InfantryClass`, `BuildingClass`, `Base`, `OverlayClass`, `SmudgeClass`, each with `Read_INI`. Then `Map.Overpass`.
5. Skirmish only: `Assign_Houses` in place of the player in step 3 (draws), `Remove_AI_Players` when there are fewer players than `Rule.MaxPlayers`, `Create_Units` (draws), crates (draw), `Map.Compute_Start_Pos`. With Aftermath, MPLAYER.INI goes through the list of step 2 once more.
6. `Fill_In_Data`: `Update_Buildables`, `Zone_Reset`, view, triggers go to their lists, edge cells become visible, objects carried over, houses with an "allow win" trigger get their `Blockage`, silos, bridges, `All_To_Look`.

The random generator is set by `Init_Random` in `Select_Game`, and not again between the missions of a campaign.

## Draws of the random number

Each of these moves `Scen.RandomNumber` on. "When" says from where the function can be reached: from the logic of a tick, from an order, from the start of a mission. It follows virtual calls to all heirs, so it can name too much. It stops at clicks, menus, films and the end of a mission.

<!-- derived:draws -->
187 calls in 87 functions.

| Function | File | When | Line and call |
|---|---|---|---|
| `AircraftClass::Mission_Hunt` | aircraft | tick | 846 `Random_Pick(0, 2)` |
| `AircraftClass::Mission_Unload` | aircraft | tick | 1215 `Random_Pick(0, 2)` |
| `AircraftClass::Mission_Retreat` | aircraft | tick | 1366 `Random_Pick(0, 2)` |
| `AircraftClass::Take_Damage` | aircraft | tick, order, start | 1588 `Percent_Chance(90)` |
| `AircraftClass::Mission_Move` | aircraft | tick | 1843 `Random_Pick(0, 2)` |
| `AircraftClass::Mission_Attack` | aircraft | tick | 2595 `Random_Pick(0, 2)` |
| `AircraftClass::New_LZ` | aircraft | tick | 2629 `Random_Pick(FACING_N, FACING_NW)` |
| `AircraftClass::Good_Fire_Location` | aircraft | tick | 3110 `Percent_Chance(50)` |
| `AnimClass::Middle` | anim | tick, order, start | 955 `Random_Pick(SMUDGE_SCORCH1, SMUDGE_SCORCH6)`<br>987 `Random_Pick(1, 2)`<br>988 `Percent_Chance(50)`<br>989 `Random_Pick(1, 2)`<br>991 `Percent_Chance(50)`<br>992 `Random_Pick(1, 2)`<br>998 `Random_Pick(1, 2)` |
| `BuildingClass::AI` | building | tick | 993 `Random_Pick(1, TICKS_PER_SECOND)` |
| `BuildingClass::Take_Damage` | building | tick, order, start | 1265 `Random_Pick(SMUDGE_CRATER1, SMUDGE_CRATER6)`<br>1266 `Percent_Chance(50)`<br>1267 `Random_Pick(0, 7), Random_Pick(1, 3)`<br>1268 `Percent_Chance(50)`<br>1269 `Random_Pick(0, 7), Random_Pick(1, 3)`<br>1272 `Random_Pick(0, 3)`<br>1392 `Random_Pick(0, 5+Class->Width()+Class->Height())`<br>1401 `Random_Pick(1, 3)`<br>1407 `Random_Pick(1, 3)`<br>1418 `Percent_Chance(50)`<br>1424 `Random_Pick(0, 7), Random_Pick(1, 3)`<br>1478 `Random_Pick(DIR_N, DIR_MAX)` |
| `BuildingClass::Drop_Debris` | building | tick | 1692 `Random_Pick(0, odds)`<br>1701 `Random_Pick(5, (int)i->Class->MaxStrength)`<br>1730 `Random_Pick(0, 5)`<br>1734 `Random_Pick(0, 5), Random_Pick(1, 2)`<br>1744 `Percent_Chance(25)`<br>1745 `Random_Pick(SMUDGE_SCORCH1, SMUDGE_SCORCH6)`<br>1747 `Random_Pick(SMUDGE_CRATER1, SMUDGE_CRATER6)` |
| `BuildingClass::Exit_Object` | building | tick, order, start | 1933 `Random_Pick(0, Map.MapCellHeight-1)`<br>1935 `Random_Pick(0, Map.MapCellHeight-1)` |
| `BuildingClass::Mission_Guard` | building | tick | 3300 `Random_Pick(0, 2)`<br>3302 `Random_Pick(0, 2)`<br>3305 `Random_Pick(0, 2)` |
| `BuildingClass::Mission_Attack` | building | tick | 3669 `Random_Pick(0, 2)` |
| `BuildingClass::Mission_Unload` | building | tick | 4584 `Random_Pick(0, 2)` |
| `BuildingClass::Crew_Type` | building | tick | 4674 `Percent_Chance(50)`<br>4681 `Percent_Chance(25)`<br>4687 `Percent_Chance(50)` |
| `BuildingClass::Repair_AI` | building | tick | 5447 `Random_Pick((int)(House->RepairDelay * (TICKS_PER_MINUTE/4)), (int)(House->RepairDelay * TICKS_PER_MINUTE * 2))`<br>5452 `Random_Pick(0, 50)` |
| `BulletClass::Unlimbo` | bullet | tick, order, start | 722 `Random_Pick(0, 10)`<br>723 `Random_Pick(0, scatterdist)`<br>728 `Random_Pick(0, scatterdist)` |
| `CellClass::Reduce_Wall` | cell | tick, order, start | 1686 `Random_Pick(0, wall.DamagePoints)` |
| `CellClass::Closest_Free_Spot` | cell | tick, order, start | 1849 `Random_Pick(0, 3)` |
| `CellClass::Tiberium_Adjust` | cell | tick, order, start | 2042 `Random_Pick(OVERLAY_GOLD1, OVERLAY_GOLD4)`<br>2051 `Random_Pick(OVERLAY_GEMS1, OVERLAY_GEMS4)` |
| `CellClass::Goodie_Check` | cell | tick, order, start | 2148 `Random_Pick(1, total_shares)`<br>2223 `Random_Pick(0,100-(int)minutes)`<br>2249 `Random_Pick(0, minunits)`<br>2340 `Random_Pick(CrateData[powerup], CrateData[powerup]+900)`<br>2402 `Random_Pick(UNIT_FIRST, (UnitType)(UNIT_RA_COUNT-1 -3))`<br>2451 `Random_Pick(0, ARRAY_SIZE(_inf)-1)`<br>2492 `Random_Pick(0, 0x0200)` |
| `CellClass::Spread_Tiberium` | cell | tick | 2968 `Random_Pick(FACING_N, FACING_NW)`<br>2973 `Random_Pick(OVERLAY_GOLD1, OVERLAY_GOLD4)` |
| `Explosion_Damage` | combat | tick, order, start | 267 `Random_Pick(1, Rule.BridgeStrength)` |
| `Wide_Area_Damage` | combat | tick, order, start | 421 `Random_Pick(SMUDGE_SCORCH1, SMUDGE_SCORCH6)` |
| `Coord_Scatter` | coord | tick, order, start | 394 `Random_Pick(DIR_N, DIR_MAX)` |
| `CrateClass::Create_Crate` | crate | tick, order, start | 98 `Random_Pick(Rule.CrateTime * (TICKS_PER_MINUTE/2), Rule.CrateTime * (TICKS_PER_MINUTE*2))` |
| `CrateClass::Put_Crate` | crate | tick, order, start | 133 `Percent_Chance(100 * Rule.WaterCrateChance)` |
| `DisplayClass::Calculated_Cell` | display | tick, order, start | 2472 `Random_Pick(0, MapCellWidth-1)`<br>2478 `Random_Pick(0, MapCellWidth-1)`<br>2484 `Random_Pick(0, MapCellHeight-1)`<br>2490 `Random_Pick(0, MapCellHeight-1)` |
| `DriveClass::Scatter` | drive | tick, order, start | 205 `Random_Pick(1, 4)`<br>212 `Random_Pick(0, 2)`<br>215 `Random_Pick(0, 2)` |
| `FootClass::Mission_Move` | foot | tick | 504 `Random_Pick(0, 2)` |
| `FootClass::Mission_Capture` | foot | tick | 542 `Random_Pick(0, 2)` |
| `FootClass::Mission_Attack` | foot | tick | 570 `Random_Pick(0, 2)` |
| `FootClass::Mission_Guard` | foot | tick | 634 `Random_Pick(0, 2)` |
| `FootClass::Mission_Hunt` | foot | tick | 702 `Random_Pick(0, 2)` |
| `FootClass::Mission_Guard_Area` | foot | tick | 973 `Random_Pick(1, 10)`<br>1020 `Random_Pick(1, 5)` |
| `FootClass::Mission_Enter` | foot | tick | 1704 `Random_Pick(0, 2)` |
| `FootClass::Mission_Retreat` | foot | tick | 2547 `Random_Pick(0, 2)` |
| `HouseClass::HouseClass` | house | start | 678 `Random_Pick(TICKS_PER_MINUTE/2, TICKS_PER_MINUTE*2)` |
| `HouseClass::AI` | house | tick | 993 `Random_Pick(2, (int)(((Control.TechLevel-1)/3)+1))`<br>1002 `Random_Pick(TICKS_PER_MINUTE/2, TICKS_PER_MINUTE*2)` |
| `HouseClass::Special_Weapon_AI` | house | tick | 2572 `Percent_Chance(90)` |
| `HouseClass::Place_Special_Blast` | house | tick, order | 2872 `Percent_Chance(Rule.QuakeChance * 100)`<br>2884 `Percent_Chance(Rule.VortexChance * 100)`<br>2885 `Random_Pick(0, Map.MapCellWidth-1)`<br>2886 `Random_Pick(0, Map.MapCellHeight-1)` |
| `HouseClass::Flag_Attach` | house | tick, order, start | 3414 `Percent_Chance(50)` |
| `HouseClass::Blowup_All` | house | tick | 4010 `Random_Pick(WARHEAD_SA, WARHEAD_FIRE)` |
| `HouseClass::Find_Build_Location` | house | tick, order, start | 4410 `Random_Pick(ZONE_FIRST, ZONE_WEST)`<br>4428 `Random_Pick(0, ARRAY_SIZE(_zones)-1)` |
| `HouseClass::Expert_AI` | house | tick | 4877 `Random_Pick(1, TICKS_PER_SECOND/2)` |
| `HouseClass::AI_Attack` | house | tick | 5057 `Percent_Chance(33)`<br>5064 `Percent_Chance(75)`<br>5073 `Percent_Chance(75)`<br>5081 `Percent_Chance(20)`<br>5091 `Percent_Chance(75)`<br>5099 `Percent_Chance(20)`<br>5105 `Random_Pick(TICKS_PER_MINUTE/2, TICKS_PER_MINUTE*2)` |
| `HouseClass::AI_Building` | house | tick | 5582 `Percent_Chance(50)` |
| `HouseClass::AI_Unit` | house | tick | 5875 `Random_Pick(0, bestcount-1)`<br>5898 `Random_Pick(0, total-1)` |
| `HouseClass::AI_Vessel` | house | tick | 6007 `Random_Pick(0, bestcount-1)` |
| `HouseClass::AI_Infantry` | house | tick | 6122 `Random_Pick(0, bestcount-1)`<br>6203 `Random_Pick(0, total-1)` |
| `HouseClass::Where_To_Go` | house | tick, order, start | 6854 `Random_Pick(ZONE_NORTH, ZONE_WEST)` |
| `HouseClass::Random_Cell_In_Zone` | house | tick, order, start | 7702 `Random_Pick(0, Radius)`<br>7708 `Random_Pick(DIR_N, DIR_E), Random_Pick(min(Radius*2, maxdist), min(Radius*3, maxdist))`<br>7714 `Random_Pick(DIR_NE, DIR_SE), Random_Pick(min(Radius*2, maxdist), min(Radius*3, maxdist))`<br>7720 `Random_Pick(DIR_SE, DIR_SW), Random_Pick(min(Radius*2, maxdist), min(Radius*3, maxdist))`<br>7726 `Random_Pick(DIR_SW, DIR_NW), Random_Pick(min(Radius*2, maxdist), min(Radius*3, maxdist))` |
| `InfantryClass::AI` | infantry | tick | 1230 `Percent_Chance(50)` |
| `InfantryClass::Random_Animate` | infantry | tick | 1748 `Random_Pick(Rule.RandomAnimateTime * (TICKS_PER_MINUTE/2), Rule.RandomAnimateTime * (TICKS_PER_MINUTE*2))`<br>1759 `Random_Pick(0, 10)`<br>1788 `Random_Pick(FACING_N, FACING_NW)`<br>1795 `Random_Pick(FACING_N, FACING_NW)`<br>1807 `Random_Pick(FACING_N, FACING_NW)`<br>1817 `Random_Pick(FACING_N, FACING_NW)` |
| `InfantryClass::Scatter` | infantry | tick, order, start | 1890 `Random_Pick(0, 4)`<br>1899 `Random_Pick(0, 4)` |
| `InfantryClass::Do_Action` | infantry | tick, order, start | 1961 `Random_Pick(0,1)` |
| `MapClass::Logic` | map | tick | 1034 `Random_Pick(0, TiberiumGrowthExcess)`<br>1038 `Random_Pick(0, TiberiumGrowthCount-1)`<br>1052 `Random_Pick(0, TiberiumSpreadExcess)`<br>1056 `Random_Pick(0, TiberiumSpreadCount-1)` |
| `MapClass::Pick_Random_Location` | map | tick, order, start | 2093 `Random_Pick(0, Map.MapCellWidth-1)`<br>2094 `Random_Pick(0, Map.MapCellHeight-1)` |
| `Start_WWChat` | netdlg | neither | 5897 `Random_Pick(0,(int)(PCOLOR_LAST - 1))`<br>5898 `Percent_Chance(50)`<br>5924 `Random_Pick(90,360)` |
| `Update_WWChat` | netdlg | neither | 5942 `Random_Pick(90,360)`<br>5948 `Percent_Chance(12)`<br>5957 `Random_Pick (0, j - 1)` |
| `Do_Reinforcements` | reinf | tick, order, start | 467 `Random_Pick(DIR_N, DIR_MAX)` |
| `ScenarioClass::Set_Scenario_Name` | scenario | neither | 1840 `Percent_Chance(50)`<br>1862 `Random_Pick(0, i-1)` |
| `Assign_Houses` | scenario | start | 2637 `Percent_Chance(50)`<br>2647 `Random_Pick(0, 7)` |
| `Create_Units` | scenario | start | 2898 `Random_Pick(0, Map.MapCellWidth-1), Random_Pick(0, Map.MapCellHeight-1)`<br>2929 `Random_Pick(0, num_waypts-1)` |
| `Scan_Place_Object` | scenario | start | 3191 `Random_Pick(FACING_N, FACING_NW)` |
| `Clip_Scatter` | scenario | start | 3294 `Random_Pick(0, maxdist)`<br>3295 `Percent_Chance(50)`<br>3310 `Random_Pick(0, maxdist)`<br>3311 `Percent_Chance(50)` |
| `TeamClass::AI` | team | tick | 637 `Percent_Chance(50)` |
| `TeamTypeClass::Suggested_New_Team` | teamtype | tick | 492 `Random_Pick(0, choicecount-1)` |
| `TechnoClass::Cloaking_AI` | techno | tick | 2447 `Percent_Chance(4)`<br>2489 `Percent_Chance(25)` |
| `TechnoClass::Crew_Type` | techno | tick | 4456 `Random_Pick(INFANTRY_C1, INFANTRY_C9)`<br>4458 `Percent_Chance(15)`<br>4459 `Percent_Chance(50)` |
| `TechnoClass::Base_Is_Attacked` | techno | tick, order, start | 4876 `Percent_Chance(50)` |
| `TechnoClass::Is_Allowed_To_Retaliate` | techno | tick, order, start | 4989 `Percent_Chance(50)` |
| `UnitTypeClass::Create_And_Place` | udata | neither | 1166 `Random_Pick(DIR_N, DIR_MAX)` |
| `UnitClass::Take_Damage` | unit | tick, order, start | 1047 `Percent_Chance(50)`<br>1058 `Random_Pick(5, (int)i->Class->MaxStrength/2)` |
| `UnitClass::Mission_Unload` | unit | tick | 2727 `Random_Pick(0, 2)` |
| `UnitClass::Mission_Harvest` | unit | tick | 2922 `Random_Pick(0, 2)` |
| `UnitClass::Mission_Hunt` | unit | tick | 2982 `Random_Pick(0, 2)` |
| `UnitClass::Mission_Guard` | unit | tick | 3651 `Random_Pick(0, 2)` |
| `UnitClass::Crew_Type` | unit | tick | 3971 `Percent_Chance(50)` |
| `VesselTypeClass::Create_And_Place` | vdata | neither | 512 `Random_Pick(DIR_N, DIR_MAX)` |
| `ChronalVortexClass::Appear` | vortex | tick, order, start | 174 `Random_Pick (-Speed, Speed)`<br>175 `Random_Pick (-Speed, Speed)` |
| `ChronalVortexClass::AI` | vortex | tick | 399 `Random_Pick(0,2000)`<br>445 `Random_Pick(0,4)` |
| `ChronalVortexClass::Movement` | vortex | tick | 550 `Random_Pick (0, 100)`<br>551 `Random_Pick (-Speed, Speed)`<br>552 `Random_Pick (-Speed, Speed)` |
| `ChronalVortexClass::Attack` | vortex | tick | 650 `Random_Pick (0, 1000)`<br>661 `Random_Pick (0, distance)` |
| `ChronalVortexClass::Zap_Target` | vortex | tick | 740 `Random_Pick (0,2)` |
<!-- end -->

`Coord_Scatter` draws a direction for its caller. It is called by:

<!-- derived:scatter -->
`AnimClass::Middle` 987, `AnimClass::Middle` 989, `AnimClass::Middle` 992, `BuildingClass::Take_Damage` 1267, `BuildingClass::Take_Damage` 1269, `BuildingClass::Take_Damage` 1272, `BuildingClass::Take_Damage` 1401, `BuildingClass::Take_Damage` 1407, `BuildingClass::Take_Damage` 1411, `BuildingClass::Take_Damage` 1424, `BuildingClass::Drop_Debris` 1734, `BuildingClass::Drop_Debris` 1747, `BulletClass::Unlimbo` 723, `BulletClass::Bullet_Explodes` 1013, `CellClass::Goodie_Check` 2492, `HouseClass::Random_Cell_In_Zone` 7702.
<!-- end -->

`Sim_Random_Pick` and `NonCriticalRandomNumber` are another generator. They serve voices, shaking and the score screen and do not touch the game. `rand()` only gives the seed.

### Two draws in one call

See the first trap. GCC takes these from right to left, clang from left to right.

<!-- derived:operands -->
| Place | Function | Draws, from left to right |
|---|---|---|
| anim.cpp:987 | `AnimClass::Middle` | `Coord_Scatter`, then `Random_Pick` |
| anim.cpp:989 | `AnimClass::Middle` | `Coord_Scatter`, then `Random_Pick` |
| anim.cpp:992 | `AnimClass::Middle` | `Coord_Scatter`, then `Random_Pick` |
| building.cpp:1267 | `BuildingClass::Take_Damage` | `Coord_Scatter`, then `Random_Pick`, then `Random_Pick` |
| building.cpp:1269 | `BuildingClass::Take_Damage` | `Coord_Scatter`, then `Random_Pick`, then `Random_Pick` |
| building.cpp:1272 | `BuildingClass::Take_Damage` | `Coord_Scatter`, then `Random_Pick` |
| building.cpp:1401 | `BuildingClass::Take_Damage` | `Coord_Scatter`, then `Random_Pick` |
| building.cpp:1407 | `BuildingClass::Take_Damage` | `Coord_Scatter`, then `Random_Pick` |
| building.cpp:1424 | `BuildingClass::Take_Damage` | `Coord_Scatter`, then `Random_Pick`, then `Random_Pick` |
| building.cpp:1734 | `BuildingClass::Drop_Debris` | `Coord_Scatter`, then `Random_Pick`, then `Random_Pick` |
| building.cpp:1747 | `BuildingClass::Drop_Debris` | `Random_Pick`, then `Coord_Scatter` |
| house.cpp:7708 | `HouseClass::Random_Cell_In_Zone` | `Random_Pick`, then `Random_Pick` |
| house.cpp:7714 | `HouseClass::Random_Cell_In_Zone` | `Random_Pick`, then `Random_Pick` |
| house.cpp:7720 | `HouseClass::Random_Cell_In_Zone` | `Random_Pick`, then `Random_Pick` |
| house.cpp:7726 | `HouseClass::Random_Cell_In_Zone` | `Random_Pick`, then `Random_Pick` |
| scenario.cpp:2898 | `Create_Units` | `Random_Pick`, then `Random_Pick` |
<!-- end -->

## What the engine asks of the other side

Calls from the logic, from an order or from the start of a mission into files that are drawn, played or clicked. Pure drawing functions are left out. "No" means that the engine can queue it or leave it out.

<!-- derived:asked -->
| Function | In | Asked by | Can it change the game? |
|---|---|---|---|
| `Delay` | SDLLIB/misc | TechnoClass::Fire_At | No. Waits so that a tesla bolt stays visible |
| `DisplayClass::All_To_Look` | display | Fill_In_Data, HouseClass::AI | Yes. Uncovers the map, in the order of the ground layer |
| `DisplayClass::Calculated_Cell` | display | FootClass::Mission_Retreat, Create_Air_Reinforcement, Do_Reinforcements, VesselClass::Mission_Retreat | Yes. The edge cell for reinforcements; draws when no waypoint is given |
| `DisplayClass::Closest_Free_Spot` | display | AnimClass::Middle | Yes. A place within a cell |
| `DisplayClass::Compute_Start_Pos` | display | Read_Scenario_INI | A little. Sets the waypoint `WAYPT_HOME` of a skirmish, and the first view |
| `DisplayClass::Constrained_Look` | display | MapClass::Jam_From, UnitClass::Shroud_Regen | Yes. Uncovers around a gap generator |
| `DisplayClass::Encroach_Shadow` | display | LogicClass::AI, TActionClass::operator() | Yes. The shroud grows back |
| `DisplayClass::In_View` | display | AircraftClass::AI, CellClass::Redraw_Objects, VesselClass::AI | No. Only whether to redraw |
| `DisplayClass::Is_Cell_Flagged` | display | CellClass::Redraw_Objects | No. Redraw flag |
| `DisplayClass::Passes_Proximity_Check` | display | HouseClass::Find_Cell_In_Zone | Yes. Where the computer may build |
| `DisplayClass::Read_INI` | display | Read_Scenario_INI | Yes. Theater, size, waypoints, ground, cell triggers |
| `DisplayClass::Remove` | display | AircraftClass::Landing_Takeoff_AI, AnimClass::Attach_To, AnimClass::Detach, AnimClass::~AnimClass, BulletClass::Unlimbo +2 | Yes. Order of the layers, see trap 3 |
| `DisplayClass::Sell_Mode_Control` | display | HouseClass::AI | No. State of the pointer |
| `DisplayClass::Set_Cursor_Shape` | display | HouseClass::Abandon_Production, HouseClass::Place_Object | No. Outline of a building to place |
| `DisplayClass::Submit` | display | AircraftClass::Landing_Takeoff_AI, AnimClass::Attach_To, BulletClass::Unlimbo, ObjectClass::AI, ObjectClass::Unlimbo | Yes. Order of the layers, see trap 3 |
| `GScreenClass::Flag_To_Redraw` | gscreen | HouseClass::MPlayer_Defeated, EventClass::Execute, AircraftClass::AI, BuildingClass::Captured, BuildingClass::Limbo +20 | No |
| `GScreenClass::Init_Clear` | gscreen | MapClass::Init_Clear | No |
| `Get_Build_Frame_Count` | 2keyfram | AnimClass::AI, AircraftClass::Overlap_List, AnimClass::AnimClass, AnimClass::Overlap_List, BuildingTypeClass::Init +1 | Yes, see trap 5. In `Overlap_List` only for drawing |
| `Get_IconSet_MapHeight` | compat | TemplateTypeClass::Init | Yes. Size of a template |
| `Get_IconSet_MapWidth` | compat | TemplateTypeClass::Init | Yes. Size of a template |
| `GraphicViewPortClass::Clear` | SDLLIB/gbuffer | EventClass::Execute, HouseClass::MPlayer_Defeated, Read_Scenario_INI, TActionClass::operator() | No |
| `HelpClass::Set_Tactical_Position` | help | Fill_In_Data | No. View |
| `Hide_Mouse` | SDLLIB/mouse | Read_Scenario, TActionClass::operator() | No |
| `IconsetClass::Control_Map` | compat | TemplateTypeClass::Land_Type | Yes. Land type per icon |
| `IconsetClass::Map_Data` | compat | TemplateTypeClass::Occupy_List | Yes. Which cells a template covers |
| `IconsetClass::Map_Height` | compat | TemplateTypeClass::Land_Type | Yes. Land type per icon |
| `IconsetClass::Map_Width` | compat | TemplateTypeClass::Land_Type | Yes. Land type per icon |
| `Is_Speaking` | audio | EventClass::Execute | No. Waits for the voice when the game is left |
| `MessageListClass::Add_Message` | msglist | EventClass::Execute, HouseClass::MPlayer_Defeated, HouseClass::AI, HouseClass::Make_Ally, HouseClass::Make_Enemy +1 | No. Queue the text |
| `MessageListClass::Reset` | msglist | Read_Scenario_INI | No |
| `MouseClass::AI` | mouse | TechnoClass::Take_Damage | No. Ends the choice of a chronoshift target when the unit dies |
| `MouseClass::Init_Clear` | mouse | Clear_Scenario | Yes, through `MapClass::Init_Clear`: cells, tiberium scan and crates are cleared |
| `OptionsClass::Adjust_Palette` | options | ScenarioClass::Do_Fade_AI | No |
| `OptionsClass::Get_Brightness` | options | ScenarioClass::Do_Fade_AI | No |
| `OptionsClass::Get_Contrast` | options | ScenarioClass::Do_Fade_AI | No |
| `OptionsClass::Get_Saturation` | options | ScenarioClass::Do_Fade_AI | No |
| `OptionsClass::Get_Tint` | options | ScenarioClass::Do_Fade_AI | No |
| `OptionsClass::Normalize_Delay` | options | HouseClass::AI, AnimClass::AI, AnimClass::AnimClass, BuildingClass::AI, BuildingClass::Animation_AI +4 | Yes, see trap 6 |
| `PaletteClass::Set` | palette | AnimClass::Do_Atom_Damage, Read_Scenario, Read_Scenario_INI, ScenarioClass::Do_Fade_AI, TActionClass::operator() | No. Fading, and the flash of an atom bomb |
| `PowerClass::Flash_Power` | power | HouseClass::AI | No |
| `RadarClass::Activate_Pulse` | radar | HouseClass::Place_Special_Blast, LogicClass::AI | No |
| `RadarClass::Flag_Cell` | radar | CellClass::Redraw_Objects, HouseClass::Flag_Remove | No |
| `RadarClass::Get_Jammed` | radar | HouseClass::AI | No. Only whether to redraw |
| `RadarClass::Is_Player_Names` | radar | TechnoClass::Record_The_Kill | No |
| `RadarClass::Is_Radar_Active` | radar | HouseClass::AI, BulletClass::AI, BulletClass::Bullet_Explodes | No. Leads only to `Radar_Activate` |
| `RadarClass::Is_Radar_Existing` | radar | HouseClass::AI | No. Leads only to `Radar_Activate` |
| `RadarClass::Jam_Cell` | radar | MapClass::Jam_From, UnitClass::Shroud_Regen | Yes. Covers a cell again for the player |
| `RadarClass::Map_Cell` | radar | TActionClass::operator(), BulletClass::AI, BulletClass::Bullet_Explodes, CellClass::Goodie_Check, MapClass::Sight_From +1 | Yes. Uncovers a cell and discovers what stands there, which can fire a trigger |
| `RadarClass::Player_Names` | radar | TechnoClass::Record_The_Kill | No |
| `RadarClass::Radar_Activate` | radar | HouseClass::AI, BulletClass::AI, BulletClass::Bullet_Explodes | No. The radar picture opens and closes |
| `RadarClass::Radar_Pixel` | radar | BuildingClass::Captured, CellClass::Occupy_Down, CellClass::Occupy_Up, HouseClass::Sell_Wall | No |
| `RadarClass::Set_Jammed` | radar | HouseClass::AI | No |
| `RadarClass::UnJam_Cell` | radar | MapClass::UnJam_From, UnitClass::Shroud_Regen | Yes. The cell can be uncovered again |
| `Register_Icon_Set` | SDLLIB/iconcach | TemplateTypeClass::Init | No |
| `Show_Mouse` | SDLLIB/mouse | Read_Scenario, TActionClass::operator() | No |
| `SidebarClass::Abandon_Production` | sidebar | HouseClass::Abandon_Production | Yes. The factory of the player is stopped here, see trap 4 |
| `SidebarClass::Activate` | sidebar | Fill_In_Data | No |
| `SidebarClass::Add` | sidebar | HouseClass::Super_Weapon_Handler, BuildingClass::Update_Buildables, CellClass::Goodie_Check, InfantryClass::Per_Cell_Process, TActionClass::operator() | Yes, see trap 4. A building or unit that is not in the list cannot be linked to its factory |
| `SidebarClass::Factory_Link` | sidebar | HouseClass::Begin_Production | Yes, see trap 4 |
| `SidebarClass::Recalc` | sidebar | HouseClass::AI | Yes. Takes out what can no longer be built |
| `SidebarClass::Refresh_Cells` | sidebar | FootClass::Mark, BuildingClass::Mark, TerrainClass::Mark, AnimClass::AI, AnimClass::Mark +1 | No. Marks cells for drawing |
| `SidebarClass::StripClass::Flag_To_Redraw` | sidebar | HouseClass::Super_Weapon_Handler, CellClass::Goodie_Check, HouseClass::Place_Special_Blast, InfantryClass::Per_Cell_Process, TActionClass::operator() | No |
| `Sound_Effect` | audio | InfantryClass::Take_Damage, BuildingClass::Take_Damage, HouseClass::Place_Special_Blast, UnitClass::Mission_Unload, CellClass::Goodie_Check +25 | No. Queue it with its place |
| `Speak` | audio | BuildingClass::Mission_Repair, CellClass::Goodie_Check, HouseClass::AI, BuildingClass::Mission_Deconstruction, FootClass::Death_Announcement +16 | No. Queue it |
| `Stop_Speaking` | audio | EventClass::Execute | No |
| `TabClass::Flash_Money` | tab | HouseClass::AI | No |
| `TabClass::Redraw_Tab` | tab | TActionClass::operator() | No |
| `ThemeClass::Base_Name` | theme | RulesClass::Themes | No |
| `ThemeClass::Queue_Song` | theme | EventClass::Execute, TActionClass::operator() | No. Queue it |
| `ThemeClass::Set_Theme_Data` | theme | RulesClass::Themes | No |
| `WWMessageBox::Process` | msgbox | EventClass::Execute, Read_Scenario, Read_Scenario_INI | No. Error at loading, notice at saving |
| `WWMessageBox::WWMessageBox` | msgbox | EventClass::Execute, Read_Scenario, Read_Scenario_INI | No |
<!-- end -->

Fields and globals that the engine reads from there:

| What | Read by | Effect |
|---|---|---|
| `Options.GameSpeed` | `Normalize_Delay` | Yes, see trap 6 |
| `AnimTypeClass::Stages`, `LoopEnd` | `AnimClass::AI` | Yes. Filled from the SHP file at first use |
| Land type and gaps of a template (`IconsetClass`) | `TemplateTypeClass::Land_Type`, `Occupy_List`, `TemplateClass::Mark` | Yes. Where one can walk, and which cells a template covers |
| `CellClass::IsMapped`, `IsVisible` | `UnitClass::Tiberium_Check`, `MapClass::Cell_Threat`, `BuildingClass::Can_Enter_Cell`, `AircraftClass::Can_Enter_Cell`, `Overlap_Down` | Yes. The shroud belongs to the engine: a player's harvester only sees uncovered ore, and an object that touches an uncovered cell is discovered, which fires `TEVENT_DISCOVERED` |
| `CellClass::Overlapper` | `BaseClass::Get_Building`, `Overlap_Down` | Yes, a little: six places per cell, and a building pushes others out. `Overlap_List()` must be translated without its `redraw` branch, which measures pictures and is only for drawing |
| `ObjectClass::IsToDisplay` | `ObjectClass::Mark` | No. `Mark(MARK_CHANGE)` then returns `false`, and a tethered object does not send `RADIO_REDRAW`. That message only marks for drawing |
| `ObjectClass::IsSelected` | `BuildingClass::Overlap_List`, `UnitClass::Take_Damage`, `InfantryClass::Firing_AI` | Only through the overlap of a barracks that is spied on |
| `Keyboard->MouseQX`, `MouseQY`, `Map.TacPixelX`, `TacPixelY` | `HouseClass::Place_Special_Blast` | Yes, see trap 13 |
| `Map.IsTargettingMode`, `Map.PendingObject` | `Super_Weapon_Handler`, `Take_Damage`, `Place_Object`, `Abandon_Production`, `ObjectClass::Select` | No. State of the pointer; while a building is being placed, nothing can be selected |
| `Map.TacticalCoord` | `In_View` | No. Decides what is redrawn and how loud a sound is |
| `StageClass` | `Firing_AI`, `Doing_AI`, `Animation_AI`, `Charging_AI`, `Mission_Unload`, `Mission_Harvest`, `Is_Ready_To_Cloak`, `FactoryClass` | Yes. Animation stages are rules: the shot leaves on a given frame |
| `TechnoClass::Visual_Character` | `Cloaking_AI` | Yes. It decides when cloaking is complete |

## Files

"Goes to" says what becomes of a file:

- **engine**: translated into `src/engine`.
- **both**: the state and the rules are translated into `src/engine`; the drawing and clicking go into a file of the same name in `src/browser`.
- **formats**: `src/formats` gives the same result, in its own shape.
- **browser**: replaced by drawing, sound and input in the browser, `src/browser`.
- **dropped**: network, films as MPEG, editor, DOS, copy protection, debugging, or not compiled.

`WIN32LIB`, the first release's library, is not compiled: `SDLLIB` replaces it, so it has no rows. Of `WINVQ`, the player for films, `src/formats/vqa.ts` has what unpacks a film, with its assembly from the first release (`UNVQBUFF.ASM`, `SOSCODEC.ASM`, `AUDUNZAP.ASM`), which the fork rewrote or left out.

A `.cpp` and its `.h` are one row, as they become one file. Lines are without comments and blank lines. "Needs" and "Needed by" count calls, fields, variables and base classes; the most used come first. Almost everything needs these files, so the column "Needs" leaves them out:

<!-- derived:everywhere -->
globals, jshell.
<!-- end -->

<!-- derived:files -->
### Numbers, constants, containers

There is no floating point in the engine.

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/defines` | Every enum, flag and limit; the `FIXIT_` switches, all on: this is version 3 with Counterstrike and Aftermath | engine | 2557 | 20 | fixed | init, dialog, drive, egos, score, findpath, colrlist, target +24 |
| `RA/const` | Tables: `Ground` (speed and buildability per land), `AdjacentCell`, `Facing8/16/32`, theaters, colours, names of sounds | engine | 644 | 0 | - | cell, idata, ccini, conquer, rules, init, inline, infantry +16 |
| `RA/externs` | Declarations of the globals | engine | 377 | 0 | - | - |
| `RA/globals` | The globals: heaps, `Map`, `Logic`, `Scen`, `Rule`, `Frame`, `PlayerPtr`, the INI databases | engine | 335 | 0 | heap, fixed, palette, SDLLIB/drawbuff, dynavec, ftimer, defines, ccini +18 | nulldlg, conquer, house, scenario +100 |
| `RA/function` | Prototypes and the include order | engine | 580 | 2 | - | aircraft, unit, foot, infantry, team, building, techno, drive +10 |
| `RA/type` | The type classes (`TechnoTypeClass` and heirs), with the static data of each object type | engine | 764 | 81 | fixed, defines, sdata | cdata, techno, bdata, building, house, unit, infantry, aircraft +49 |
| `RA/inline` | Coordinates, cells and leptons; `Random_Pick`, `Percent_Chance` and their `Sim_` forms | engine | 221 | 42 | const, face, random, scenario, SDLLIB/dipthong | display, building, bdata, house, drive, vortex, techno, nulldlg +55 |
| `RA/fixed` | `fixed`: 8.8 fixed point, rounded, saturated | engine | 183 | 79 | - | rules, adata, house, options, techno, building, visudlg, infantry +46 |
| `RA/random` | `RandomClass`: the generator. Draws again until the value fits the mask, so a draw can use several steps | engine | 70 | 5 | - | init, inline, score, queue, rndstraw, globals, scenario |
| `RA/rand` | An older generator. Not compiled | dropped | 78 | not compiled | - | - |
| `RA/coord` | `Distance`, `Coord_Move`, `Coord_Scatter` (draws), spillage lists. Partly assembly in the first release (`coorda.asm`) | engine | 335 | 13 | inline, rect, target, const | building, unit, aircraft, house, infantry, vessel, foot, bullet +30 |
| `RA/facing` | `FacingClass`: current and desired facing, rotation | engine | 69 | 17 | face, inline, SDLLIB/wwstd | unit, aircraft, vessel, building, queue, drive, bullet, infantry +1 |
| `RA/face` | Direction between two points in 8, 16 and 256 steps | engine | 101 | 6 | - | unit, vessel, inline, infantry, techno, drive, facing, aircraft +6 |
| `RA/ftimer` | Timers over a clock that is passed in: game frames or wall clock | engine | 216 | 30 | - | nulldlg, house, scenario, mission, score, queue, building, unit +32 |
| `RA/rect` | Rectangles | engine | 85 | 8 | - | conquer, aircraft, unit, vessel, infantry, coord, anim, techno |
| `RA/number` | Greatest common divisor. Not compiled | dropped | 47 | not compiled | - | - |
| `RA/vector` | `VectorClass`, `DynamicVectorClass`, bit vectors | engine | 324 | 35 | ccptr | nulldlg, display, session, conquer, dynavec, saveload, list, map +26 |
| `RA/dynavec` | The part of `DynamicVectorClass` that adds and deletes; `Delete` keeps the order | engine | 103 | 6 | vector, ccptr | session, nulldlg, heap, colrlist, globals, list, object, saveload +11 |
| `RA/heap` | `TFixedIHeapClass`: numbered slots, the first free one is reused; the active list keeps the order of creation; a new slot is filled with zeros | engine | 303 | 44 | vector, dynavec | house, saveload, conquer, session, target, ccptr, globals, init +44 |
| `RA/link` | Doubly linked list, used by carried-over objects and by gadgets | engine | 123 | 14 | - | nulldlg, list, drop, scenario, gadget, sidebar, sounddlg, visudlg +14 |
| `RA/ccptr` | `CCPtr`: a pointer kept as a heap number, for types, houses, teams, triggers and factories | engine | 87 | 43 | heap | building, unit, aircraft, infantry, techno, house, team, vessel +41 |
| `RA/target` | `TARGET`: kind and number in one integer, and back to object, cell or coordinate | engine | 415 | 74 | heap, inline, defines, abstract, object, aadata, bdata, function +12 | aircraft, event, building, team, techno, infantry, foot, unit +23 |
| `RA/region` | Threat per region of 4 by 4 cells | engine | 17 | 9 | - | house, map |
| `RA/crc` | `CRCEngine`, the checksum behind names of files in a MIX and behind INI entries | engine | 66 | 8 | - | ini, ccini, init |
| `RA/jshell` | Bit operations, `Bound`, `SmartPtr`. Fading and translucency tables and picture loading go to the browser side | both | 593 | 58 | palette, SDLLIB/keyboard, rgb, SDLLIB/buffer, SDLLIB/mouse, SDLLIB/timer, ccfile, SDLLIB/iff +1 | nulldlg, techno, team, drive +91 |
| `RA/compat` | Header of an icon set (`IconsetClass`): the land type per icon comes from here | engine | 131 | 21 | - | cdata, radar |
| `SDLLIB/wwstd` | `MIN`, `MAX`, `ABS` and the like | engine | 70 | 8 | - | drive, unit, display, map, radar, audio, queue, rotbmp +14 |
| `SDLLIB/mem` | Allocation; `Mem_Copy` is a copy of an array | dropped | 37 | 6 | - | 2keyfram, findpath, SDLLIB/wsa, SDLLIB/audio, foot, egos, jshell, map +1 |
| `SDLLIB/memflag` | Allocation flags | dropped | 38 | 3 | - | score, init, house, nulldlg, 2keyfram, conquer, session, SDLLIB/wsa +30 |
| `RA/wwalloc` | Allocation | dropped | 34 | not compiled | - | - |
| `RA/alloc` | DOS memory. Not compiled | dropped | 261 | not compiled | - | - |
| `RA/lint` | Settings for a source checker | dropped | 0 | not compiled | - | - |
| `RA/watcom` | Settings for the Watcom compiler | dropped | 15 | not compiled | - | - |
| `RA/language` | Which text is which number | engine | 96 | 0 | - | - |
| `RA/conquer` | `Main_Loop`, `Keyboard_Process`, names of cells, crates and sources, `Fetch_Techno_Type`. `CC_Draw_Shape` and palette cycling go to the browser side, `Play_Movie` to `page/movie.ts`, and the CD is dropped | both | 3862 | 43 | session, object, foot, heap, ccfile, ccptr, options, techno +59 | saveload, scenario, init, nulldlg, score, dialog, techno, sidebar +43 |
| `port` | C library functions that Watcom had | dropped | 139 | 8 | - | session, init, nulldlg, conquer, bdata, taction, tevent, mixfile +28 |

### Files, INI, compression

The engine needs their results and not their classes. One reader over loaded bytes replaces the file classes.

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/ini` | `INIClass`: sections, entries, order of entries, text blocks | formats | 517 | 39 | listnode, search, pipe, crc, pk, readline, fixed, b64pipe +5 | rules, options, session, ccini, bbdata, scenario, techno, display +21 |
| `RA/ccini` | `CCINIClass`: values that name game types; the digest | formats | 443 | 50 | ini, type, const, fixed, conquer, warhead, weapon, audio +14 | rules, scenario, techno, weapon, display, house, nulldlg, saveload +5 |
| `RA/mixfile` | `MixFileClass`: index and cache of MIX files, plain and encrypted | formats | 261 | 16 | listnode, straw, ccfile, pkstraw, xstraw, buff, conquer, shastraw +1 | nulldlg, init, score, sidebar, ccfile, bdata, dialog, mapsel +26 |
| `RA/ccfile` | A file on disk or in a MIX | formats | 287 | 25 | mixfile, buff, conquer | init, conquer, session, SDLLIB/wsa, SDLLIB/audio, nondosstub, score, nulldlg +13 |
| `RA/cdfile` | Search paths and CD drives | dropped | 315 | 17 | conquer | ccfile, conquer, init, saveload, scenario, expand, nulldlg, session |
| `RA/bfiofile` | Buffered files | dropped | 550 | 16 | - | ccfile, saveload, conquer |
| `RA/rawfile` | Operating system files | dropped | 726 | 23 | - | ccfile, init, saveload, mixfile, radar, session, tab |
| `RA/wwfile` | Base class of files | dropped | 39 | 5 | - | ramfile |
| `RA/file` | Not compiled | dropped | 0 | not compiled | - | - |
| `RA/ramfile` | A file in memory | formats | 191 | 19 | - | init |
| `RA/straw` | `Straw`: a source to pull bytes from, chained | formats | 55 | 5 | - | pkstraw, session, saveload, mixfile, xstraw, iomap, lcwstraw, lzostraw +12 |
| `RA/pipe` | `Pipe`: a sink to push bytes to, chained | formats | 65 | 7 | - | saveload, session, lcwpipe, lzopipe, ini, b64pipe, blowpipe, xpipe +7 |
| `RA/xstraw` | Straws from a file or a buffer | formats | 74 | 10 | buff, straw | saveload, mixfile, ini, ccini, display, overlay, readline |
| `RA/xpipe` | Pipes to a file or a buffer | formats | 82 | 11 | pipe, buff | saveload, ini, ccini, display, overlay |
| `RA/cstraw` | Not compiled | dropped | 43 | not compiled | - | - |
| `RA/buff` | A pointer with a size | formats | 84 | 13 | - | statbtn, ccfile, xpipe, xstraw, mixfile, init |
| `RA/b64pipe` | Base64 | formats | 96 | 4 | pipe, base64 | ini |
| `RA/b64straw` | Base64; map packs and overlay packs in INI files | formats | 62 | 3 | straw, base64 | ini |
| `RA/base64` | Base64 | formats | 155 | 3 | - | b64pipe, b64straw |
| `RA/crcpipe` | Checksum on the way; nobody uses it | dropped | 27 | 4 | crc, pipe | - |
| `RA/crcstraw` | Checksum on the way; nobody uses it | dropped | 31 | 4 | crc, straw | - |
| `RA/lcw` | LCW compression (Westwood's own) | formats | 63 | 1 | - | lcwpipe, lcwstraw |
| `RA/lcwuncmp` | LCW decompression. Assembly in the first release | formats | 66 | 1 | - | 2keyfram, SDLLIB/wsa, SDLLIB/iff, SDLLIB/mouse |
| `RA/lcwpipe` | LCW in blocks | formats | 146 | 5 | pipe, SDLLIB/iff, lcw | map, overlay |
| `RA/lcwstraw` | LCW in blocks; map packs | formats | 91 | 4 | straw, lcw, SDLLIB/iff | map, overlay |
| `RA/lzo` | LZO | formats | 14 | 0 | - | - |
| `RA/lzo1x` | LZO | formats | 23 | 0 | - | - |
| `RA/lzo1x_c` | LZO compression; saved games | formats | 240 | 2 | - | lzopipe, lzostraw |
| `RA/lzo1x_d` | LZO decompression; saved games | formats | 124 | 1 | - | lzopipe, lzostraw |
| `RA/lzo_conf` | LZO | formats | 118 | 0 | - | - |
| `RA/lzoconf` | LZO | formats | 88 | 0 | - | - |
| `RA/lzopipe` | LZO in blocks; saved games | formats | 157 | 5 | pipe, lzo1x_c, lzo1x_d | saveload |
| `RA/lzostraw` | LZO in blocks; saved games | formats | 97 | 4 | straw, lzo1x_c, lzo1x_d | saveload |
| `RA/lzw` | LZW; nobody uses it | dropped | 302 | 15 | xpipe, xstraw | only what is dropped |
| `RA/lzwpipe` | LZW; nobody uses it | dropped | 147 | 5 | pipe, buff | - |
| `RA/lzwstraw` | LZW; nobody uses it | dropped | 91 | 4 | straw, buff | - |
| `RA/lzwotraw` | Not compiled | dropped | 66 | not compiled | - | - |
| `RA/blowfish` | Cipher of the MIX index | formats | 320 | 8 | int | blowpipe, blwstraw |
| `RA/blowpipe` | Cipher of saved games and INI keys | formats | 90 | 5 | pipe, blowfish | saveload |
| `RA/blwstraw` | Cipher of the MIX index | formats | 72 | 4 | blowfish, straw | pkstraw, saveload |
| `RA/pk` | Public key that hides the cipher's key | formats | 112 | 15 | int | ini, pkstraw, globals, init |
| `RA/pkpipe` | Public key, for writing; nobody uses it | dropped | 122 | 8 | pipe, pk, blowpipe, rndstraw | - |
| `RA/pkstraw` | Public key; encrypted MIX headers | formats | 121 | 8 | straw, pk, blwstraw, rndstraw | mixfile |
| `RA/int` | Big integers for the public key | formats | 179 | 61 | mp | pk, blowfish, ini |
| `RA/mp` | Big integers for the public key | formats | 1248 | 59 | straw | int |
| `RA/rng` | Interface, unused | dropped | 8 | not compiled | - | - |
| `RA/rndstraw` | Random bytes for new keys; unused when only reading | formats | 112 | 10 | sha, straw, random | globals, init, menus, pkstraw |
| `RA/sha` | SHA-1; digest of MIX files and INI files | formats | 186 | 15 | - | rndstraw, shapipe, shastraw |
| `RA/shapipe` | SHA-1 | formats | 27 | 4 | pipe, sha | ccini, saveload |
| `RA/shastraw` | SHA-1 | formats | 31 | 4 | sha, straw | saveload, mixfile |
| `RA/search` | Sorted index, the lookup inside INI and MIX | formats | 190 | 18 | - | ini |
| `RA/listnode` | Linked list of MIX files and INI sections | formats | 81 | 28 | - | ini, mixfile |
| `RA/readline` | One line of an INI file | formats | 56 | 3 | straw, xstraw | ini, rules, loaddlg |
| `RA/2keyfram` | SHP files: frame count, width, height, and `Build_Frame` | formats | 312 | 14 | 2keyfbuf, lcwuncmp, SDLLIB/wsa | anim, conquer, odata, drop, terrain, bdata, building, cell +10 |
| `RA/keyframe` | The DOS form of `2keyfram`. Not compiled | dropped | 215 | not compiled | - | - |
| `RA/2keyfbuf` | Draws a frame of a shape with fading, ghosting and shadow. Assembly in the first release | browser | 315 | 5 | SDLLIB/gbuffer | 2keyfram, SDLLIB/drawbuff, conquer |
| `SDLLIB/shape` | The older shape format (mouse pointer) | formats | 76 | 3 | - | mouse, score, conquer, init, mapsel, scenario, expand |
| `SDLLIB/tile` | Header of icon sets | formats | 29 | 1 | - | map, template |
| `SDLLIB/iff` | LCW inside CPS pictures | formats | 64 | 3 | lcwuncmp | lcwpipe, jshell, lcwstraw |
| `SDLLIB/wsa` | WSA animations (map between missions, score against others) | formats | 685 | 10 | ccfile, SDLLIB/gbuffer, lcwuncmp, SDLLIB/wwstd | mapsel, score, 2keyfram |
| `SDLLIB/dipthong` | Table of texts | formats | 14 | 1 | - | inline |
| `SDLLIB/file` | Operating system files | dropped | 244 | 13 | - | session, init, loaddlg |
| `RA/filepcx` | PCX pictures (title) | browser | 34 | 2 | - | - |
| `RA/writepcx` | Screenshots | dropped | 96 | 2 | SDLLIB/gbuffer, SDLLIB/buffer | conquer |
| `RA/profile` | The older INI reader | dropped | 389 | 20 | ini, readline | expand |
| `RA/utracker` | Counts units per house, only for the statistics packet. `HouseClass` increments it | dropped | 73 | 9 | - | house, techno, building, cell |

### Objects

`Draw_It`, `Shape_Number`, `Remap_Table` and the like go to the browser side; everything else to the engine.

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/abstract` | `AbstractClass`: kind, number, coordinate, height | engine | 89 | 22 | type, inline, coord, target, bdata, building, ccptr, defines +1 | aircraft, infantry, techno, unit, building, foot, team, object +41 |
| `RA/object` | `ObjectClass`: strength, limbo, marking the map, falling, damage, selection | both | 817 | 76 | abstract, type, ccptr, techno, coord, house, building, map +21 | techno, conquer, building, house, unit, infantry, display, cell +40 |
| `RA/mission` | `MissionClass`: the current order and its timer, and the table of missions | engine | 297 | 37 | ftimer, fixed, ini, object, abstract, const | building, aircraft, unit, foot, infantry, vessel, team, techno +11 |
| `RA/radio` | `RadioClass`: talk between two objects | engine | 133 | 10 | object, mission | building, aircraft, unit, vessel, techno, infantry, foot, drive +6 |
| `RA/cargo` | Passengers | engine | 73 | 9 | object, radio | aircraft, unit, vessel, techno, building, ioobj, team, reinf +1 |
| `RA/door` | Doors of transports and buildings | engine | 94 | 13 | stage | unit, vessel, building, aircraft, techno |
| `RA/flasher` | Flashing when chosen as target | engine | 35 | 4 | - | techno, building |
| `RA/stage` | Animation stage and rate. Many rules wait for a stage | engine | 25 | 10 | ftimer | factory, unit, techno, building, anim, door, sidebar, terrain +2 |
| `RA/crew` | Kills of one object | engine | 17 | 4 | - | techno |
| `RA/techno` | `TechnoClass`: targets, threat, firing, cloaking, repair, experience of a kill | both | 2932 | 106 | type, ccptr, abstract, house, object, fixed, weapon, map +51 | building, unit, aircraft, infantry, foot, house, vessel, team +23 |
| `RA/foot` | `FootClass`: paths, destination, team membership, missions of everything that moves | engine | 1167 | 48 | techno, abstract, mission, ccptr, map, type, function, object +29 | infantry, aircraft, team, unit, drive, conquer, vessel, house +13 |
| `RA/findpath` | Path search along edges | engine | 565 | 10 | inline, foot, defines, ccptr, abstract, coord, team, techno +4 | drive, foot, team |
| `RA/drive` | `DriveClass`: how vehicles and ships move: tracks for turning, blocked cells, scattering | engine | 1464 | 23 | foot, inline, abstract, techno, cell, map, fixed, mission +21 | unit, vessel, house, team, building |
| `RA/fly` | `FlyClass::Physics`: position of what flies | engine | 49 | 6 | fixed, coord | aircraft, bullet |
| `RA/fuse` | When a projectile goes off | engine | 70 | 8 | coord | bullet |
| `RA/unit` | Vehicles | both | 2561 | 69 | techno, ccptr, foot, type, mission, abstract, house, cell +45 | house, building, techno, team, scenario, conquer, drive, queue +8 |
| `RA/infantry` | Infantry: actions, fear, dogs, engineers, spies, thieves | both | 2188 | 54 | ccptr, techno, foot, type, abstract, mission, object, cell +41 | building, unit, techno, house, aircraft, bullet, foot, idata +9 |
| `RA/aircraft` | Aircraft, landing zones, attack runs | both | 2281 | 66 | techno, ccptr, foot, mission, abstract, type, radio, facing +40 | building, house, reinf, bullet, aadata, queue, techno, display +4 |
| `RA/vessel` | Ships | both | 1138 | 43 | ccptr, techno, type, foot, cell, mission, abstract, object +35 | house, aircraft, building, techno, conquer, event, vdata, team +6 |
| `RA/building` | Buildings: factories, repair, power, sale, survivors | both | 3008 | 79 | ccptr, techno, type, house, mission, inline, radio, abstract +51 | house, unit, techno, infantry, aircraft, object, display, bdata +18 |
| `RA/bullet` | Projectiles | both | 484 | 23 | ccptr, abstract, type, object, coord, inline, target, facing +22 | building, ioobj, techno, house, queue, aircraft, scenario, tracker |
| `RA/anim` | Animations; some cause damage, craters, fires and further animations | both | 517 | 27 | ccptr, type, object, 2keyfram, inline, abstract, stage, heap +20 | building, infantry, unit, bullet, terrain, cell, object, queue +11 |
| `RA/terrain` | Trees and mines; fire and crumbling | both | 309 | 28 | object, ccptr, abstract, inline, type, anim, stage, heap +12 | tdata, radar, queue, scenario |
| `RA/overlay` | Walls, tiberium, crates and fences, placed on a cell | engine | 195 | 14 | cell, ccptr, type, heap, object, ini, map, abstract +13 | building, crate, odata, cell, queue, scenario, unit |
| `RA/smudge` | Craters, scorch marks and the slabs under buildings | engine | 171 | 15 | cell, ccptr, type, object, map, abstract, heap, ini +4 | building, anim, sdata, combat, queue, scenario |
| `RA/template` | Pieces of ground, placed on cells | engine | 104 | 11 | cell, ccptr, object, type, heap, abstract, map, coord +2 | map, cdata, queue, scenario |
| `RA/tarcom` | An unused turret class. Not compiled | dropped | 99 | not compiled | - | - |
| `RA/turret` | An unused turret class. Not compiled | dropped | 26 | not compiled | - | - |
| `RA/combat` | `Modify_Damage`, `Explosion_Damage`, `Wide_Area_Damage` | engine | 183 | 4 | cell, fixed, warhead, inline, object, map, coord, rules +5 | infantry, bullet, cell, techno, unit, anim, object |

### Object types and rules

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/aadata` | Aircraft types | engine | 307 | 13 | type, mixfile, heap, aircraft, ccptr, house, techno | house, aircraft, bdata, init, target, teamtype, building, conquer +1 |
| `RA/adata` | Animation types; which picture they use and which follows | engine | 2116 | 8 | fixed, type, heap, mixfile, const, object | anim, ccini, init, bullet, display, iomap, target |
| `RA/bbdata` | Projectile types | engine | 120 | 7 | type, ini, heap, mixfile, object | ccini, init, rules, target, weapon |
| `RA/bdata` | Building types, their cells and animation controls; reads the frame count of construction pictures | engine | 3123 | 24 | type, inline, ini, mixfile, building, techno, rules, heap +14 | house, building, odata, techno, unit, cell, display, scenario +11 |
| `RA/cdata` | Ground pieces: their picture, size and land type per icon | engine | 2997 | 14 | type, compat, template, heap, const, inline, mixfile, object +1 | map, cell, init, radar, vortex, display, iomap |
| `RA/hdata` | House types: names, colours, multipliers | engine | 296 | 9 | type, fixed, ini, heap, abstract, defines | nulldlg, scenario, ccini, house, init, rules, aircraft, building +5 |
| `RA/idata` | Infantry types and the frames of each action | engine | 990 | 13 | type, const, infantry, ini, heap, mixfile, techno, abstract +7 | house, scenario, building, cell, infantry, init, score, target +4 |
| `RA/odata` | Overlay types | engine | 601 | 14 | type, bdata, 2keyfram, overlay, heap, conquer, display, const +3 | cell, overlay, building, ccini, display, drive, infantry, init +11 |
| `RA/sdata` | Smudge types | engine | 261 | 12 | type, smudge, heap, 2keyfram, conquer, const, inline, mixfile +1 | cell, display, smudge, bdata, init, vortex, iomap, target +2 |
| `RA/tdata` | Terrain types | engine | 569 | 13 | type, inline, terrain, heap, 2keyfram, conquer, const, mixfile +1 | ccini, init, display, iomap, target |
| `RA/udata` | Vehicle types | engine | 936 | 13 | type, techno, mixfile, unit, heap, inline, 2keyfram, ini +3 | cell, house, scenario, unit, ccini, building, init, target +5 |
| `RA/vdata` | Ship types | engine | 318 | 13 | type, vessel, coord, heap, inline, mixfile, ccptr, face +3 | vessel, house, init, target, teamtype, building, carry, conquer |
| `RA/weapon` | Weapons | engine | 145 | 15 | heap, ini, ccini, type, warhead, bbdata, const | rules, techno, aircraft, vessel, unit, building, infantry, ccini +1 |
| `RA/warhead` | Warheads | engine | 81 | 10 | ini, fixed, heap | rules, techno, combat, ccini, infantry, unit, weapon |
| `RA/rules` | `RulesClass`: everything from RULES.INI | engine | 880 | 16 | fixed, ini, weapon, warhead, heap, ccini, const, vortex +11 | house, scenario, saveload, techno, building, nulldlg, unit, infantry +26 |
| `RA/special` | `SpecialClass`: switches of a game. Its dialog goes to the browser side | both | 332 | 10 | gadget, dialog, edit, SDLLIB/misc, SDLLIB/font, SDLLIB/mouse, slider, textbtn +14 | nulldlg, init, conquer, combat, event, scenario, globals, house +3 |

### Map

`Map` is one object with ten classes above each other, from `GScreenClass` to `MouseClass`. The engine needs the state of `map`, `display`, `radar` and `sidebar`; the rest only shows.

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/map` | `MapClass`: cells, tiberium growth, zones, crates, sight, bridges | engine | 1028 | 44 | cell, inline, object, template, vector, type, coord, conquer +26 | display, techno, house, scenario, radar, foot, unit, infantry +30 |
| `RA/cell` | `CellClass`: what stands on a cell, land type, tiberium, walls, crates | both | 1598 | 56 | techno, object, house, ccptr, type, inline, fixed, const +36 | map, display, unit, infantry, vessel, techno, drive, radar +25 |
| `RA/crate` | One crate and its timer | engine | 83 | 11 | cell, map, ftimer, overlay, fixed, rules, inline | map |
| `RA/layer` | `LayerClass`: ground, air and top; one bubble step per tick over the ground | engine | 62 | 7 | vector, dynavec, object | display, logic, conquer, init, object, scenario |
| `RA/display` | Layers, shroud and sight, edge cells for reinforcements, reading the map from INI, the limits of placement. Drawing, clicks and view go to the browser side | both | 2310 | 61 | inline, map, cell, vector, object, type, scenario, ccptr +50 | house, radar, conquer, cell, sidebar, help, techno, aircraft +20 |
| `RA/radar` | `Map_Cell`, jamming and whether radar is on. The picture goes to the browser side | both | 1443 | 47 | map, SDLLIB/gbuffer, inline, SDLLIB/drawbuff, house, display, cell, gscreen +28 | sidebar, house, power, bullet, cell, techno, map, unit +4 |
| `RA/sidebar` | What the player can build and in which factory; a finished object is ordered out here | both | 1304 | 51 | gadget, gscreen, display, shapebtn, house, audio, radar, conquer +25 | house, radar, building, cell, tab, foot, conquer, infantry +11 |
| `RA/gscreen` | Buttons, redraw flags, `Input` and `Render` | browser | 178 | 16 | gadget, SDLLIB/gbuffer, SDLLIB/drawbuff, msglist, session, SDLLIB/mouse, display, inline +1 | sidebar, conquer, radar, display, house, queue, goptions, map +22 |
| `RA/power` | Power bar | browser | 254 | 13 | house, ftimer, gadget, radar, gscreen, SDLLIB/drawbuff, SDLLIB/gbuffer, conquer +6 | sidebar, building, house |
| `RA/tab` | Tabs at the top and flashing money | browser | 163 | 11 | ftimer, sidebar, SDLLIB/gbuffer, conquer, credits, SDLLIB/drawbuff, dialog, gscreen +6 | help, taction, credits, goptions, house, mouse |
| `RA/help` | Tooltips | browser | 178 | 12 | display, ftimer, SDLLIB/font, SDLLIB/drawbuff, tab, inline, dialog, SDLLIB/gbuffer +4 | conquer, scroll, sidebar, power, radar, display, mouse, scenario |
| `RA/scroll` | Scrolling at the edge | browser | 127 | 6 | ftimer, help, inline, options, SDLLIB/gbuffer, display, face, sidebar | mouse, saveload |
| `RA/mouse` | Mouse pointer | browser | 186 | 11 | ftimer, SDLLIB/mouse, SDLLIB/shape, scroll, help, mixfile, tab | conquer, scenario, radar, init, mapsel, score, sidebar, special +5 |
| `RA/vortex` | The chronal vortex. Moving and hitting is the engine's, the picture is not | both | 595 | 27 | inline, SDLLIB/gbuffer, cell, object, map, SDLLIB/drawbuff, display, ccfile +22 | cell, rules, conquer, display, house, saveload, logic, tracker |
| `RA/credits` | The counter of money that runs up and down | browser | 125 | 4 | ftimer, scenario, fixed, audio, dialog, gscreen, tab, house +2 | tab, globals |

### Houses, teams, triggers, scenario

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/house` | `HouseClass`: money, power, production, alliances, and the computer player | engine | 4511 | 137 | heap, type, ccptr, fixed, rules, techno, ftimer, teamtype +57 | building, techno, unit, scenario, queue, infantry, cell, radar +38 |
| `RA/base` | The base that the computer rebuilds | engine | 196 | 23 | vector, cell, ini, map, pipe, straw, type, abstract +7 | building, saveload, house, scenario, globals |
| `RA/super` | Special weapons: charging and use | engine | 172 | 17 | ftimer, audio, fixed | house, sidebar, cell, infantry, taction |
| `RA/factory` | Production of one object | engine | 269 | 23 | stage, house, fixed, techno, heap, rules, ccptr, abstract +2 | building, house, sidebar, ioobj, logic, scenario |
| `RA/team` | `TeamClass`: recruiting, moving together, missions of a team | engine | 1590 | 43 | foot, ccptr, teamtype, abstract, techno, mission, target, function +25 | house, aircraft, foot, ioobj, reinf, teamtype, vessel, tevent +9 |
| `RA/teamtype` | Team types, and which team to form next | engine | 1097 | 24 | heap, ccptr, type, ini, team, aadata, house, idata +5 | team, house, reinf, ioobj, foot, taction, aircraft, scenario +5 |
| `RA/trigger` | `TriggerClass`: when a trigger fires | engine | 207 | 14 | ccptr, trigtype, tevent, heap, taction, vector, house, ftimer +7 | foot, scenario, team, infantry, logic, techno, display, object +7 |
| `RA/trigtype` | Trigger types and reading them | engine | 1408 | 16 | taction, tevent, heap, ccptr, ini, type, abstract, defines | trigger, scenario, foot, ioobj, house, tracker, building, ccini +3 |
| `RA/tevent` | Events | engine | 486 | 25 | house, ccptr, ftimer, heap, scenario, team, dialog, abstract +6 | trigtype, trigger, scenario, foot |
| `RA/taction` | Actions | engine | 534 | 22 | ccptr, house, heap, scenario, ftimer, object, tab, map +34 | trigtype, trigger, ioobj, scenario |
| `RA/reinf` | Reinforcements and air strikes | engine | 317 | 8 | teamtype, techno, object, house, abstract, aircraft, type, inline +13 | house, taction |
| `RA/scenario` | Reading a mission, `Fill_In_Data`, winning, losing, next mission. The boxes with text go to the browser side | both | 2014 | 27 | session, house, map, ftimer, rules, conquer, inline, SDLLIB/mouse +71 | init, display, saveload, nulldlg, taction, logic, credits, iomap +20 |
| `RA/carry` | Objects that go on to the next mission | engine | 85 | 5 | ccptr, type, building, infantry, link, unit, vessel, abstract +8 | scenario, saveload |
| `RA/tracker` | `Detach_This_From_All` | engine | 56 | 1 | heap, trigger, foot, trigtype, vortex, anim, building, bullet +9 | cell, map, house, object, taction, trigger |
| `RA/logic` | `LogicClass::AI`: the order of a tick | engine | 225 | 4 | scenario, ftimer, house, object, vector, fixed, trigger, heap +19 | conquer, globals, tracker |
| `RA/event` | `EventClass`: every order, and its execution | engine | 670 | 19 | target, session, house, object, abstract, techno, heap, foot +26 | queue, display, sidebar, conquer, goptions, nulldlg, building, foot +2 |
| `RA/queue` | Order queues. The part for one player is translated; the part for the network is dropped | engine | 2279 | 48 | event, session, house, abstract, ftimer, heap, msgbox, techno +34 | display, sidebar, conquer, goptions, building, session, globals, init +6 |
| `RA/session` | Kind of game and its options, list of maps. Phone book and connections are dropped | both | 1491 | 42 | ini, heap, ccfile, vector, abstract, pipe, straw, dynavec +10 | nulldlg, conquer, queue, init, scenario, house, saveload, event +30 |
| `RA/expand` | Menu of the Counterstrike and Aftermath missions | browser | 386 | 14 | list, scenario, ccfile, dialog, SDLLIB/misc, conquer, gadget, mixfile +9 | init, menus, nulldlg, saveload |
| `RA/score` | `ScoreClass`: counters for the score. The screens go to the browser side | both | 1443 | 42 | SDLLIB/gbuffer, ftimer, SDLLIB/font, house, SDLLIB/drawbuff, conquer, palette, mixfile +25 | scenario, ioobj, mapsel, cell, conquer, globals, saveload |
| `RA/saveload` | Saved games | engine | 753 | 12 | heap, conquer, session, rules, vector, pipe, scenario, straw +33 | loaddlg, event, nulldlg, queue |
| `RA/iomap` | Saving cells and map | engine | 148 | 11 | cell, scenario, map, display, pipe, straw, type, abstract +10 | saveload |
| `RA/ioobj` | Saving pointers of objects | engine | 194 | 28 | factory, teamtype, abstract, target, vector, foot, bullet, cargo +13 | saveload |
| `RA/init` | Start-up: heaps, types, random seed, archives. Menus go to the browser side | both | 2138 | 29 | session, defines, ccfile, scenario, SDLLIB/gbuffer, SDLLIB/mouse, heap, conquer +56 | nulldlg, conquer, scenario, expand, menus, mixfile, mplayer |

### Shown to and asked of the player

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/gadget` | Base class of buttons | browser | 350 | 31 | link, SDLLIB/keyboard, SDLLIB/mouse | gauge, nulldlg, list, special, edit, sidebar, statbtn, textbtn +30 |
| `RA/control` | Buttons with a number | browser | 60 | 9 | gadget | sidebar, list, drop, gauge, edit, toggle, slider, checkbox +5 |
| `RA/toggle` | Button that stays down | browser | 73 | 7 | gadget, control, SDLLIB/mouse | nulldlg, mplayer, msgbox, sounddlg, loaddlg, sidebar, goptions, visudlg +7 |
| `RA/textbtn` | Button with text | browser | 132 | 10 | gadget, SDLLIB/font, toggle, dialog, SDLLIB/drawbuff, SDLLIB/mouse, control, inline | nulldlg, mplayer, menus, sounddlg, goptions, special, gamedlg, msgbox +4 |
| `RA/shapebtn` | Button with a picture | browser | 70 | 8 | gadget, toggle, 2keyfram, SDLLIB/drawbuff, SDLLIB/mouse, conquer, control | sidebar, radar, list, drop, slider, sounddlg |
| `RA/statbtn` | Text that does not react; skirmish dialog | browser | 105 | 7 | gadget, buff, SDLLIB/drawbuff, SDLLIB/font, SDLLIB/gbuffer, dialog, SDLLIB/mouse | nulldlg |
| `RA/txtlabel` | Line of a message | browser | 40 | 4 | gadget, dialog | msglist |
| `RA/list` | List box | browser | 839 | 31 | gadget, vector, link, control, slider, shapebtn, dynavec, dialog +7 | nulldlg, colrlist, cheklist, sounddlg, drop, loaddlg, expand, mplayer |
| `RA/drop` | Drop-down list | browser | 383 | 21 | list, gadget, edit, link, control, shapebtn, 2keyfram, dialog +1 | nulldlg |
| `RA/colrlist` | List with colours | browser | 104 | 7 | list, vector, dialog, SDLLIB/drawbuff, defines, dynavec, SDLLIB/gbuffer | nulldlg |
| `RA/cheklist` | List with ticks | browser | 152 | 16 | list, defines, dialog, gadget, SDLLIB/drawbuff, SDLLIB/gbuffer | nulldlg |
| `RA/checkbox` | Tick box | browser | 41 | 4 | gadget, toggle, SDLLIB/drawbuff, SDLLIB/gbuffer, SDLLIB/mouse, control, dialog | special |
| `RA/slider` | Slider | browser | 182 | 15 | gadget, gauge, fixed, shapebtn, SDLLIB/mouse, control, dialog, link +2 | visudlg, gamedlg, list, sounddlg, nulldlg, special |
| `RA/gauge` | Gauge | browser | 242 | 19 | gadget, SDLLIB/drawbuff, SDLLIB/gbuffer, SDLLIB/mouse, control, dialog, fixed, defines | nulldlg, slider, visudlg, gamedlg, list, sounddlg, special |
| `RA/dial8` | Dial with eight positions, for the editor | dropped | 121 | 6 | gadget, control, SDLLIB/drawbuff, SDLLIB/mouse, inline, defines, dialog, SDLLIB/gbuffer +1 | - |
| `RA/edit` | Field to type in | browser | 200 | 14 | gadget, SDLLIB/font, control, dialog, SDLLIB/drawbuff, SDLLIB/mouse | nulldlg, special, drop, loaddlg |
| `RA/bar` | Progress bar; nobody uses it | dropped | 97 | 6 | fixed, SDLLIB/drawbuff, SDLLIB/gbuffer, SDLLIB/mouse | - |
| `RA/bigcheck` | Tick box of the internet dialogs | dropped | 49 | 0 | - | - |
| `RA/iconlist` | List of the internet dialogs | dropped | 422 | 0 | - | - |
| `RA/tooltip` | Tooltips of the internet dialogs. Not compiled | dropped | 243 | not compiled | - | - |
| `RA/dialog` | Boxes and `Fancy_Text_Print` | browser | 436 | 13 | defines, SDLLIB/drawbuff, conquer, SDLLIB/font, SDLLIB/gbuffer, mixfile, gadget, SDLLIB/mouse +1 | nulldlg, special, radar, menus, mplayer, msgbox, gamedlg, sounddlg +26 |
| `RA/msgbox` | Box with a question | browser | 298 | 4 | gadget, toggle, dialog, SDLLIB/mouse, SDLLIB/gbuffer, inline, SDLLIB/font, link +3 | nulldlg, queue, loaddlg, init, scenario, conquer, event, gamedlg +1 |
| `RA/msglist` | Messages at the top; the engine adds to them | browser | 612 | 24 | txtlabel, gadget, SDLLIB/font, dialog, SDLLIB/drawbuff, SDLLIB/mouse, ftimer, audio +1 | nulldlg, conquer, event, house, gscreen, queue, display, init +3 |
| `RA/menus` | Main menu | browser | 616 | 7 | SDLLIB/mouse, dialog, gadget, textbtn, SDLLIB/font, SDLLIB/window, SDLLIB/keyboard, link +16 | init |
| `RA/options` | Settings. `Normalize_Delay` makes game timers depend on the speed setting | both | 512 | 22 | ini, fixed, palette, hsv, ccfile, rgb, audio, SDLLIB/audio +2 | conquer, visudlg, techno, score, scenario, sounddlg, gamedlg, mapsel +16 |
| `RA/goptions` | Menu in the game | browser | 469 | 3 | gadget, session, palette, toggle, scenario, queue, SDLLIB/gbuffer, gscreen +18 | conquer, globals, house |
| `RA/gamedlg` | Speed settings | browser | 345 | 2 | slider, gadget, options, dialog, gauge, link, toggle, SDLLIB/misc +14 | goptions |
| `RA/sounddlg` | Sound settings | browser | 280 | 5 | list, toggle, options, theme, dialog, fixed, link, slider +14 | gamedlg |
| `RA/visudlg` | Picture settings | browser | 284 | 2 | fixed, options, slider, gadget, gauge, toggle, link, SDLLIB/misc +8 | gamedlg |
| `RA/loaddlg` | Load, save and delete | browser | 438 | 8 | vector, msgbox, list, toggle, gadget, ftimer, conquer, SDLLIB/mouse +16 | goptions, init |
| `RA/descdlg` | Description of a saved game over the network. Not compiled | dropped | 84 | 1 | - | - |
| `RA/confdlg` | Not compiled | dropped | 139 | not compiled | - | - |
| `RA/savedlg` | Header only | dropped | 28 | not compiled | - | - |
| `RA/mapsel` | Map between missions | browser | 285 | 4 | SDLLIB/audio, ftimer, scenario, mixfile, options, palette, SDLLIB/mouse, SDLLIB/wsa +14 | scenario |
| `RA/egos` | Credits at the end | browser | 443 | 8 | SDLLIB/gbuffer, palette, SDLLIB/drawbuff, defines, ccfile, vector, theme, fixed +10 | menus, scenario |
| `RA/ending` | Films at the end | dropped | 97 | 2 | - | - |
| `RA/intro` | Film at the first start | dropped | 199 | 2 | palette, SDLLIB/mouse, conquer, init, msgbox, SDLLIB/gbuffer, special, SDLLIB/audio +1 | init |
| `RA/mplayer` | Choice of a game against others; surrendering | browser | 703 | 7 | toggle, gadget, dialog, textbtn, session, SDLLIB/mouse, link, conquer +9 | goptions, init, nulldlg, conquer |
| `RA/nulldlg` | `Com_Scenario_Dialog`: the skirmish dialog. The rest is modem play and dropped | browser | 4947 | 30 | session, list, gadget, ftimer, msgbox, dialog, vector, link +44 | init, queue, mplayer, conquer |
| `RA/audio` | Sounds and voices: names and queue. Playing goes to the browser side | both | 506 | 9 | fixed, SDLLIB/audio, display, options, inline, ccfile, SDLLIB/wwstd, coord +2 | infantry, sidebar, building, house, unit, scenario, nulldlg, cell +23 |
| `RA/theme` | Music: list of songs and what plays next | browser | 251 | 20 | SDLLIB/audio, options, fixed, inline, ccfile, house, scenario, session | init, conquer, sounddlg, scenario, egos, nulldlg, rules, score +11 |
| `RA/palette` | Palette | browser | 125 | 15 | rgb, SDLLIB/palette, ftimer, SDLLIB/drawbuff | conquer, init, egos, score, scenario, options, goptions, jshell +15 |
| `RA/rgb` | Colour | browser | 155 | 13 | hsv, palette | conquer, palette, jshell, hsv, mapsel, options, score, vortex +2 |
| `RA/hsv` | Colour | browser | 89 | 10 | rgb | options, rgb |
| `SDLLIB/audio` | Decoding and playing AUD files | browser | 611 | 32 | ccfile, SDLLIB/wwstd | score, theme, audio, mapsel, conquer, init, nulldlg, nondosstub +3 |
| `SDLLIB/buffer` | Memory of a picture | browser | 45 | 5 | - | SDLLIB/drawbuff, SDLLIB/gbuffer, jshell, sprite, conquer, nondosstub, vortex |
| `SDLLIB/gbuffer` | View port into a picture | browser | 350 | 40 | SDLLIB/drawbuff, SDLLIB/buffer, SDLLIB/drawbuff_sdl, SDLLIB/iconcach | SDLLIB/drawbuff, rotbmp, score, init, sprite, radar, conquer, egos +41 |
| `SDLLIB/drawbuff` | Lines, rectangles, copying, text | browser | 946 | 26 | SDLLIB/gbuffer, 2keyfbuf, SDLLIB/font, SDLLIB/buffer, SDLLIB/drawbuff_sdl | radar, score, dialog, gauge, conquer, SDLLIB/gbuffer, egos, nulldlg +42 |
| `SDLLIB/drawbuff_sdl` | Handing the picture to the screen | browser | 92 | 7 | SDLLIB/gbuffer, SDLLIB/window | SDLLIB/drawbuff, SDLLIB/gbuffer, SDLLIB/mouse, SDLLIB/palette |
| `SDLLIB/font` | Fonts | browser | 132 | 5 | - | score, dialog, SDLLIB/drawbuff, scenario, edit, help, textbtn, menus +11 |
| `SDLLIB/iconcach` | Ground tiles | browser | 164 | 4 | SDLLIB/gbuffer | cdata, nondosstub, SDLLIB/gbuffer |
| `SDLLIB/keyboard` | Keys and clicks | browser | 516 | 11 | SDLLIB/mouse, SDLLIB/window | nulldlg, jshell, menus, house, display, gadget, radar |
| `SDLLIB/mouse` | Mouse pointer | browser | 263 | 26 | SDLLIB/drawbuff, SDLLIB/drawbuff_sdl, lcwuncmp | nulldlg, init, scenario, conquer, menus, display, gauge, msgbox +33 |
| `SDLLIB/misc` | Fading table, colour conversion. Its `IRandom` is not used | browser | 274 | 13 | SDLLIB/timer, SDLLIB/drawbuff | nulldlg, special, display, menus, expand, gamedlg, goptions, init +7 |
| `SDLLIB/palette` | Palette | browser | 9 | 1 | SDLLIB/drawbuff, SDLLIB/drawbuff_sdl, SDLLIB/mouse | palette |
| `SDLLIB/timer` | Wall clock at 60 per second | browser | 163 | 21 | - | nulldlg, jshell, SDLLIB/misc, init, menus |
| `SDLLIB/window` | Window | browser | 52 | 4 | SDLLIB/drawbuff | menus, SDLLIB/drawbuff_sdl, display, SDLLIB/keyboard |
| `SDLLIB/ww_win` | Text windows | browser | 37 | 0 | - | - |
| `RA/nondosstub` | Title picture, focus | browser | 149 | 8 | ccfile, conquer, SDLLIB/buffer, SDLLIB/drawbuff, SDLLIB/audio, SDLLIB/mouse, gscreen, palette +4 | init, conquer, egos, scenario, score |
| `RA/sprite` | Turns and scales a shape for `CC_Draw_Shape` | browser | 211 | 1 | SDLLIB/gbuffer, SDLLIB/buffer | conquer |
| `RA/rotbmp` | Turns a shape for `CC_Draw_Shape` | browser | 337 | 2 | SDLLIB/gbuffer, SDLLIB/wwstd | conquer |

### Dropped

| File | Holds | Goes to | Lines | Functions | Needs | Needed by |
|---|---|---|---|---|---|---|
| `RA/sdlstub` | Window and events of the SDL port | dropped | 75 | 5 | nondosstub, msgbox, SDLLIB/drawbuff, SDLLIB/misc, SDLLIB/mouse, SDLLIB/window, palette, SDLLIB/gbuffer +1 | init, nulldlg, conquer, 2keyfram, SDLLIB/window |
| `RA/startup` | `main`, screen mode, exit | dropped | 667 | 7 | ini, SDLLIB/drawbuff, SDLLIB/gbuffer, SDLLIB/timer, session, special, SDLLIB/misc, SDLLIB/audio +7 | init, nulldlg, saveload, mixfile, scenario, ccfile, jshell, queue |
| `RA/winstub` | Not compiled | dropped | 309 | not compiled | - | - |
| `RA/stub` | Not compiled | dropped | 6 | not compiled | - | - |
| `RA/temp` | Not compiled | dropped | 55 | not compiled | - | - |
| `RA/class` | Not compiled | dropped | 0 | not compiled | - | - |
| `RA/style` | Notes on style | dropped | 0 | not compiled | - | - |
| `RA/led` | Header only | dropped | 21 | not compiled | - | - |
| `RA/screen` | Header only | dropped | 18 | not compiled | - | - |
| `RA/message` | Header only | dropped | 29 | not compiled | - | - |
| `RA/movie` | Header only | dropped | 37 | not compiled | - | - |
| `RA/interpal` | Doubling the size of films (`blit.ts`) | browser | 216 | 5 | SDLLIB/gbuffer, ccfile, SDLLIB/mouse, function, SDLLIB/drawbuff_sdl, SDLLIB/wwstd, SDLLIB/misc | mapsel, score, nondosstub, conquer |
| `RA/mci` | Films | dropped | 191 | 0 | - | - |
| `RA/mcimovie` | Films | dropped | 192 | 0 | - | - |
| `RA/mpgset` | Films | dropped | 395 | 7 | toggle, gadget, ini, list, textbtn, SDLLIB/misc, SDLLIB/mouse, dialog +8 | - |
| `WINVQ` | Player for VQA films | formats | 6483 | 67 | SDLLIB/audio, lcwuncmp, nondosstub, SDLLIB/drawbuff, SDLLIB/font | init, conquer |
| `RA/mpu` | Clock of the processor | dropped | 20 | 0 | - | - |
| `RA/getcpu` | Not compiled | dropped | 15 | not compiled | - | - |
| `RA/dpmi` | DOS. Not compiled | dropped | 194 | not compiled | - | - |
| `RA/key` | The first release's keyboard; `SDLLIB/keyboard` replaces it. Not compiled | dropped | 819 | not compiled | - | - |
| `RA/winasm` | Doubling the size of films (`blit.ts`) | browser | 79 | 4 | - | only what is dropped |
| `RA/bench` | Time measurement | dropped | 65 | 10 | ftimer | - |
| `RA/debug` | Debugging keys | dropped | 398 | 0 | - | - |
| `RA/monoc` | Second, monochrome screen for debugging | dropped | 558 | 43 | inline, nondosstub | queue, init, nulldlg, base, conquer, globals, jshell, vessel |
| `RA/memcheck` | Debugging | dropped | 1215 | not compiled | - | - |
| `RA/w95trace` | Debugging. Not compiled | dropped | 80 | not compiled | - | - |
| `RA/version` | Version text and number; the engine needs the constant for saved games | dropped | 414 | 15 | conquer | nulldlg, globals, goptions, menus |
| `RA/mapedit` | Editor | dropped | 1197 | 2 | mouse, map | - |
| `RA/mapeddlg` | Editor | dropped | 1580 | 0 | - | - |
| `RA/mapedplc` | Editor | dropped | 787 | 0 | - | - |
| `RA/mapedsel` | Editor. Not compiled | dropped | 232 | not compiled | - | - |
| `RA/mapedtm` | Editor | dropped | 420 | 0 | - | - |
| `RA/adpcm` | Sound decompression for DOS; `SDLLIB/audio` replaces it. Not compiled | dropped | 48 | not compiled | - | - |
| `RA/bmp8` | Windows pictures. Not compiled | dropped | 131 | not compiled | - | - |
| `RA/dibapi` | Windows pictures | dropped | 67 | not compiled | - | - |
| `RA/dibfile` | Windows pictures. Not compiled | dropped | 226 | not compiled | - | - |
| `RA/dibutil` | Windows pictures. Not compiled | dropped | 544 | not compiled | - | - |
| `RA/surface` | DirectDraw. Not compiled | dropped | 89 | not compiled | - | - |
| `RA/bufferx` | Header only | dropped | 32 | not compiled | - | - |
| `RA/dtable` | Table of the sound decompression. Not compiled | dropped | 1426 | not compiled | - | - |
| `RA/itable` | Table of the sound decompression. Not compiled | dropped | 1426 | not compiled | - | - |
| `RA/inibin` | Not compiled | dropped | 1 | not compiled | - | - |
| `RA/inicode` | Not compiled | dropped | 186 | not compiled | - | - |
| `RA/netdlg` | Network: dialogs | dropped | 4758 | 20 | session, vector, list, ftimer, inline, link, msglist, gauge +42 | nulldlg, conquer, init, queue |
| `RA/connect` | Network | dropped | 361 | 20 | ftimer, SDLLIB/timer | only what is dropped |
| `RA/connmgr` | Network | dropped | 34 | 2 | - | only what is dropped |
| `RA/combuf` | Network | dropped | 596 | 25 | - | only what is dropped |
| `RA/comqueue` | Network. Not compiled | dropped | 503 | not compiled | - | - |
| `RA/field` | Network: statistics | dropped | 157 | 11 | - | only what is dropped |
| `RA/packet` | Network: statistics | dropped | 194 | 22 | - | only what is dropped |
| `RA/stats` | Network: statistics | dropped | 566 | 3 | house, ccptr, heap, session, type, techno, SDLLIB/timer, infantry +8 | conquer, queue |
| `RA/ipx` | Network | dropped | 566 | 1 | - | only what is dropped |
| `RA/ipx95` | Network. Not compiled | dropped | 127 | not compiled | - | - |
| `RA/ipxaddr` | Network | dropped | 185 | 16 | - | conquer, session, init |
| `RA/ipxconn` | Network | dropped | 429 | 11 | - | only what is dropped |
| `RA/ipxgconn` | Network | dropped | 223 | 9 | - | only what is dropped |
| `RA/ipxmgr` | Network | dropped | 963 | 33 | session, vector, event | conquer, mplayer, house, globals, init, session |
| `RA/nullconn` | Modem | dropped | 141 | 7 | - | only what is dropped |
| `RA/nullmgr` | Modem | dropped | 1329 | 41 | nulldlg, msgbox, dialog, SDLLIB/gbuffer, gadget, SDLLIB/misc, inline, session +7 | nulldlg, conquer, score, init, queue, globals |
| `RA/seqconn` | Network. Not compiled | dropped | 228 | not compiled | - | - |
| `RA/noseqcon` | Network. Not compiled | dropped | 291 | not compiled | - | - |
| `RA/tenmgr` | Network. Not compiled | dropped | 391 | not compiled | - | - |
| `RA/ccten` | Network. Not compiled | dropped | 266 | not compiled | - | - |
| `RA/ccmpath` | Network. Not compiled | dropped | 191 | not compiled | - | - |
| `RA/mpmgrd` | Network. Not compiled | dropped | 307 | not compiled | - | - |
| `RA/mpmgrw` | Network. Not compiled | dropped | 270 | not compiled | - | - |
| `RA/mplib` | Network. Not compiled | dropped | 85 | not compiled | - | - |
| `RA/mplpc` | Network. Not compiled | dropped | 82 | not compiled | - | - |
| `RA/sendfile` | Network: sending a map | dropped | 488 | 3 | session, gauge, dialog, ftimer, gadget, ccfile, SDLLIB/misc, SDLLIB/gbuffer +8 | nulldlg |
| `RA/tcpip` | Network | dropped | 541 | 0 | - | only what is dropped |
| `RA/internet` | Network | dropped | 502 | 7 | session, special, dialog, palette, ccfile, gadget, init, msgbox +10 | conquer, queue, init |
| `RA/udpaddr` | Network | dropped | 126 | 1 | dialog, link, list, SDLLIB/misc, SDLLIB/mouse, colrlist, gadget, init +7 | - |
| `RA/fakesock` | Network | dropped | 7 | not compiled | - | - |
| `RA/wspipx` | Network | dropped | 221 | 6 | - | - |
| `RA/wspudp` | Network | dropped | 241 | 8 | vector, dynavec | init |
| `RA/wsproto` | Network | dropped | 303 | 23 | dynavec, vector | init |
| `RA/_wsproto` | Network | dropped | 7 | 0 | - | init |
| `RA/ccdde` | Internet lobby. Not compiled | dropped | 166 | not compiled | - | - |
| `RA/dde` | Internet lobby. Not compiled | dropped | 227 | not compiled | - | - |
| `RA/cominit` | Internet lobby. Not compiled | dropped | 20 | not compiled | - | - |
| `RA/rawolapi` | Internet lobby | dropped | 576 | 0 | - | - |
| `RA/wolapiob` | Internet lobby | dropped | 508 | 0 | - | - |
| `RA/wol_cgam` | Internet lobby | dropped | 250 | 0 | - | - |
| `RA/wol_chat` | Internet lobby | dropped | 828 | 0 | - | - |
| `RA/wol_dnld` | Internet lobby | dropped | 161 | 0 | - | - |
| `RA/wol_gsup` | Internet lobby | dropped | 1178 | 2 | session, vector | nulldlg |
| `RA/wol_logn` | Internet lobby | dropped | 303 | 0 | - | - |
| `RA/wol_main` | Internet lobby | dropped | 188 | 0 | - | - |
| `RA/wol_opt` | Internet lobby | dropped | 147 | 0 | - | - |
| `RA/woldebug` | Internet lobby | dropped | 8 | not compiled | - | - |
| `RA/woledit` | Internet lobby | dropped | 71 | 0 | - | - |
| `RA/wolstrng` | Internet lobby | dropped | 759 | 0 | - | goptions, event, expand, menus, scenario |
| `RA/seditdlg` | Internet lobby | dropped | 251 | 0 | - | - |
| `SDLLIB/net_select` | Network | dropped | 90 | 11 | fixed | SDLLIB/window |
| `SDLLIB/wincomm` | Modem | dropped | 244 | 25 | - | nulldlg |
| `SDLLIB/modemreg` | Modem | dropped | 22 | 8 | - | nulldlg |
| `SDLLIB/playcd` | CD | dropped | 38 | 5 | - | conquer, globals |
<!-- end -->

## Classes

The first base is the branch; further bases follow after `+`. TypeScript has one base per class, so those with `+` need a decision before anybody starts on them.

<!-- derived:classes -->
```
AbstractClass  (abstract.h)
  ObjectClass  (object.h)
    AnimClass + StageClass  (anim.h)
    BulletClass + FlyClass + FuseClass  (bullet.h)
    MissionClass  (mission.h)
      RadioClass  (radio.h)
        TechnoClass + FlasherClass + StageClass + CargoClass + DoorClass  (techno.h)
          BuildingClass  (building.h)
          FootClass  (foot.h)
            AircraftClass + FlyClass  (aircraft.h)
            DriveClass  (drive.h)
              UnitClass  (unit.h)
              VesselClass  (vessel.h)
            InfantryClass  (infantry.h)
    OverlayClass  (overlay.h)
    SmudgeClass  (smudge.h)
    TemplateClass  (template.h)
    TerrainClass + StageClass  (terrain.h)
  TeamClass  (team.h)
AbstractTypeClass  (type.h)
  HouseTypeClass  (type.h)
  ObjectTypeClass  (type.h)
    AnimTypeClass  (type.h)
    BulletTypeClass  (type.h)
    OverlayTypeClass  (type.h)
    SmudgeTypeClass  (type.h)
    TechnoTypeClass  (type.h)
      AircraftTypeClass  (type.h)
      BuildingTypeClass  (type.h)
      InfantryTypeClass  (type.h)
      UnitTypeClass  (type.h)
      VesselTypeClass  (type.h)
    TemplateTypeClass  (type.h)
    TerrainTypeClass  (type.h)
  TeamTypeClass  (teamtype.h)
  TriggerTypeClass  (trigtype.h)
BasicTimerClass  (ftimer.h)
  CDTimerClass  (ftimer.h)
  TTimerClass  (ftimer.h)
BufferClass  (SDLLIB/include/buffer.h)
CargoClass  (cargo.h)
DoorClass  (door.h)
FixedHeapClass  (heap.h)
  FixedIHeapClass  (heap.h)
    TFixedIHeapClass  (heap.h)
  TFixedHeapClass  (heap.h)
FlasherClass  (flasher.h)
FlyClass  (fly.h)
FuseClass  (fuse.h)
GScreenClass  (gscreen.h)
  MapClass  (map.h)
    DisplayClass  (display.h)
      RadarClass  (radar.h)
        PowerClass  (power.h)
          SidebarClass  (sidebar.h)
            TabClass  (tab.h)
              HelpClass  (help.h)
                ScrollClass  (scroll.h)
                  MouseClass  (mouse.h)
GenericList  (listnode.h)
  List  (listnode.h)
GenericNode  (listnode.h)
  Node  (listnode.h)
    INIClass::INIEntry  (ini.h)
    INIClass::INISection  (ini.h)
    MixFileClass  (mixfile.h)
GraphicViewPortClass  (SDLLIB/include/gbuffer.h)
  GraphicBufferClass + BufferClass  (SDLLIB/include/gbuffer.h)
INIClass  (ini.h)
  CCINIClass  (ccini.h)
LinkClass  (link.h)
  CarryoverClass  (carry.h)
  GadgetClass  (gadget.h)
    ControlClass  (control.h)
      EditClass  (edit.h)
        DropListClass  (drop.h)
        PWEditClass  (special.cpp)
      GaugeClass  (gauge.h)
        SliderClass  (slider.h)
        TriColorGaugeClass  (gauge.h)
      ListClass  (list.h)
        CheckListClass  (cheklist.h)
        ColorListClass  (colrlist.h)
        EListClass  (expand.cpp)
        MusicListClass  (sounddlg.cpp)
      SidebarClass::StripClass::SelectClass  (sidebar.h)
      ToggleClass  (toggle.h)
        CheckBoxClass  (checkbox.h)
        ShapeButtonClass  (shapebtn.h)
        TextButtonClass  (textbtn.h)
    DisplayClass::TacticalClass  (display.h)
    PowerClass::PowerButtonClass  (power.h)
    RadarClass::RTacticalClass  (radar.h)
    SidebarClass::SBGadgetClass  (sidebar.h)
    StaticButtonClass  (statbtn.h)
    TextLabelClass  (txtlabel.h)
OptionsClass  (options.h)
  GameOptionsClass  (goptions.h)
Pipe  (pipe.h)
  Base64Pipe  (b64pipe.h)
  BlowPipe  (blowpipe.h)
  BufferPipe  (xpipe.h)
  FilePipe  (xpipe.h)
  LCWPipe  (lcwpipe.h)
  LZOPipe  (lzopipe.h)
  SHAPipe  (shapipe.h)
ScoreAnimClass  (score.h)
  ScoreCredsClass  (score.h)
  ScorePrintClass  (score.h)
  ScoreScaleClass  (score.h)
  ScoreTimeClass  (score.h)
StageClass  (stage.h)
  FactoryClass  (factory.h)
  SidebarClass::StripClass  (sidebar.h)
Straw  (straw.h)
  Base64Straw  (b64straw.h)
  BlowStraw  (blwstraw.h)
  BufferStraw  (xstraw.h)
  FileStraw  (xstraw.h)
  LCWStraw  (lcwstraw.h)
  LZOStraw  (lzostraw.h)
  PKStraw  (pkstraw.h)
  RandomStraw  (rndstraw.h)
  SHAStraw  (shastraw.h)
TimerClass  (SDLLIB/include/timer.h)
  CountDownTimerClass  (SDLLIB/include/timer.h)
VectorClass  (vector.h)
  DynamicVectorClass  (vector.h)
    LayerClass  (layer.h)
      LogicClass  (logic.h)
WWKeyboardClass  (SDLLIB/include/keyboard.h)
  KeyboardClass  (jshell.h)
xTargetClass  (target.h)
  TargetClass  (target.h)
```

Without a base and without heirs: ActionChoiceClass, BaseClass, BaseNodeClass, BitmapClass, BlowfishEngine, BooleanVectorClass, Buffer, CCPtr, CRCEngine, CellClass, ChannelState, CheckObject, ChronalVortexClass, CrateClass, CreditClass, CrewClass, DifficultyClass, EObjectClass, EgoClass, EventChoiceClass, EventClass, FacingClass, Fame, FileEntryClass, FrameTimerClass, GameControlsClass, HSVClass, HouseClass, HouseClass::BuildChoiceClass, HouseStaticClass, IconsetClass, IndexClass, IndexClass::NodeElement, InfantryAnim, InitClass, Int, Int::RemainderTable, LoadOptionsClass, MessageListClass, MissionControlClass, MixFileClass::SubBlock, MouseClass::MouseStruct, MultiMission, NoInitClass, NodeNameTag, PKey, PaletteClass, PhoneEntryClass, QueueClass, RGBClass, RandomClass, Rect, RegionClass, RulesClass, SHAEngine, ScenarioClass, ScoreClass, SessionClass, SmartPtr, SoundControlsClass, SpecialClass, SuperClass, SurfaceMonitorClass, SystemTimerClass, TActionClass, TDEventClass, TEventClass, TPoint2D, TeamMemberClass, TeamMissionClass, ThemeClass, TriggerClass, UserTimerClass, VisualControlsClass, WPPOINT, WWMessageBox, WWMouseClass, WarheadTypeClass, WeaponTypeClass, WinTimerClass, fixed, point.
<!-- end -->

## Where the fork is not the first release

A comparison of every compiled file with Electronic Arts' first release, without white space. Beside loop variables, `NULL` and headers, these differ in files of the engine:

| Place | First release | Fork |
|---|---|---|
| `FootClass::Find_Path` | Edge paths of up to `MAX_MLIST_SIZE + 2` steps; `threat_stage` starts undefined | Up to `MAX_MLIST_SIZE`; `threat_stage` starts at 0 |
| `TechnoClass::Base_Is_Attacked`; `Enter_Idle_Mode` of infantry, vehicles and ships | `MissionControl[Mission]` is read for `MISSION_NONE` too, one before the table | `MISSION_NONE` is checked first |
| `CellClass::Adjacent_Cell` | Asks the neighbour for its number, even beyond the end of the cells | Computes the neighbour's number and returns the cell itself if that is outside |
| `coord.cpp`, `jshell.h`, `lcwuncmp.cpp`, `2keyfbuf.cpp` | Assembly | C++ |
| `face.h` | `DirType` as wide as the compiler likes | One byte |
| `target.h`, `Invalidate` | Number -1 | All 24 bits set, the same |
| `rules.cpp` | Constants such as `fixed::_1_2` | `fixed(1, 2)`, the same |

The comparison runs against the fork, so the fork's side of the first three rows is the one to translate.

## The work in pieces

Each file of the engine is in exactly one piece. "After" names the pieces that must exist before the piece can be proven; it can be written earlier, against the declarations in the headers. "Uses most" is derived. Lines count the whole C++ file, also the half that goes to the browser.

Before the pieces, one agent settles for all: the shape of the classes with several bases, the order in which the modules load (a base before its heirs), the globals, and the declarations of all classes from the headers. Then all pieces of one step can go side by side.

- **Step A, 1 to 6:** needs nothing. Proven alone, against the original's own output.
- **Step B, 7 to 18:** types, rules, map, the base of all objects, the tick, and reading a mission. Proven when the state before the first tick is the same. That also needs the constructors, `Read_INI` and `Unlimbo` of every class in step C, so these come first in their pieces.
- **Step C, 19 to 29:** the objects and houses, in the order in which missions meet them: first everything stands guard, then it drives, fires and dies.
- **Step D, 30 to 33:** what makes a mission go on: teams, triggers, orders, the player's production.
- **Step E, 34:** needs a running game.

<!-- derived:pieces -->
| No. | Piece | Files | Work | After | Lines | Uses most |
|---|---|---|---|---|---|---|
| 1 | Numbers | `fixed`, `random`, `coord`, `facing`, `face`, `inline`, `ftimer`, `rect`, `crc` | Widths, rounding, the generator, directions, distances, timers over `Frame` | - | 1346 | 17, 6 |
| 2 | Constants and globals | `defines`, `const`, `externs`, `globals`, `function`, `language`, `SDLLIB/wwstd` | Enums, tables, the one place where the globals live | - | 4659 | 32, 17, 4, 5, 16, 25 |
| 3 | Containers and targets | `vector`, `dynavec`, `heap`, `link`, `ccptr`, `target`, `region`, `jshell` | Numbered slots, active lists, `TARGET` | 1, 2 | 1965 | 10, 9, 8, 13, 14, 4 +1 |
| 4 | Archives | `mixfile`, `ccfile`, `ramfile`, `straw`, `pipe`, `xstraw`, `xpipe`, `buff`, `blowfish`, `blowpipe`, `blwstraw`, `pk`, `pkstraw`, `int`, `mp`, `rndstraw`, `sha`, `shapipe`, `shastraw`, `search`, `listnode` | Read a file out of plain and encrypted MIX files | - | 3868 | 16, 17 |
| 5 | INI and compression | `ini`, `ccini`, `readline`, `base64`, `b64pipe`, `b64straw`, `lcw`, `lcwuncmp`, `lcwpipe`, `lcwstraw`, `lzo`, `lzo1x`, `lzo1x_c`, `lzo1x_d`, `lzo_conf`, `lzoconf`, `lzopipe`, `lzostraw`, `SDLLIB/iff` | Entries with their order and defaults, typed values, LCW, LZO, Base64 | 4 | 2620 | 4, 10, 16, 33, 8, 9 +2 |
| 6 | Pictures as data | `2keyfram`, `compat`, `SDLLIB/shape`, `SDLLIB/tile`, `SDLLIB/wsa`, `SDLLIB/dipthong` | Frame counts and sizes for the engine, frames for the browser, icon sets, texts | 4 | 1247 | 4, 5 |
| 7 | Type classes, small tables | `type`, `aadata`, `hdata`, `udata`, `vdata`, `bbdata` | The base classes of all types; aircraft, houses, vehicles, ships, projectiles | 2, 3 | 2741 | 5, 4, 19, 24, 28, 29 +4 |
| 8 | Building types | `bdata` | Occupied and overlapped cells, exits, animation controls | 6, 7 | 3123 | 5, 4, 19, 26, 14, 10 +4 |
| 9 | Infantry and animation types | `idata`, `adata` | Frames per action, animation chains | 7 | 3106 | 23, 4, 5, 19, 13, 14 +1 |
| 10 | Ground types | `cdata`, `odata`, `sdata`, `tdata` | Templates with land type per icon, overlays, smudges, terrain | 6, 7 | 4428 | 18, 6, 8, 16, 4, 15 |
| 11 | Rules | `rules`, `weapon`, `warhead`, `special` | RULES.INI into every type | 5, 7 | 1438 | 5, 20, 16, 32, 19, 18 +2 |
| 12 | Base of the objects | `abstract`, `object`, `mission`, `radio`, `cargo`, `door`, `flasher`, `stage`, `crew` | Limbo and unlimbo, marking, damage, falling, missions, radio | 3 | 1580 | 19, 29, 26, 5, 14, 15 +9 |
| 13 | Cell | `cell`, `crate` | Occupiers and overlappers, land type, tiberium, walls, crates | 10, 12 | 1681 | 19, 29, 15, 14, 10, 33 +13 |
| 14 | Map | `map`, `layer` | Zones, growth, sight, bridges, nearby cells, layers and their order | 13 | 1090 | 13, 18, 16, 10, 29, 5 +6 |
| 15 | Map above the map | `display`, `radar` | Shroud, looking, edge cells, limits of placement, the map section of a mission | 14 | 3753 | 14, 13, 29, 17, 19, 32 +15 |
| 16 | The tick | `logic`, `tracker`, `conquer`, `options` | `Main_Loop` without the screen, `Logic.AI`, letting go of a deleted object, `Normalize_Delay` | 3 | 4655 | 32, 5, 21, 4, 19, 17 +16 |
| 17 | Missions | `scenario`, `init`, `carry`, `score` | Reading a mission, start-up, seed, win and loss, next mission, skirmish | 5, 11, 15 | 5680 | 32, 16, 4, 29, 14, 31 +18 |
| 18 | Things on the ground | `anim`, `terrain`, `overlay`, `smudge`, `template` | Animations with damage, fire, walls, craters, ground | 12, 13 | 1296 | 13, 14, 5, 6, 15, 10 +9 |
| 19 | Techno | `techno` | Targets and threat, firing, cloaking, crew, retaliation, kills | 11, 14, 16, 17 | 2932 | 29, 14, 13, 16, 5, 26 +16 |
| 20 | Projectiles and damage | `bullet`, `fly`, `fuse`, `combat`, `vortex` | Flight, homing, explosion, damage to an area, the chronal vortex | 18, 19 | 1381 | 13, 14, 15, 19, 18, 23 +10 |
| 21 | Foot | `foot`, `findpath` | Missions of what moves, paths | 19 | 1732 | 19, 14, 31, 13, 29, 30 +8 |
| 22 | Drive | `drive` | Tracks, turning, blocked cells; trap 2 | 21 | 1464 | 21, 19, 13, 14, 29, 24 +4 |
| 23 | Infantry | `infantry` | Actions, fear, dogs, engineers, spies | 21 | 2188 | 19, 21, 13, 29, 14, 26 +15 |
| 24 | Vehicles | `unit` | Harvesting, unloading, deploying, crushing | 22 | 2561 | 19, 21, 29, 13, 14, 22 +16 |
| 25 | Production and special weapons | `factory`, `super`, `base` | Paying per stage, charging, the base to rebuild | 12 | 637 | 29, 4, 19, 5, 13, 14 +3 |
| 26 | Buildings | `building` | Construction, factories, repair, sale, survivors, docking | 19, 25 | 3008 | 19, 29, 18, 14, 25, 8 +17 |
| 27 | Aircraft | `aircraft` | Attack runs, landing, reloading, passengers | 20, 21 | 2281 | 19, 21, 14, 29, 30, 13 +12 |
| 28 | Ships | `vessel` | Submarines, transports, carrier, repair | 20, 22 | 1138 | 19, 21, 13, 29, 14, 22 +11 |
| 29 | House | `house` | Money, power, triggers of a house, the computer player | 25, 26 | 4511 | 19, 30, 25, 32, 33, 14 +17 |
| 30 | Teams | `team`, `teamtype` | Recruiting, moving together, team missions | 21 | 2687 | 21, 19, 24, 29, 17, 14 +11 |
| 31 | Triggers | `trigger`, `trigtype`, `tevent`, `taction`, `reinf` | Events, actions, reinforcements | 29, 30 | 2952 | 30, 29, 17, 19, 14, 13 +12 |
| 32 | Orders | `event`, `queue`, `session` | Events, their queue for one player, kind of game | 29 | 4440 | 29, 4, 5, 19, 21, 18 +13 |
| 33 | Sidebar and signals | `sidebar`, `audio` | What can be built, `PLACE` events; the queue of sounds and speech | 25, 32 | 1810 | 15, 32, 29, 16, 25, 4 |
| 34 | Saved games | `saveload`, `iomap`, `ioobj` | Save and load, checked against a file of the original | all | 1095 | 4, 16, 17, 32, 29, 13 +13 |
<!-- end -->

The browser side works on its own files. A file that goes to both sides has its drawing half here.

<!-- derived:browser-pieces -->
| No. | Piece | Files | Work | Lines | Uses most |
|---|---|---|---|---|---|
| B1 | Canvas | `2keyfbuf`, `palette`, `rgb`, `hsv`, `jshell`, `conquer`, `filepcx`, `nondosstub`, `sprite`, `rotbmp`, `dialog`, `options`, `SDLLIB/buffer`, `SDLLIB/gbuffer`, `SDLLIB/drawbuff`, `SDLLIB/drawbuff_sdl`, `SDLLIB/font`, `SDLLIB/iconcach`, `SDLLIB/misc`, `SDLLIB/palette`, `SDLLIB/timer`, `SDLLIB/window`, `SDLLIB/ww_win` | `CC_Draw_Shape` with fading and shadow, text, palette and its cycling, fading tables | 9082 | B6, B4, B3, B5, B7 |
| B2 | The field | `gscreen`, `display`, `cell`, `object`, `techno`, `unit`, `infantry`, `aircraft`, `vessel`, `building`, `bullet`, `anim`, `terrain`, `vortex` | Ground, shroud, `Draw_It` and `Shape_Number` of every class, health bars | 20916 | B5, B6, B3, B7, B4 |
| B3 | Around the field | `sidebar`, `radar`, `power`, `tab`, `help`, `credits`, `msglist` | Sidebar, radar picture, power bar, money, tooltips, messages | 4079 | B4, B5, B7, B6 |
| B4 | Input | `scroll`, `mouse`, `gadget`, `control`, `toggle`, `textbtn`, `shapebtn`, `statbtn`, `txtlabel`, `SDLLIB/keyboard`, `SDLLIB/mouse` | Selecting, ordering, scrolling, pointer. `Keyboard_Process`, `Handle_Team` and the clicks of `DisplayClass::TacticalClass` come here, each in a file of its own | 1922 | B3 |
| B5 | Sound | `audio`, `theme`, `SDLLIB/audio` | AUD, effects with place and volume, speech, music | 1368 | B6, B7 |
| B6 | Menus and dialogs | `menus`, `init`, `mplayer`, `nulldlg`, `session`, `special`, `goptions`, `gamedlg`, `sounddlg`, `visudlg`, `loaddlg`, `expand`, `msgbox`, `list`, `drop`, `colrlist`, `cheklist`, `checkbox`, `slider`, `gauge`, `edit` | Main menu, skirmish, options, loading and saving | 14870 | B4, B7, B5, B3 |
| B7 | Between missions | `score`, `mapsel`, `egos`, `scenario` | Briefing, score, map selection, credits | 4185 | B6, B4, B5, B3 |
<!-- end -->
