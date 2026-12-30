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

// Not part of the original. Writes what the game shows. judge/picture-port.ts says what the options mean.

#include "function.h"
#include "judge.h"
#include "picture.h"
#include <SDL.h>
#include <string>

static int const WIDTH = 640, HEIGHT = 400;

static FILE *Pages;
static int Every = 1;
static int FaultTick = INT32_MIN, FaultX, FaultY;

static void Fail(char const *why, char const *what)
{
	fprintf(stderr, "picture: %s: %s\n", why, what);
	exit(3);
}

void Picture_Command_Line(int &argc, char *argv[])
{
	int kept = 1;
	for (int i = 1; i < argc; i++) {
		std::string option = argv[i];
		if (option == "-pages" && i + 1 < argc) {
			Pages = fopen(argv[++i], "wb");
			if (!Pages) Fail("cannot write", argv[i]);
		}
		else if (option == "-every" && i + 1 < argc) Every = atoi(argv[++i]);
		else if (option == "-pixel" && i + 1 < argc) {
			if (sscanf(argv[++i], "%d %d %d", &FaultTick, &FaultX, &FaultY) != 3) Fail("not a tick, x and y", argv[i]);
		} else argv[kept++] = argv[i];
	}
	argc = kept;
	if (Every < 1) Fail("-every", "is a number from 1 on");
}

static void Write(int32_t tick)
{
	if (!Pages) return;
	static unsigned char _page[HEIGHT][WIDTH];
	if (SeenBuff.Get_Width() != WIDTH || SeenBuff.Get_Height() != HEIGHT) Fail("the page", "has another size");
	SeenBuff.Lock();
	for (int y = 0; y < HEIGHT; y++) {
		memcpy(_page[y], SeenBuff.Get_Offset() + y * (WIDTH + SeenBuff.Get_XAdd() + SeenBuff.Get_Pitch()), WIDTH);
	}
	SeenBuff.Unlock();
	if (tick == FaultTick) _page[FaultY][FaultX] ^= 1;
	fwrite(&tick, sizeof(tick), 1, Pages);
	fwrite((unsigned char const *)PaletteClass::CurrentPalette, 768, 1, Pages);
	fwrite(_page, sizeof(_page), 1, Pages);
	fflush(Pages);
}

void Picture_Write(void)
{
	if (Frame % Every == 0) Write(Frame);
}

// The pages of the screens between two missions count down from -1.
void Picture_Turn(void)
{
	static int _turn = 0;
	if (!Judge_Between()) return;
	Write(--_turn);
	Stub_Player().waits = 0;
	Stub_Tick();
	Keyboard->Check();		// what the player does meanwhile comes in
}


/*
**	The first release has no source of its palettes. This follows REDALERT/PALETTEC.CPP of Electronic Arts' release of 2020, also under the GPL v3.
*/

void PaletteClass::Set(int time, void (*callback)(void))
{
	CDTimerClass<SystemTimerClass> timer = time;
	PaletteClass const original = CurrentPalette;
	while (timer) {
		int const holdtime = timer;
		PaletteClass palette = original;
		palette.Adjust(((time - holdtime) * 256) / time, *this);
		CurrentPalette = palette;
		while (timer == holdtime) {
			if (callback) callback(); else Video_End_Frame();
			Picture_Turn();
		}
	}
	CurrentPalette = *this;
}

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
