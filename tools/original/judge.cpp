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

// Not part of the original. Starts a mission without menus, gives it orders from a file and writes its record.
// The record's format is in judge/format.ts; the fields below are the ones listed there.
// Everything here only reads the game, except the orders and -fault.

#include "function.h"
#include "judge.h"
#include <SDL.h>
#include <unistd.h>
#include <algorithm>
#include <string>
#include <vector>

static char const *Mission = "SCG01EA";
static int Level = 1;						// 0 easy, 1 normal, 2 hard
static int Ticks = 5000;
static char const *Skirmish;				// house, colour, credits, bases, units, computers, crates, ore, level, shroud, as the menu of a skirmish leaves them
static int DetailTick = -2, DetailLast = -2;
static int DetailCell = -1;				// the one cell that is watched: all 16384 at each call would take minutes
static int FaultTick = -2;
static std::vector<std::string> Fault;		// "draw", or KIND id field value
static FILE *Record;
static FILE *Detail;
static FILE *Given;

static int Draws;							// steps of Scen.RandomNumber since the last tick was written
static std::string Events;
static bool Watching;						// Main_Loop is inside the tick that -detail names

struct OrderType {
	int Tick;
	std::vector<std::string> Word;
};
static std::vector<OrderType> Orders;
static int Next = -1;						// the order NEXT was given in this tick: the spot on the map, from 0
static bool Again;							// the order AGAIN was given in the last tick, until the mission has begun anew

static void Finish(int code)
{
	if (Record) fclose(Record);
	if (Detail) fclose(Detail);
	if (Given) fclose(Given);
	fflush(stdout);
	unlink(Judge_Fame());
	_exit(code);
}

char const *Judge_Fame(void)
{
	static std::string _name = "/tmp/judge-fame-" + std::to_string(getpid());
	return(_name.c_str());
}

static void Fail(char const *why, char const *what)
{
	fprintf(stderr, "judge: %s: %s (%s, tick %ld)\n", why, what, Mission, Frame);
	Finish(3);
}


/*
**	What is recorded of each object.
*/

static int const MAX_FIELDS = 40;

static int Until(CDTimerClass<FrameTimerClass> const &timer)
{
	int left = timer.Value();
	return(left ? (int)Frame + left : 0);	// the frame at which it runs out, so that it stands still while it counts
}

static int *Object(ObjectClass &o, int type, int *v)
{
	*v++ = type;
	*v++ = o.Coord;
	*v++ = o.Strength;
	*v++ = o.IsInLimbo;
	return(v);
}

static int *Techno(TechnoClass &t, int type, int *v)
{
	v = Object(t, type, v);
	*v++ = t.House.Raw();
	*v++ = t.Mission;
	*v++ = t.MissionQueue;
	*v++ = t.Status;
	*v++ = Until(t.MissionClass::Timer);
	*v++ = t.TarCom;
	*v++ = t.PrimaryFacing.Current();
	*v++ = t.PrimaryFacing.Desired();
	*v++ = Until(t.Arm);
	*v++ = t.Ammo;
	*v++ = t.Cloak;
	*v++ = t.How_Many();
	*v++ = Until(t.IronCurtainCountDown);
	return(v);
}

static int *Foot(FootClass &f, int type, int *v)
{
	v = Techno(f, type, v);
	*v++ = f.NavCom;
	*v++ = f.HeadToCoord;
	*v++ = f.Speed;
	*v++ = f.Path[0];
	return(v);
}

#define OBJECT "type coord strength limbo"
#define TECHNO OBJECT " house mission queue status timer target facing turn arm ammo cloak cargo iron"
#define FOOT TECHNO " destination head speed path"

static void Read_Aircraft(void *p, int *v)
{
	AircraftClass &a = *(AircraftClass *)p;
	v = Foot(a, a.Class.Raw(), v);
	*v++ = a.SecondaryFacing.Current();
	*v++ = a.SecondaryFacing.Desired();
	*v++ = a.Height;
}

static void Read_Anim(void *p, int *v)
{
	AnimClass &a = *(AnimClass *)p;
	v = Object(a, a.Class.Raw(), v);
	*v++ = a.Fetch_Stage();
	*v++ = a.Loops;
	*v++ = a.OwnerHouse;
	*v++ = a.xObject;
}

static void Read_Building(void *p, int *v)
{
	BuildingClass &b = *(BuildingClass *)p;
	v = Techno(b, b.Class.Raw(), v);
	*v++ = b.BState;
	*v++ = b.Fetch_Stage();
	*v++ = b.IsRepairing;
	*v++ = b.SpiedBy;
}

static void Read_Bullet(void *p, int *v)
{
	BulletClass &b = *(BulletClass *)p;
	v = Object(b, b.Class.Raw(), v);
	*v++ = b.TarCom;
	*v++ = b.PrimaryFacing.Current();
	*v++ = b.PrimaryFacing.Desired();
	*v++ = b.Height;
}

static void Read_Infantry(void *p, int *v)
{
	InfantryClass &i = *(InfantryClass *)p;
	v = Foot(i, i.Class.Raw(), v);
	*v++ = i.Doing;
	*v++ = i.Fear;
}

static void Read_Terrain(void *p, int *v)
{
	TerrainClass &t = *(TerrainClass *)p;
	v = Object(t, t.Class.Raw(), v);
	*v++ = t.Fetch_Stage();
}

static void Read_Unit(void *p, int *v)
{
	UnitClass &u = *(UnitClass *)p;
	v = Foot(u, u.Class.Raw(), v);
	*v++ = u.SecondaryFacing.Current();
	*v++ = u.SecondaryFacing.Desired();
	*v++ = u.Tiberium;
	*v++ = Until(u.MoebiusCountDown);
	*v++ = u.Flagged;
}

static void Read_Vessel(void *p, int *v)
{
	VesselClass &s = *(VesselClass *)p;
	v = Foot(s, s.Class.Raw(), v);
	*v++ = s.SecondaryFacing.Current();
	*v++ = s.SecondaryFacing.Desired();
	*v++ = Until(s.MoebiusCountDown);
}

static void Read_Factory(void *p, int *v)
{
	FactoryClass &f = *(FactoryClass *)p;
	*v++ = f.House ? f.House->Class.Raw() : HOUSE_NONE;
	*v++ = f.Object ? Build_Target(f.Object->RTTI, f.Object->ID) : TARGET_NONE;	// not As_Target(): the log also looks while it is made
	*v++ = f.SpecialItem;
	*v++ = ((StageClass &)f).Fetch_Stage();
	*v++ = f.Balance;
	*v++ = f.IsSuspended;
}

static void Read_Team(void *p, int *v)
{
	TeamClass &t = *(TeamClass *)p;
	*v++ = t.Class.Raw();
	*v++ = t.House.Raw();
	*v++ = t.CurrentMission;
	*v++ = t.Target;
	*v++ = t.Zone;
	*v++ = t.Total;
	*v++ = Until(t.TimeOut);
}

static void Read_Trigger(void *p, int *v)
{
	TriggerClass &t = *(TriggerClass *)p;
	*v++ = t.Class.Raw();
	*v++ = t.Cell;
	*v++ = t.AttachCount;
}

/** One number for many. It says that something differs, and not what. */
template<class List> static void Add(unsigned &sum, List const &list)
{
	for (auto one : list) sum = sum * 31 + (unsigned)one;
}
static void Read_House(void *p, int *v)
{
	HouseClass &h = *(HouseClass *)p;
	*v++ = h.Class.Raw();
	*v++ = h.Credits;
	*v++ = h.Tiberium;
	*v++ = h.Capacity;
	*v++ = h.Power;
	*v++ = h.Drain;
	*v++ = h.CurUnits;
	*v++ = h.CurBuildings;
	*v++ = h.CurInfantry;
	*v++ = h.CurVessels;
	*v++ = h.CurAircraft;
	*v++ = h.State;
	*v++ = h.Enemy;
	*v++ = h.Center;
	*v++ = Until(h.AITimer);
	*v++ = h.Blockage;
	*v++ = h.Allies;
	*v++ = h.RadarSpied;
	*v++ = h.ToCapture;
	*v++ = h.FlagLocation;
	*v++ = h.FlagHome;
	int weapons = 0;
	for (int i = 0; i < SPC_COUNT; i++) weapons |= (h.SuperWeapon[i].Is_Present() | h.SuperWeapon[i].Is_Ready() << 1 | h.SuperWeapon[i].Is_One_Time() << 2) << 3 * i;
	*v++ = weapons;
	unsigned counts = 0;
	unsigned long const scans[] = {h.BScan, h.ActiveBScan, h.OldBScan, h.UScan, h.ActiveUScan, h.IScan, h.ActiveIScan, h.AScan, h.ActiveAScan, h.VScan, h.ActiveVScan};
	Add(counts, scans);
	int const factories[] = {h.AircraftFactories, h.InfantryFactories, h.UnitFactories, h.VesselFactories, h.BuildingFactories, (int)h.UnitsLost, (int)h.BuildingsLost};
	Add(counts, factories);
	Add(counts, h.BQuantity);
	Add(counts, h.UQuantity);
	Add(counts, h.IQuantity);
	Add(counts, h.AQuantity);
	Add(counts, h.VQuantity);
	Add(counts, h.UnitsKilled);
	Add(counts, h.BuildingsKilled);
	*v++ = counts;
	unsigned plans = 0;
	unsigned const most[] = {h.Control.MaxUnit, h.Control.MaxBuilding, h.Control.MaxInfantry, h.Control.MaxVessel, h.Control.MaxAircraft};
	Add(plans, most);
	int const more[] = {h.IsStarted, h.IsAlerted, h.IsBaseBuilding, h.IsDefeated, h.IsParanoid, h.IsGPSActive, h.Radius, h.LATime, h.LAEnemy,
		h.BuildStructure, h.BuildUnit, h.BuildInfantry, h.BuildAircraft, h.BuildVessel};
	Add(plans, more);
	*v++ = plans;
}

static void Read_Cell(void *p, int *v)
{
	CellClass &c = *(CellClass *)p;
	*v++ = c.TType;
	*v++ = c.TIcon;
	*v++ = c.Overlay;
	*v++ = c.OverlayData;
	*v++ = c.Smudge;
	*v++ = c.SmudgeData;
	*v++ = c.IsMapped;
	*v++ = c.IsVisible;
}

static void Read_Game(void *, int *v)
{
	int globals = 0;
	for (int i = 0; i < ARRAY_SIZE(Scen.GlobalFlags); i++) globals |= (int)Scen.GlobalFlags[i] << i;
	*v++ = Options.GameSpeed;
	*v++ = Scen.MissionTimer.Is_Active() ? Until(Scen.MissionTimer) : 0;
	*v++ = globals;
	*v++ = Scen.BridgeCount;
}

struct KindType {
	char const *Name;
	FixedIHeapClass *Heap;					// CELL and GAME have none
	void (*Read)(void *object, int *value);
	char const *Fields;
	std::vector<std::string> Field;
	std::vector<int> Last;					// what was last seen in each slot of the heap, a row of Field.size()
	std::vector<char> Seen;
	std::vector<int> Order;					// the slots in use, in the order in which the game goes through them
};

static KindType Kinds[] = {
	{"GAME", NULL, Read_Game, "speed timer globals bridges"},
	{"HOUSE", &Houses, Read_House, "type credits tiberium capacity power drain units buildings infantry vessels aircraft state enemy center timer blockage allies spied capture flag home weapons counts plans"},
	{"TRIGGER", &Triggers, Read_Trigger, "type cell attached"},
	{"TEAM", &Teams, Read_Team, "type house step target zone total timeout"},
	{"FACTORY", &Factories, Read_Factory, "house object special stage balance suspended"},
	{"BUILDING", &Buildings, Read_Building, TECHNO " state stage repairing spied"},
	{"UNIT", &Units, Read_Unit, FOOT " turret turretturn load moebius flag"},
	{"INFANTRY", &Infantry, Read_Infantry, FOOT " doing fear"},
	{"VESSEL", &Vessels, Read_Vessel, FOOT " turret turretturn moebius"},
	{"AIRCRAFT", &Aircraft, Read_Aircraft, FOOT " body bodyturn height"},
	{"BULLET", &Bullets, Read_Bullet, OBJECT " target facing turn height"},
	{"ANIM", &Anims, Read_Anim, OBJECT " stage loops house attached"},
	{"TERRAIN", &Terrains, Read_Terrain, OBJECT " stage"},
	{"CELL", NULL, Read_Cell, "template icon overlay overlaydata smudge smudgedata mapped visible"},
};
static int const KIND_CELL = ARRAY_SIZE(Kinds) - 1;

static int Slots(KindType const &kind)
{
	return(kind.Heap ? kind.Heap->TotalCount : &kind == &Kinds[KIND_CELL] ? MAP_CELL_TOTAL : 1);
}

static void Get_Ready(void)
{
	for (KindType &kind : Kinds) {
		std::string word;
		for (char const *c = kind.Fields; ; c++) {
			if (*c && *c != ' ') { word += *c; continue; }
			kind.Field.push_back(word);
			word.clear();
			if (!*c) break;
		}
		kind.Last.resize(Slots(kind) * kind.Field.size());
		kind.Seen.resize(Slots(kind));
	}
}

static void In_Use(KindType const &kind, std::vector<int> &order)
{
	order.clear();
	if (kind.Heap) {
		DynamicVectorClass<void *> const &active = kind.Heap->ActivePointers;	// not Count(), which is ahead of it for a moment
		for (int i = 0; i < active.Count(); i++) order.push_back(kind.Heap->ID(active[i]));
	}
}

static void *Slot(KindType const &kind, int id)
{
	if (kind.Heap) return((*kind.Heap)[id]);
	return(&kind == &Kinds[KIND_CELL] ? &Map[(CELL)id] : NULL);
}


/*
**	The record.
*/

static void Write_Row(KindType &kind, int id)
{
	int now[MAX_FIELDS];
	int const count = kind.Field.size();
	int *last = &kind.Last[id * count];
	kind.Read(Slot(kind, id), now);
	bool const first = !kind.Seen[id];
	if (!first && memcmp(now, last, count * sizeof(int)) == 0) return;
	fprintf(Record, "%s %d", kind.Name, id);
	for (int i = 0; i < count; i++) {
		if (first || now[i] != last[i]) fprintf(Record, " %s=%d", kind.Field[i].c_str(), now[i]);
		last[i] = now[i];
	}
	fputc('\n', Record);
	kind.Seen[id] = true;
}

static void Write_Order(KindType &kind)
{
	std::vector<int> now;
	In_Use(kind, now);
	std::vector<int> const &old = kind.Order;
	size_t from = 0;
	while (from < now.size() && from < old.size() && now[from] == old[from]) from++;
	size_t same = 0;
	while (same < now.size() - from && same < old.size() - from && now[now.size() - 1 - same] == old[old.size() - 1 - same]) same++;
	if (from + same < now.size() || from + same < old.size()) {
		fprintf(Record, "%s order %d %d", kind.Name, (int)from, (int)(old.size() - from - same));
		for (size_t i = from; i < now.size() - same; i++) fprintf(Record, " %d", now[i]);
		fputc('\n', Record);
	}
	kind.Order.swap(now);
}

static void Write_Tick(int tick)
{
	fprintf(Record, "tick %d %d %d\n", tick, (int)Scen.RandomNumber.Seed, Draws);
	Draws = 0;
	fputs(Events.c_str(), Record);
	Events.clear();
	for (KindType &kind : Kinds) {
		if (kind.Heap) {
			Write_Order(kind);
			for (int id : kind.Order) Write_Row(kind, id);
		} else {
			for (int id = 0; id < Slots(kind); id++) Write_Row(kind, id);
		}
	}
}

static void Write_Start(void)
{
	fprintf(Record, "record 1\nmission %s\nseed %d\ndifficulty %d\nticks %d\norders %d\n", Mission, CustomSeed, Level, Ticks, (int)Orders.size());
	if (Skirmish) fprintf(Record, "skirmish %s\n", Skirmish);
	for (KindType &kind : Kinds) fprintf(Record, "fields %s %s\n", kind.Name, kind.Fields);
	Write_Tick(-1);
}


/*
**	The detailed log of one tick. In a build with -finstrument-functions every function reports itself, so each change
**	of a recorded field can be put down to the function that made it: the one that was running when it changed.
*/

static void *Stack[10000];
static int Depth;
static bool Busy;

static void Write_Stack(void)
{
	fputs(" |", Detail);
	for (int i = Depth - 1; i >= 0 && i >= Depth - 24; i--) fprintf(Detail, " %lx", (unsigned long)Stack[i]);
	fputc('\n', Detail);
}

static void Look_At(KindType &kind, int id, bool write)
{
	int const count = kind.Field.size();
	int value[MAX_FIELDS];
	int *last = &kind.Last[id * count];
	kind.Read(Slot(kind, id), value);
	if (memcmp(value, last, count * sizeof(int)) == 0) return;
	for (int i = 0; i < count; i++) {
		if (value[i] == last[i]) continue;
		if (write) { fprintf(Detail, "write %s %d %s %d %d", kind.Name, id, kind.Field[i].c_str(), last[i], value[i]); Write_Stack(); }
		last[i] = value[i];
	}
}

// The objects that are in a list and not in the other one
static void Tell_Missing(char const *what, KindType const &kind, std::vector<int> const &list, std::vector<int> const &other)
{
	for (int id : list) {
		if (std::find(other.begin(), other.end(), id) == other.end()) { fprintf(Detail, "%s %s %d", what, kind.Name, id); Write_Stack(); }
	}
}

static void Look(bool write)
{
	static std::vector<int> _now;
	for (KindType &kind : Kinds) {
		if (kind.Heap) {
			In_Use(kind, _now);
			if (_now != kind.Order) {
				if (write) Tell_Missing("new", kind, _now, kind.Order);
				if (write) Tell_Missing("gone", kind, kind.Order, _now);
				kind.Order = _now;
			}
			for (int id : _now) Look_At(kind, id, write);
		} else if (&kind != &Kinds[KIND_CELL]) Look_At(kind, 0, write);
		else if (DetailCell >= 0) Look_At(kind, DetailCell, write);
	}
}

extern "C" __attribute__((no_instrument_function)) void __cyg_profile_func_enter(void *function, void *)
{
	if (Watching && !Busy) { Busy = true; Look(true); Busy = false; }
	if (!Busy) Stack[Depth++] = function;
}

extern "C" __attribute__((no_instrument_function)) void __cyg_profile_func_exit(void *, void *)
{
	if (Busy) return;
	if (Watching) { Busy = true; Look(true); Busy = false; }
	Depth--;
}

static void Write_Event(char const *format, int a, int b = 0, int c = 0)
{
	Busy = true;
	fprintf(Detail, format, a, b, c);
	Write_Stack();
	Busy = false;
}


/*
**	What the game calls.
*/

void Judge_Draw(RandomClass const *generator)
{
	if (generator != &Scen.RandomNumber) return;
	Draws++;
	if (Watching) Write_Event("draw %d", (int)generator->Seed);
}

void Judge_Pick(RandomClass const *generator, int minval, int maxval, int result)
{
	if (generator == &Scen.RandomNumber && Watching) Write_Event("pick %d %d %d", minval, maxval, result);
}

void Judge_Spring(TriggerClass const *trigger)
{
	char line[100];
	sprintf(line, "event spring %d %s\n", trigger->ID, trigger->Class->IniName);
	Events += line;
	if (Watching) Write_Event("spring %d", trigger->ID);
}

bool Judge_Message(char const *text)
{
	if (!Again) Fail("a message box asks", text);
	return(true);
}


static int Number(std::string const &word)
{
	return(strtol(word.c_str(), NULL, 0));
}

// A target is its number, or KIND:id as in UNIT:3 or CELL:4711
static TargetClass Target(std::string const &word)
{
	static struct { char const *Name; RTTIType Type; } const _kinds[] = {
		{"AIRCRAFT", RTTI_AIRCRAFT}, {"BUILDING", RTTI_BUILDING}, {"CELL", RTTI_CELL}, {"INFANTRY", RTTI_INFANTRY},
		{"TERRAIN", RTTI_TERRAIN}, {"UNIT", RTTI_UNIT}, {"VESSEL", RTTI_VESSEL}
	};
	size_t colon = word.find(':');
	if (colon == std::string::npos) return(TargetClass((TARGET)Number(word)));
	for (auto const &kind : _kinds) {
		int id = Number(word.substr(colon + 1));
		if (word.compare(0, colon, kind.Name) == 0) return(kind.Type == RTTI_CELL ? TargetClass(::As_Target((CELL)id)) : TargetClass(kind.Type, id));
	}
	Fail("an order has an unknown target", word.c_str());
	return(TargetClass());
}

static EventClass Event(std::vector<std::string> const &w)
{
	EventClass::EventType type = EventClass::EMPTY;
	for (int i = 0; i < EventClass::LAST_EVENT; i++) {
		if (w[0] == EventClass::EventNames[i]) type = (EventClass::EventType)i;
	}
	size_t words = 2;
	switch (type) {
		case EventClass::MEGAMISSION: words = 5; break;
		case EventClass::MEGAMISSION_F: words = 7; break;
		case EventClass::ANIMATION: words = 4; break;
		case EventClass::ARCHIVE: case EventClass::PRODUCE: case EventClass::PLACE: words = 3; break;
		case EventClass::SPECIAL_PLACE: words = 5; break;
		case EventClass::DESTRUCT: words = 1; break;
		default: break;
	}
	if (w.size() != words) Fail("an order has the wrong number of values", w[0].c_str());
	switch (type) {
		case EventClass::MEGAMISSION:
			return(EventClass(Target(w[1]), (MissionType)Number(w[2]), Target(w[3]), Target(w[4])));
		case EventClass::MEGAMISSION_F:
			return(EventClass(Target(w[1]), (MissionType)Number(w[2]), Target(w[3]), Target(w[4]), (SpeedType)Number(w[5]), (MPHType)Number(w[6])));
		case EventClass::IDLE: case EventClass::SCATTER: case EventClass::PRIMARY: case EventClass::REPAIR: case EventClass::SELL:
			return(EventClass(type, Target(w[1])));
		case EventClass::ARCHIVE:
			return(EventClass(type, Target(w[1]), Target(w[2])));
		case EventClass::ALLY: case EventClass::GAMESPEED:
			return(EventClass(type, Number(w[1])));
		case EventClass::SELLCELL:
			return(EventClass(type, (CELL)Number(w[1])));
		case EventClass::PRODUCE:
			return(EventClass(type, (RTTIType)Number(w[1]), Number(w[2])));
		case EventClass::SUSPEND: case EventClass::ABANDON:
			return(EventClass(type, (RTTIType)Number(w[1]), 0));
		case EventClass::PLACE:
			return(EventClass(type, (RTTIType)Number(w[1]), (CELL)Number(w[2])));
		case EventClass::SPECIAL_PLACE:
			// The iron curtain and the chronosphere look for their target where the mouse was last clicked: a pixel of the map's view
			Keyboard->MouseQX = Map.TacPixelX + Number(w[3]);
			Keyboard->MouseQY = Map.TacPixelY + Number(w[4]);
			return(EventClass(type, Number(w[1]), (CELL)Number(w[2])));
		case EventClass::ANIMATION:
			return(EventClass((AnimType)Number(w[1]), (HousesType)Number(w[2]), (COORDINATE)Number(w[3])));
		case EventClass::DESTRUCT:
			return(EventClass(type));
		default:
			break;
	}
	Fail("an order has an unknown type", w[0].c_str());
	return(EventClass());
}

// What the player does without an order: selecting, making a group (0 to 9) with key 2 of Handle_Team(), a formation. True when it was one of these.
extern void Handle_Team(int team, int action);
extern void Toggle_Formation(void);
static bool Select(std::vector<std::string> const &w)
{
	if (w[0] == "SELECT" && w.size() == 2) {
		ObjectClass *object = As_Object(Target(w[1]).As_TARGET());
		if (object) object->Select();
	} else if (w[0] == "UNSELECT" && w.size() == 1) {
		Unselect_All();
	} else if (w[0] == "TEAM" && w.size() == 3) {
		Handle_Team(Number(w[1]), Number(w[2]));
	} else if (w[0] == "FORMATION" && w.size() == 1) {
		Toggle_Formation();
	} else return(false);
	return(true);
}

static std::vector<std::string> Words(char *line)
{
	std::vector<std::string> words;
	for (char *word = strtok(line, " \t\r\n"); word; word = strtok(NULL, " \t\r\n")) {
		if (*word == '#') break;
		words.push_back(word);
	}
	return(words);
}

static void Read_Orders(char const *name)
{
	FILE *file = fopen(name, "r");
	if (!file) Fail("cannot read the orders", name);
	char line[1000];
	while (fgets(line, sizeof(line), file)) {
		OrderType order;
		order.Word = Words(line);
		if (order.Word.empty()) continue;
		order.Tick = Number(order.Word[0]);
		order.Word.erase(order.Word.begin());
		if (order.Word.empty()) Fail("an order is only a tick", name);
		if (!Orders.empty() && order.Tick < Orders.back().Tick) Fail("the orders are not sorted by tick", name);
		Orders.push_back(order);
	}
	fclose(file);
}

// Makes the original go wrong on purpose, to prove that the comparison finds it.
static void Make_Fault(void)
{
	if (Fault[0] == "draw") {
		Scen.RandomNumber();
	} else if (Fault[0] == "UNIT") {
		Units.Raw_Ptr(Number(Fault[1]))->Strength--;
	} else if (Fault[0] == "INFANTRY") {
		Infantry.Raw_Ptr(Number(Fault[1]))->Strength--;
	} else if (Fault[0] == "BUILDING") {
		Buildings.Raw_Ptr(Number(Fault[1]))->Strength--;
	} else {
		Fail("unknown fault", Fault[0].c_str());
	}
}

/*
**	-clicks: a player at mouse and keyboard, for judge/clicks.ts, which says what the lines of the file mean. -given: what came of it.
*/

struct ClickType {
	int Step;
	std::string What;
	int A, B;
};
static std::vector<ClickType> Clicks;
static size_t NextClick;
static int Step = -1;					// the sixtieth of a second, from the first Main_Loop() on
static int StepsLeft;
static int OrdersGiven;

static void Read_Clicks(char const *name)
{
	FILE *file = fopen(name, "r");
	if (!file) Fail("cannot read the clicks", name);
	char what[20];
	ClickType click;
	while (fscanf(file, "%d %19s %d", &click.Step, what, &click.A) == 3) {
		click.What = what;
		if (click.What == "move" && fscanf(file, "%d", &click.B) != 1) Fail("a move needs x and y", name);
		Clicks.push_back(click);
	}
	fclose(file);
}

static int PointerX = 240, PointerY = 200;

static int Do_Click(SDL_Event *event, ClickType const &click)
{
	StubPlayer &player = Stub_Player();
	bool const down = click.What == "down";
	if (click.What == "move") {
		event->type = SDL_MOUSEMOTION;
		event->motion.x = PointerX = click.A;
		event->motion.y = PointerY = click.B;
	} else if (click.A == KN_LMOUSE || click.A == KN_RMOUSE) {
		int const button = click.A == KN_LMOUSE ? SDL_BUTTON_LEFT : SDL_BUTTON_RIGHT;
		if (down) player.buttons |= SDL_BUTTON(button); else player.buttons &= ~SDL_BUTTON(button);
		event->type = down ? SDL_MOUSEBUTTONDOWN : SDL_MOUSEBUTTONUP;
		event->button.button = button;
		event->button.state = down ? SDL_PRESSED : SDL_RELEASED;
		event->button.x = PointerX;
		event->button.y = PointerY;
	} else {
		int const mod = click.A == KN_LSHIFT ? KMOD_SHIFT : click.A == KN_LCTRL ? KMOD_CTRL : click.A == KN_LALT ? KMOD_ALT : 0;
		if (down) player.mods |= mod; else player.mods &= ~mod;
		player.keys[click.A & 0xFF] = down;
		event->type = down ? SDL_KEYDOWN : SDL_KEYUP;
		event->key.state = down ? SDL_PRESSED : SDL_RELEASED;
		event->key.keysym.scancode = click.A;
	}
	return(1);
}

static int Next_Event(SDL_Event *event)
{
	if (NextClick >= Clicks.size() || Clicks[NextClick].Step > Step) return(0);
	return(Do_Click(event, Clicks[NextClick++]));
}

/*
**	NEXT: behind the score the player writes a name, and on the map he clicks on a spot. This hand knows neither: it does all of it over and over, one
**	thing in each three sixtieths of a second, as judge/picture-port.ts does.
*/

extern struct point {int x, y;} const MapCoords[2][14][3];
static std::vector<ClickType> Hand;
static size_t NextOfHand;
static Uint32 HandStart;
static int Won;								// the tick of this NEXT

static int Hand_Event(SDL_Event *event)
{
	if (NextOfHand >= (Stub_Clock().polls - HandStart) / 3) return(0);
	return(Do_Click(event, Hand[NextOfHand++ % Hand.size()]));
}

bool Judge_Between(void)
{
	return(!Hand.empty());
}

static void Start_Hand(void)
{
	Hand.clear();
	if (!Scen.IsNoMapSel && !Scen.IsEndOfGame && !Scen.IsOneTimeOnly) {
		bool const soviet = PlayerPtr->Class->House == HOUSE_USSR || PlayerPtr->Class->House == HOUSE_UKRAINE;
		if (Next > 2 || Scen.Scenario > 13 || MapCoords[soviet][Scen.Scenario][Next].x == -1) Fail("the map has no such spot", std::to_string(Next).c_str());
		point const &spot = MapCoords[soviet][Scen.Scenario][Next];
		Hand.push_back({0, "move", RESFACTOR * spot.x + 8, RESFACTOR * spot.y + 8});
	}
	for (int key : {KN_J, KN_U, KN_D, KN_G, KN_E, KN_BACKSPACE, KN_RETURN, KN_LMOUSE}) {
		Hand.push_back({0, "down", key, 0});
		Hand.push_back({0, "up", key, 0});
	}
	NextOfHand = 0;
	HandStart = Stub_Clock().polls;
	Stub_Player().Next = Hand_Event;
	Won = Frame;
}

static void Stop_Hand(void)
{
	Hand.clear();
	Stub_Player() = StubPlayer();
	Update_Mouse_Pos(PointerX = 240, PointerY = 200);
	Keyboard->Clear();
}

static void Next_Step(void)
{
	Step++;
	Stub_Player().Next = Next_Event;
	Stub_Player().waits = 0;
	Stub_Tick();
}

// The orders that are new, and what the player sees and has selected if he did something
void Judge_Input(void)
{
	static size_t _seen = 0;
	if (!Given) return;
	for (; OrdersGiven < OutList.Count; OrdersGiven++) {
		EventClass &event = OutList[OrdersGiven];
		fprintf(Given, "%d %s", Step, EventClass::EventNames[event.Type]);
		#define Print(format, ...) fprintf(Given, format, __VA_ARGS__); break
		switch (event.Type) {
			case EventClass::MEGAMISSION: case EventClass::MEGAMISSION_F:
				fprintf(Given, " %d %d %d %d", event.Data.MegaMission.Whom.As_TARGET(), event.Data.MegaMission.Mission, event.Data.MegaMission.Target.As_TARGET(), event.Data.MegaMission.Destination.As_TARGET());
				if (event.Type == EventClass::MEGAMISSION_F) fprintf(Given, " %d %d", event.Data.MegaMission_F.Speed, event.Data.MegaMission_F.MaxSpeed);
				break;
			case EventClass::IDLE: case EventClass::SCATTER: case EventClass::PRIMARY: case EventClass::REPAIR: case EventClass::SELL:
				Print(" %d", event.Data.Target.Whom.As_TARGET());
			case EventClass::ARCHIVE: Print(" %d %d", event.Data.NavCom.Whom.As_TARGET(), event.Data.NavCom.Where.As_TARGET());
			case EventClass::ALLY: case EventClass::GAMESPEED: Print(" %d", event.Data.General.Value);
			case EventClass::SELLCELL: Print(" %d", event.Data.SellCell.Cell);
			case EventClass::PRODUCE: Print(" %d %d", event.Data.Specific.Type, event.Data.Specific.ID);
			case EventClass::SUSPEND: case EventClass::ABANDON: Print(" %d", event.Data.Specific.Type);
			case EventClass::PLACE: Print(" %d %d", event.Data.Place.Type, event.Data.Place.Cell);
			case EventClass::SPECIAL_PLACE: Print(" %d %d", event.Data.Special.ID, event.Data.Special.Cell);
			case EventClass::ANIMATION: Print(" %d %d %d", event.Data.Anim.What, event.Data.Anim.Owner, event.Data.Anim.Where);
			default: break;
		}
		#undef Print
		fputc('\n', Given);
	}
	if (_seen == NextClick) return;
	_seen = NextClick;
	fprintf(Given, "%d sees view=%d pointer=%d band=%d repair=%d sell=%d selected=", Step, Map.DesiredTacticalCoord, Map.CurrentMouseShape, Map.IsRubberBand, Map.IsRepairMode, Map.IsSellMode);
	for (int i = 0; i < CurrentObject.Count(); i++) fprintf(Given, "%s%d", i ? "," : "", CurrentObject[i]->As_Target());
	fputc('\n', Given);
}

extern void Keyboard_Process(KeyNumType &input);
void Judge_Wait(void)
{
	while (!Clicks.empty() && --StepsLeft > 0) {
		Next_Step();
		KeyNumType input = KN_NONE;
		int x, y;
		Map.Input(input, x, y);
		if (input) Keyboard_Process(input);
		Judge_Input();
		Map.Render();
	}
}

void Judge_Orders(void)
{
	if (!Hand.empty()) Stop_Hand();
	Again = false;
	if (!Clicks.empty()) {
		StepsLeft = FrameTimer;
		Next_Step();
	}
	static size_t _next = 0;
	static bool _ready = false;
	if (!_ready) {
		_ready = true;
		Get_Ready();
		Write_Start();
	}
	for (; Next < 0 && !Again && _next < Orders.size() && Orders[_next].Tick <= Frame; _next++) {
		if (Orders[_next].Tick != Frame || Select(Orders[_next].Word)) continue;
		if (Orders[_next].Word[0] == "WIN") {
			PlayerWins = true;
			continue;
		}
		if (Orders[_next].Word[0] == "AGAIN") {
			PlayerRestarts = Again = true;
			continue;
		}
		if (Orders[_next].Word[0] == "NEXT") {
			Next = Number(Orders[_next].Word[1]);
			continue;
		}
		if (!OutList.Add(Event(Orders[_next].Word))) Fail("the queue of orders is full", "");
	}
	if (Frame == FaultTick) Make_Fault();
	if (Frame >= DetailTick && Frame <= DetailLast) {
		fprintf(Detail, "tick %ld\n", Frame);
		Look(false);			// timers that ran out with the new frame
		Watching = true;
	}
}

void Judge_Tick(void)
{
	OrdersGiven = 0;
	if (!Clicks.empty()) SpecialDialog = SDLG_NONE;		// the options, which nobody can close
	Watching = false;
	if (Detail && Frame >= DetailLast) Finish(0);
	if (PlayerWins) Events += "event won\n";
	if (PlayerLoses) Events += "event lost\n";
	if (PlayerRestarts) Events += "event restarted\n";
	Write_Tick(Frame);

	// The player goes on to the next mission. Do_Win() loads it, and its first tick has the number of this one again.
	if (Next >= 0) {
		if (!PlayerWins) Fail("NEXT, but the mission is not won in this tick", "");
		Start_Hand();
		Next = -1;
		return;
	}

	// The mission begins anew, by Do_Lose() if it is lost in this tick, or else by Do_Restart(). Its first tick has the number of this one again.
	if (Again) return;

	// The game would ask here whether to play again. Nobody answers, so the mission goes on until the last tick.
	PlayerWins = PlayerLoses = PlayerRestarts = false;

	if (Frame + 1 >= Ticks || !GameActive) {
		fprintf(Record, "end %ld%s\n", Frame, GameActive ? "" : " left");
		Finish(0);
	}
}

// The missions in the data: Allied, Soviet and ants, each with its variations
static void List_Missions(void)
{
	for (char side : {'G', 'U', 'A'}) {
		for (int number = 1; number < 100; number++) {
			for (char direction : {'E', 'W'}) {
				for (char variation = 'A'; variation <= 'D'; variation++) {
					char name[20];
					sprintf(name, "SC%c%02d%c%c.INI", side, number, direction, variation);
					if (CCFileClass(name).Is_Available()) printf("mission %.7s\n", name);
				}
			}
		}
	}
	for (int i = 0; i < Session.Scenarios.Count(); i++) {
		if (CCFileClass(Session.Scenarios[i]->Get_Filename()).Is_Available()) printf("map %.7s\n", Session.Scenarios[i]->Get_Filename());
	}
	Finish(0);
}

// What Com_Scenario_Dialog() leaves behind when the player starts a skirmish
static void Set_Skirmish(char const *file)
{
	int v[10];
	if (sscanf(Skirmish, "%d %d %d %d %d %d %d %d %d %d", v, v+1, v+2, v+3, v+4, v+5, v+6, v+7, v+8, v+9) != 10) Fail("a skirmish takes ten numbers", Skirmish);
	int map = 0;
	while (map < Session.Scenarios.Count() && stricmp(Session.Scenarios[map]->Get_Filename(), file) != 0) map++;
	if (map == Session.Scenarios.Count()) Fail("no such map", Mission);
	Session.Options.ScenarioIndex = map;
	Session.House = (HousesType)v[0];
	Session.ColorIdx = (PlayerColorType)v[1];
	Session.Options.Credits = v[2];
	Session.Options.Bases = v[3];
	Session.Options.UnitCount = v[4];
	Session.Options.AIPlayers = v[5];
	Session.Options.Goodies = v[6];
	Session.Options.Tiberium = v[7];
	BuildLevel = v[8];
	Special.IsShadowGrow = v[9];
	Special.IsCaptureTheFlag = Rule.IsMPCaptureTheFlag;
	Special.IsTGrowth = Rule.IsTGrowth = Special.IsTSpread = Rule.IsTSpread = Session.Options.Tiberium;
	Session.Type = GAME_SKIRMISH;
	Session.NumPlayers = 1;
	Scen.Scenario = map;
	strcpy(Scen.ScenarioName, Session.Scenarios[map]->Get_Filename());
	NodeNameType *who = new NodeNameType;
	memset((void *)who, 0, sizeof(*who));
	strcpy(who->Name, Session.Handle);
	who->Player.House = Session.House;
	who->Player.Color = Session.ColorIdx;
	who->Player.ProcessTime = -1;
	Session.Players.Add(who);
	bAftermathMultiplayer = Is_Aftermath_Installed();
	Session.ScenarioIsOfficial = Session.Scenarios[map]->Get_Official();
}

void Judge_Select_Game(void)
{
	if (strcmp(Mission, "list") == 0) List_Missions();

	// NEXT behind the last mission of a campaign leads back to the menu
	if (!Hand.empty()) {
		if (Won + 1 < Ticks) Fail("no mission follows, but the run is longer", "");
		fprintf(Record, "end %d\n", Won);
		Finish(0);
	}

	// The sides of Fetch_Difficulty()'s slider, as Select_Game() reads them
	Scen.CDifficulty = Level == 0 ? DIFF_HARD : Level == 1 ? DIFF_NORMAL : DIFF_EASY;
	Scen.Difficulty = Level == 0 ? DIFF_EASY : Level == 1 ? DIFF_NORMAL : DIFF_HARD;
	Scen.CarryOverMoney = 0;
	BuildLevel = 10;
	IsTanyaDead = false;
	SaveTanya = false;
	Whom = HOUSE_GOOD;
	AntsEnabled = Mission[2] == 'A';
	Session.Type = GAME_NORMAL;

	std::string file = std::string(Mission) + ".INI";
	if (Skirmish) {
		Set_Skirmish(file.c_str());
		return;
	}
	if (!CCFileClass(file.c_str()).Is_Available()) Fail("no such mission", Mission);
	Scen.Set_Scenario_Name(file.c_str());
}

// ra list
// ra <mission> [-seed n] [-difficulty 0..2] [-ticks n] [-orders file] [-data folder] -record file
//    [-clicks file] [-given file]    mouse and keys (see judge/clicks.ts), and the file for the orders that come of them
//    [-skirmish "house colour credits bases units computers crates ore level shroud"]    with a map in place of the mission
//    [-detail tick file | -detail first-last file] [-cell id]    the log of these ticks, and the cell to watch in it
//    [-fault tick draw | -fault tick UNIT id]                     one draw too many, or one point of health lost
void Judge_Command_Line(int argc, char *argv[])
{
	char const *data = getenv("RA_DATA");
	char const *record = NULL;
	CustomSeed = 1;
	for (int i = 1; i < argc; i++) {
		std::string option = argv[i];
		if (option[0] != '-') { Mission = argv[i]; continue; }
		if (i + 1 >= argc) Fail("an option has no value", argv[i]);
		char const *value = argv[++i];
		if (option == "-seed") CustomSeed = atoi(value);
		else if (option == "-difficulty") Level = atoi(value);
		else if (option == "-ticks") Ticks = atoi(value);
		else if (option == "-orders") Read_Orders(value);
		else if (option == "-skirmish") Skirmish = value;
		else if (option == "-clicks") Read_Clicks(value);
		else if (option == "-given") Given = fopen(value, "w");
		else if (option == "-data") data = value;
		else if (option == "-record") record = value;
		else if (option == "-detail" && i + 1 < argc) {
			DetailTick = DetailLast = atoi(value);
			if (strchr(value, '-')) DetailLast = atoi(strchr(value, '-') + 1);
			Detail = fopen(argv[++i], "w");
			if (!Detail) Fail("cannot write", argv[i]);
		} else if (option == "-cell") DetailCell = atoi(value);
		else if (option == "-fault") {
			FaultTick = atoi(value);
			while (i + 1 < argc && argv[i + 1][0] != '-') Fault.push_back(argv[++i]);
			if (Fault.empty()) Fail("a fault needs its kind", "");
		} else Fail("unknown option", option.c_str());
	}
	if (CustomSeed <= 0) Fail("the seed must be above 0", "");
	if (Level < 0 || Level > 2) Fail("the difficulty is 0, 1 or 2", "");
	Record = fopen(record ? record : "/dev/null", "w");
	if (!Record) Fail("cannot write", record);
	if (!data) Fail("where is the game's data?", "set RA_DATA or give -data");
	if (chdir(data) != 0) Fail("no such folder", data);
}
