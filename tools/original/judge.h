// What the changes in changes.patch call. See judge.cpp.
#ifndef JUDGE_H
#define JUDGE_H

class RandomClass;
class TriggerClass;

void Judge_Command_Line(int argc, char *argv[]);	// main(): before anything else
void Judge_Select_Game(void);						// Select_Game(): in place of the menu
void Judge_Orders(void);							// Main_Loop(): where the game reads its input
void Judge_Tick(void);								// Main_Loop(): after Queue_AI()
void Judge_Message(char const *text);				// WWMessageBox::Process(): nobody can answer, so the run fails
void Judge_Draw(RandomClass const *generator);		// RandomClass::operator(): each step of a generator
void Judge_Pick(RandomClass const *generator, int minval, int maxval, int result);
void Judge_Spring(TriggerClass const *trigger);		// TriggerClass::Spring(): before its actions

#endif
