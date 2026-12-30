// What the changes in changes.patch call. See judge.cpp.
#ifndef JUDGE_H
#define JUDGE_H

#include <stdint.h>

class RandomClass;
class TriggerClass;

void Judge_Command_Line(int argc, char *argv[]);	// main(): before anything else
void Judge_Select_Game(void);						// Select_Game(): in place of the menu
void Judge_Orders(void);							// Main_Loop(): where the game reads its input
void Judge_Input(void);								// Main_Loop(): behind the input, before the picture
void Judge_Wait(void);								// Sync_Delay(): the game waits, and goes on reading its input
void Judge_Tick(void);								// Main_Loop(): after Queue_AI()
bool Judge_Between(void);							// whether a screen between two missions is shown
char const *Judge_Fame(void);						// ScoreClass::Presentation(): the file with the best scores
bool Judge_Message(char const *text);				// WWMessageBox::Process(): whether the first button is the answer. Where nobody answers the run fails
void Judge_Draw(RandomClass const *generator);		// RandomClass::operator(): each step of a generator
void Judge_Pick(RandomClass const *generator, int minval, int maxval, int result);
void Judge_Spring(TriggerClass const *trigger);		// TriggerClass::Spring(): before its actions

// The compiler of the original made an enum as narrow as its values allow: one byte, and two for VocType. The missions count on it, since the numbers
// of triggers and teams hold rubbish in their upper bits: -252 is special weapon 4. This is an enum inside a union, as wide as it was then.
template<class T, class N> struct Narrow {
	N Value;
	operator T(void) const {return((T)Value);}
	void operator = (T value) {Value = (N)value;}
};

// C++ leaves open which argument of a call is evaluated first. The compiler of the original took the last one first, as gcc does, but clang and
// Emscripten take the first one. It shows where two arguments of one call draw a random number. In those 16 calls the order is spelled out here,
// so that every compiler builds the same game. As with a plain "new", no argument is evaluated when the heap is full.
#define New_Anim(type, coord, delay, loop) \
	(Anims.Avail() ? ({ int _loop = loop; int _delay = delay; COORDINATE _coord = coord; new AnimClass(type, _coord, _delay, _loop); }) : (AnimClass *)NULL)
#define New_Smudge(type, coord) \
	(Smudges.Avail() ? ({ COORDINATE _coord = coord; SmudgeType _type = type; new SmudgeClass(_type, _coord); }) : (SmudgeClass *)NULL)
#define Coord_Move_Last_First(coord, dir, distance) ({ int _distance = distance; DirType _dir = dir; Coord_Move(coord, _dir, _distance); })
#define XY_Cell_Last_First(x, y) ({ int _y = y; int _x = x; XY_Cell(_x, _y); })

#endif
