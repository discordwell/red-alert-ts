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
node judge/run.ts --player 7 --skirmish random --plan wild   # the player does what players rarely do, and looks for what stops the game
node judge/run.ts --clicker 7 --ticks 2000     # a player with mouse and keyboard: what each click orders, selects and scrolls has to be the same too
node judge/missions/SCU90EA.ts ../made && RA_DATA=../made node judge/run.ts SCU90EA --clicker 0 --ticks 4200   # a mission of our own, and its own player
node judge/missions/SCG95EA.ts ../made && RA_DATA=../made node judge/run.ts ../made/SCG95EA.txt        # one whose play is a file of orders
node judge/missions/scripts.ts ../made && RA_DATA=../made node judge/run.ts SCG72EA SCG73EA SCG75EA SCG76EA SCG78EA --ticks 14000    # and those with every trigger and team
RA_DATA=../chance node judge/run.ts $(node judge/missions/chance.ts ../chance 400 32) --ticks 9000    # missions by chance, full of teams and triggers: they look for what stops the game
node judge/missions/SCM97EA.ts ../made && RA_DATA=../made node judge/run.ts SCM97EA --clicker 0 --ticks 6000 --skirmish "2 0 10000 1 0 1 0 1 10 0"    # and a map
node judge/missions/rules.ts ../flags flags && RA_DATA=../flags node judge/run.ts --skirmish random --player 3 --plan wild    # other rules for all missions and maps: capture the flag, crates everywhere, little room, or the expansions installed
node judge/run.ts judge/clicks/SCM02EA-won.txt   # and a whole play with the mouse, made in a browser: here a skirmish, won against two computers
node judge/run.ts --player 7 --saved "300 1000"  # the port saves before these ticks, plays another mission, and goes on with the saved game
node judge/plays/generate.ts SCU04EA -plan win -difficulty 0 -ticks 60000 -watch 5000 -out play.txt    # a general plays a mission
node judge/run.ts play.txt                      # and both sides play it again
node judge/plays/generate.ts SCU04EA -difficulty 0 -play play.txt -ticks 9000 -plan nothing -look all -out part.txt        # shows the map in tick 9000
node judge/plays/generate.ts SCU04EA -difficulty 0 -play play.txt -after 9000 -plan win -script my.ts -out other.txt        # goes on from there in another way
node judge/run.ts --plays                       # every whole play that is kept in judge/orders and judge/clicks, and which orders no person could have given
node judge/run.ts --out judge/results/port.json && node judge/table.ts    # the table in README.md
NODE_V8_COVERAGE=cover node judge/run.ts --plays && node judge/coverage.ts cover    # which lines of the port no judged run has reached
node judge/detail.ts SCG01EA 77           # what the original does in tick 77, function by function
node judge/detail.ts SCG01EA 77 UNIT 1    # and only to this vehicle
```

What both show is compared by another program. It needs `python3`, `nasm` and the variant `picture`:

```sh
tools/original/build.sh ../original-source build/original picture
node judge/picture.ts                                    # every mission, the first 1000 ticks
node judge/picture.ts SCG01EA --ticks 5000 --save ../pages
node judge/picture.ts SCG99EA --orders ../made/SCG99EA.txt --ticks 1800    # a mission of our own to look at, made as above
node judge/picture.ts --player 7 --clicker 7             # with orders and clicks by chance
node judge/picture.ts SCG01EA --difficulty 0 --ticks 2120 --orders judge/orders/campaign-ways-allied-1.txt   # with all that is shown between two missions
```

For the bar at the top, the field, the radar, the sidebar and the palette it names the first tick that differs, how many pixels do, and the rectangle
around them. Behind `NEXT` it compares the announcement, the score, the name, the map and, at the end of a campaign, the names of the makers, one page for each
sixtieth of a second, with numbers that count down from -1. `--save` writes both pages and their difference as PNG. They hold the game's art, so it refuses a folder inside the repository.

The films are compared by a third one. It takes all films of a folder, loose or in `MOVIES1.MIX`, `MOVIES2.MIX` or a disc's `MAIN.MIX`, and holds every picture, palette and
sample against `ffmpeg` (5.1 or later), or against the original's own player with its own assembly:

```sh
node tools/films.ts /folder/with/films --part 1/8        # it says into how many parts to split them
tools/original/build.sh ../original-source build/original film
node tools/films.ts /folder/with/films --original build/original/film/film
```

Where the two disagree, the original decides. `ffmpeg` rounds a step of the sound in another way, so its samples drift off by some hundred; `films.ts` works both ways out from the
same bytes. `ffmpeg` also uses a whole codebook in the middle of a film one picture too early and leaves out packed palettes. No film that was looked at so far has either.

A run that crashes, stops early or cannot load is reported as `FAILED`, never as an agreement. `run.ts` can also hold the original against itself
(`--port native`), against its WASM build (`--port wasm`), or against a copy with a planted fault (`--port native --fault "77 draw"`).

## Files

| File | What |
|---|---|
| `format.ts` | The record that both sides write once per tick, and the file of orders |
| `port.ts` | Plays the port. Its `Engine` says what the engine has to export |
| `compare.ts` | Holds two records against each other |
| `coverage.ts` | Says which lines of the port no judged run has reached: nothing has ever held them against the original |
| `plays/` | Players who watch the port play and give orders. `hands.ts` is their mouse and keyboard, `player.ts` and `paths.ts` what they see. `random.ts` does things by chance, `wild.ts` what players rarely do, `clicker.ts` clicks on the screen by chance, `loser.ts` wants to lose, `general.ts` to win, with a script for each mission that asks for more than beating everybody (`missions.ts`). `look.ts` shows the map as text. `generate.ts` starts them |
| `orders/` | Whole plays: for each mission orders that win it and orders that lose it, all of which a person could have given. The lost ones are battles that the general loses on hard, where a mission lasts long enough for one. The first line says which run it is. The order `NEXT 0` in the tick that wins a mission goes on to the next one with what is left, by the first spot on the map (`NEXT 1` by the second): the second ant mission has nothing without the first. Whole campaigns, won mission by mission, are in `campaign-*`: behind the last `NEXT` the game is `over`. `campaign-ways-*` go through both campaigns and the ant missions by every way of the map, and win each mission at once with `WIN`. Two of them also begin each mission anew with `AGAIN`, as the menu does, or a player who has lost |
| `missions/`, `made.ts` | Made-up missions for what no mission of the game holds, written from plain numbers beside a copy of the data. The script of each may also hold a player, number 0 of the clicker, who does what the mission is there for. `SCU90EA`: every special weapon, and everybody for whom the pointer changes. `SCG90EA`: a map that is smaller than the field. `SCM90EA`, a map for a skirmish: two spies look into the radars of the computers. All three are for `--clicker 0`, and their pictures are the same too (`picture.ts`). `SCG95EA`: houses and buildings, with spies, engineers, C4, yards that pack up, and nine computers that build, fight, sell or want dogs at the edge of the map, and choose their enemies. `SCG96EA`: rules of its own, and a player who gives up. `SCG97EA`: demolition trucks under the iron curtain and the chronosphere, a chrono tank, a carrier and a submarine that sink, and a base that hangs over the corner of the map. `SCG98EA`: an airfield that is taken as a plane lands. `SCG99EA`: a gallery for `picture.ts`, with buildings that are nearly gone and a clock. `SCM98EA`: a flag that finds no place, with the rules `flags`. `SCM85EA`, with them too: a tank that cloaks brings the flag of a computer home. `rules.ts` is no mission: it writes an AFTRMATH.INI beside the data, with other rules for all of them. `SCG79EA`: a yard in water that packs up, a building that takes room for ore away, and more kinds of buildings than the sidebar has places for. `SCM97EA`, a map for a skirmish: a player who clicks where something is just about to go, and houses that do not play. `SCG85EA`: everything that moves, with the units of the expansions (`expansions.ts` gives them rules and plain boxes as pictures), for a player by chance: `--player 7 --plan wild`. Its own player is a visitor who wants to see everybody and whatever he does: `node judge/picture.ts SCG85EA --clicker 0 --ticks 7000 --every 4`. `SCG86EA`: the same with aircraft and men that cloak, shells that weaken, and other rules that no mission has. `SCG87EA`: stations in which something rare happens to somebody who moves, each for a run of its own: `STATION=landing node judge/run.ts SCG87EA --clicker 0 --ticks 7000`. Beside it stand orders for two choppers of a computer. `SCU87EA`: a general and a spy, who speak otherwise on the other side. `SCG88EA`: `SCG85EA` on dangerous ground, with crates that explode and cells whose trigger destroys whoever comes. Its head names the seeds of players who bring about what is rare. `scripts.ts` writes eighteen, `SCG68EA` to `SCM74EA`: every event and action of a trigger, every mission, formation and kind of member of a team, every bridge, the older forms of a mission file, a vortex that turns at each edge of a small map, what goes on into the next mission, and maps with crates that hold what they never do |
| `mouse.ts` | What a person can do with the mouse in the original: whom he can select, and what a click on the field or on the radar map finds. The players click with it |
| `possible.ts` | Whether a person could have given an order at that moment, with mouse, keys and sidebar. `port.ts` asks it with `-impossible FILE`, and `generate.ts -play` leaves out what nobody could order. How fast a hand is does not count |
| `clicks/` | Plays with mouse and keyboard, made in a browser, with the same first line. Those named won or lost are whole, the others drop the bomb and move a tank with the chronosphere |
| `clicks-port.ts` | What `port.ts` loads for `--clicks` and `--clicker` |
| `options.ts` | The command line that the original, the port and the players share |
| `original.ts` | Starts the programs and reads the original's log of a tick |
| `picture.ts` | Holds what both show against each other |
| `picture-port.ts` | What `port.ts` loads to draw |
| `writers.ts` | Which C++ functions write which field, made by `find-writers.ts` from the original's logs |
| `../tools/original` | The changes to the C++: `changes.patch`, `judge.cpp` and a stand-in for SDL |
| `../tools/original/picture` | What the variant `picture` changes besides |

## What the original's build changes

No rule of the game. There is no window, no sound and no clock: time passes when the game asks for events. No menu, film or box with text opens. A
mission that is won or lost goes on until the last tick, since nobody is there to be asked, unless the order `AGAIN` stands there: then the first button of the box is the answer. Behind `NEXT` the original does show its score, its map and the
names at the end of a campaign: a hand in `judge.cpp` types a name and clicks on the spot. The best scores are kept for the run only.

The C++ is not quite the game of 1996, because today's compilers read it in another way than Watcom's did. The patch puts these places right:

- 16 calls draw two random numbers in one list of arguments, and C++ leaves the order open. Watcom took the last argument first.
- The numbers of triggers and teams have rubbish in their upper bits. Watcom's enums were one byte wide and cut it off (`Narrow` in `judge.h`).
- `VesselClass::Take_Damage` no longer overrode the one of its base class, so ships never sank.
- `ExitSub`, the cells where a submarine leaves its pen, has no end. What the search reads behind it is the next list, as in the original's own build.
- The speed of a projectile was one byte wide.
- A mission with 60 kinds of teams has no room for another. Watcom then made none, and the paratroopers stayed at home. A compiler of today fills in what is not there, and crashes.
- A construction yard that packs up and finds no place for its vehicle pays its owner, whom its destructor had just cleared.
- An aircraft that is sent back to its airfield while it takes off, and then on again, asks a missing object for its kind. The original dies there. Now it
  goes home.
- A vehicle that dies on a crate as it starts to drive was asked for one thing more, through a table of functions that its destructor had already changed. The original
  crashes there. The patch leaves that out.
- When there was no room for what a house ordered (500 soldiers stand on the map, say), it kept the number of a factory that was deleted at once, and the
  original crashed at the next order of this kind. The patch forgets the number, as the original does when an order is called off. So does the port.
- A tank whose way a building blocks shoots at it. When that building was sold, the tank was sent on its way again just before the building left the map, and aimed
  at it once more. The original crashed when it then asked the missing building for its armour. The patch lets the tank forget it and drive on. So does the port.
- Ten moves can stand in a queue. When what a unit was to visit last, and once before, was destroyed or sold, the original looked for it in the last place again and again and never
  came back. The patch clears that place. So does the port.
- A grenadier who is shot blows up, and that can bring down the bridge under the vehicle that shot him. The next soldier in the explosion then struck back at a vehicle that was
  gone, and the original crashed. The patch forgets it at once. So does the port.
- A vehicle can leave its factory before the door is open. If an engineer then came to capture the factory, it took him for its vehicle and drove him out on a track that he does not
  have. The patch lets it close the door. So does the port.
- A civilian who walks over a crate with a vehicle in it, on a map with a village, may own no vehicle. The original searched for one that he may, and never came back. The patch gives
  money instead, as the original does when the house has vehicles enough. So does the port.
- A vehicle or a ship sets out in the same moment in which it gets the order, and a crate in its way can blow it up at once. It is so when it is shot at and drives away, when it goes
  back to the place that it guards, comes out of the factory, makes room, goes on to the next place of its queue, drives to a repair bay, looks for a place to deploy or for ore. The original then went on with what
  was gone, and crashed. The patch stops there. So does the port.
- A harvester that was destroyed while the next place of its queue of moves was a refinery took this place from the queue again and again, until the original's stack was full. The
  patch lets it do so once. So does the port.
- A trigger that destroys others and then itself, as the first in the list of those that wait for the clock or a global, moved the list's place in front of its beginning. The original
  then sprang what lay there, and crashed. The patch goes on with the first. So does the port.
- In a team whose first member is a type that does not exist, the original took the next members for the team's missions, and crashed when a computer thought of building the one that is
  none. The patch leaves that member out, as the original does with a later one. So does the port. No mission of the game has such a team.
- Behind a soldier or a vehicle that retreats, which nothing in the game's own missions does, stands an assertion that is the wrong way round: it ends the game when an edge of the map
  is found. The patch leaves it out.
- An aircraft whose rules let it see (`Sight`) looks once more in the tick in which a carrier takes it on board. Behind that stands an assertion that it is on the map. The patch leaves
  it out: the game of 1996 has none, and the aircraft looks from where it was.
- Who drops by parachute onto a cell whose trigger destroys him was still asked for his layer and his mission when he was gone, and the original crashed. The patch stops there. So does the port.
- A map for a skirmish can hold triggers of a house that does not play. The original removes them with the house, but not from the cells, and crashed when somebody entered one. The patch
  takes them from the cells too. So does the port.
- The C++ that stands in for the assembly of `Confine_Rect` says that a view at the edge can still scroll to where it is, and pushes a view that is larger than the map back to 0. It does now as the assembly does.
- A trigger can destroy the one who sprang it: a ship that is shot at, or whoever is seen for the first time. The original went on with what was gone, and crashed. The patch stops
  there. So does the port.
- A team can be told to attack a certain building by its number. Where there is none, the original asked it for its size, and crashed. The patch goes on with the next mission of the team.
  So does the port. No mission of the game tells a team that.
- Where a team shall go to a place with no ground for it near by, it is sent to the corner of the world. Beyond the corner the original looked for a path outside of the map's memory, and
  along the edge, where the left side of the world meets the right one, its search went in circles for ever. The patch ends both. So does the port. No mission of the game does that.
- The sidebar has places for 75 kinds of buildings, and took a 76th, which stood in the memory behind them. Only a mission file that lets the player build that many kinds comes so
  far. The 76th now has a place of its own. So it has in the port, which stopped there.
- A plane that dies as the cargo of a transport calls an airfield when it leaves its team, and the airfield stayed in contact with it. The original stopped when one of the two next had
  something to say. The patch ends the contact. So does the port. None of the 42 missions judged here puts a plane into a transport.
- A dog flies with its bullet. When something kills it on the way, such as the vortex out of a crate that it reaches as it leaps, the bullet still put it back on the map, and the original
  crashed. The patch lets the bullet forget it. So does the port.
- A plane that is told to retreat while it stands on its airfield climbs, but stays in the list of what stands on the ground. When it was shot down, the original went on drawing it, and
  an assertion ended the game. The patch takes it from both lists. So does the port.
- A crate that finds its place taken looks for another one, on land or on water as the rules say. On a map that is all water, with rules that want none there, the original looked for
  ever. The patch gives up behind a thousand tries. So does the port. No map of the game is like that.
- The ant missions show texts that came with them. A `TUTORIAL.INI` from before has none, and the original crashes at the first. The patch shows nothing then.
- Who typed the first letter of his name while the last lines of the best scores were still being written waited for ever.
- An object without a mission reads what lies before an array, and teams of the computer write behind two others. Both now have a place of their own.

All builds of the patched source agree on every mission: 32 and 64 bits, clang and gcc, native and WASM.

## What the variant `picture` changes

It plays the same game: `node judge/run.ts --port picture` holds it against `native`.

**It draws as Electronic Arts' first release does.** The C++ is that of a port to SDL, whose author wrote anew what was assembly, and some of it draws
something else: smoke, shadows and the edge of the shroud have other colours, lines lack their last pixel, text that is too long overlaps. So this variant
is built with the original's own assembly, which is still in the source. `tasm2nasm.py` turns it into a form that NASM takes, instruction for instruction:

- pixels, lines, rectangles, copies, scaling, icons, text and the frames of shapes (`WIN32LIB/DRAWBUFF`, `RA/2keyfbuf.asm`, `RA/2txtprnt.asm`),
- the tables for fading and translucency (`WIN32LIB/MISC/FADING.ASM`), `Clip_Rect` and `Confine_Rect`, the colours of a font.
- Unpacked frames are kept, as on any PC with more than 16 MB. The original then notes for each line of a frame which way to draw it.
- `PaletteClass` has no source in the first release. `Set`, `Adjust`, `Partial_Adjust` and `Closest_Color` follow Electronic Arts' release of 2020 (`PALETTEC.CPP`).

- The pictures behind the makers' names keep six bits of each colour, as the screen does. The C++ shifts signed bytes and leaves rubbish above them, with which
  the colours would run through the whole palette while a picture appears.

**Nobody waits in it for the clock** when a tesla coil flashes or the screen shakes, so that the clock stays with the ticks.

The page is taken when `Map.Render` is done. What the game draws later in the tick, straight onto the screen and only for a
moment, is not in it: the flash of a tesla coil and the shaking of the screen. The pointer is not in it either, since the SDL port gives it to the system.
