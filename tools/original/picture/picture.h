// What the changes in changes.patch of this folder call. See picture.cpp.
#ifndef PICTURE_H
#define PICTURE_H

extern bool Picture_Clock_Stands;				// Update_Tick_Count(): the game's clock no longer runs by itself
extern int Picture_Buttons;						// WWKeyboardClass::Down(): the mouse buttons that are held, as SDL_BUTTON() numbers them

void Picture_Command_Line(int & argc, char * argv[]);	// main(): takes its own options out
void Picture_Input(void);						// Main_Loop(): before the game reads its input
void Picture_Write(void);						// Main_Loop(): after Map.Render()
void Picture_Sixtieth(void);					// Sync_Delay(): one step of the clock

#endif
