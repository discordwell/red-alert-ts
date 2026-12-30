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

// Not part of the original. Writes what the game shows, moves the mouse and presses keys. judge/picture.ts reads it and says what the options mean.

#include "function.h"
#include "timer.h"
#include "judge.h"
#include "picture.h"
#include <string>

static int const WIDTH = 640, HEIGHT = 400;

bool Picture_Clock_Stands = false;
int Picture_Buttons = 0;

static FILE *Pages;
static FILE *InputFile;
static int Every = 1;
static int FaultTick = -1, FaultX, FaultY;

static void Fail(char const *why, char const *what)
{
	fprintf(stderr, "picture: %s: %s\n", why, what);
	exit(3);
}

static FILE *Open(char const *name, char const *mode)
{
	FILE *file = fopen(name, mode);
	if (!file) Fail("cannot open", name);
	return(file);
}

void Picture_Command_Line(int &argc, char *argv[])
{
	int kept = 1;
	for (int i = 1; i < argc; i++) {
		std::string option = argv[i];
		if (option == "-pages" && i + 1 < argc) Pages = Open(argv[++i], "wb");
		else if (option == "-input" && i + 1 < argc) InputFile = Open(argv[++i], "r");
		else if (option == "-every" && i + 1 < argc) Every = atoi(argv[++i]);
		else if (option == "-pixel" && i + 1 < argc) {
			if (sscanf(argv[++i], "%d %d %d", &FaultTick, &FaultX, &FaultY) != 3) Fail("not a tick, x and y", argv[i]);
		} else argv[kept++] = argv[i];
	}
	argc = kept;
	if (Every < 1) Fail("-every", "is a number from 1 on");
}

void Picture_Sixtieth(void)
{
	WindowsTimer->SysTicks++;
}

static void Button(int key, int button, bool up, int x, int y)
{
	if (up) Picture_Buttons &= ~(1 << (button - 1)); else Picture_Buttons |= 1 << (button - 1);
	Update_Mouse_Pos(x, y);
	Keyboard->Put(up ? key | WWKEY_RLS_BIT : key);
	Keyboard->Put(x);
	Keyboard->Put(y);
}

void Picture_Input(void)
{
	static int _tick = -1;
	static char _line[200];
	Picture_Clock_Stands = true;
	while (InputFile) {
		if (_tick < 0) {
			if (!fgets(_line, sizeof(_line), InputFile)) return;
			if (sscanf(_line, "%d", &_tick) != 1) { _tick = -1; continue; }
		}
		if (_tick > Frame) return;
		_tick = -1;
		char what[20];
		int x = 0, y = 0;
		int const words = sscanf(_line, "%*d %19s %d %d", what, &x, &y);
		std::string const kind = what;
		if (kind == "KEY" && words == 2) Keyboard->Put(x);
		else if (words != 3) Fail("not an input", _line);
		else if (kind == "MOUSE") Update_Mouse_Pos(x, y);
		else if (kind == "LEFT") Button(KN_LMOUSE, 1, false, x, y);
		else if (kind == "LEFTUP") Button(KN_LMOUSE, 1, true, x, y);
		else if (kind == "RIGHT") Button(KN_RMOUSE, 3, false, x, y);
		else if (kind == "RIGHTUP") Button(KN_RMOUSE, 3, true, x, y);
		else Fail("not an input", _line);
	}
}

void Picture_Write(void)
{
	SpecialDialog = SDLG_NONE;		// nobody is there to answer a dialog
	if (!Pages || Frame % Every != 0) return;
	static unsigned char _page[HEIGHT][WIDTH];
	if (SeenBuff.Get_Width() != WIDTH || SeenBuff.Get_Height() != HEIGHT) Fail("the page", "has another size");
	SeenBuff.Lock();
	for (int y = 0; y < HEIGHT; y++) {
		memcpy(_page[y], SeenBuff.Get_Offset() + y * (WIDTH + SeenBuff.Get_XAdd() + SeenBuff.Get_Pitch()), WIDTH);
	}
	SeenBuff.Unlock();
	if (Frame == FaultTick) _page[FaultY][FaultX] ^= 1;
	int32_t const tick = Frame;
	fwrite(&tick, sizeof(tick), 1, Pages);
	fwrite((unsigned char const *)PaletteClass::CurrentPalette, 768, 1, Pages);
	fwrite(_page, sizeof(_page), 1, Pages);
	fflush(Pages);
}


/*
**	The first release has no source of its palettes. This follows REDALERT/PALETTEC.CPP of Electronic Arts' release of 2020, also under the GPL v3.
*/

void PaletteClass::Adjust(int ratio)
{
	for (RGBClass &color : data) color.Adjust(ratio, BlackColor);
}

void PaletteClass::Adjust(int ratio, PaletteClass &palette)
{
	for (int index = 0; index < COLOR_COUNT; index++) data[index].Adjust(ratio, palette[index]);
}

void PaletteClass::Partial_Adjust(int ratio, char *lut)
{
	for (int index = 0; index < COLOR_COUNT; index++) if (lut[index]) data[index].Adjust(ratio, BlackColor);
}

void PaletteClass::Partial_Adjust(int ratio, PaletteClass &palette, char *lut)
{
	for (int index = 0; index < COLOR_COUNT; index++) if (lut[index]) data[index].Adjust(ratio, palette[index]);
}

int PaletteClass::Closest_Color(RGBClass const &rgb) const
{
	int closest = 0;
	int value = -1;
	for (int index = 0; index < COLOR_COUNT; index++) {
		int const difference = rgb.Difference(data[index]);
		if (value == -1 || difference < value) {
			value = difference;
			closest = index;
		}
	}
	return(closest);
}
