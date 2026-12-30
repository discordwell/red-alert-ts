// What the changes in changes.patch of this folder call. See picture.cpp.
#ifndef PICTURE_H
#define PICTURE_H

void Picture_Command_Line(int & argc, char * argv[]);	// main(): takes its own options out
void Picture_Write(void);						// Main_Loop(): after Map.Render()
void Picture_Turn(void);						// wherever a screen between two missions waits for the clock: a sixtieth of a second goes by

#endif
