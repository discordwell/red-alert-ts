// Plays one film with the original's own player, as fast as it can, and writes what it draws and plays.
//
//	film FILM.VQA PICTURES SOUND
//
// PICTURES gets for each picture a byte that says whether a new palette came with it, the 768 bytes of the palette (0 to 63), and the picture. SOUND gets
// the bytes that the player hands to the sound card, one block after the other, and behind them what is still in its buffers when the last picture is drawn.
// It prints the size of the pictures, their number, the kind of sound, and how many of its bytes were still in the buffers.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/timeb.h>
#include <SDL.h>
#include "vqaplayp.h"

static FILE *pictures, *sound;
static unsigned char page[640 * 400];
static unsigned char *palette;
static VQAHandleP *film;
static long width, height, count, played;

// What the player calls in the game.
void *MainWindow;
extern "C" void Force_VM_Page_In(void *, int) {}
extern "C" void SetPalette(unsigned char *, long, unsigned long) {}
void *Set_Font(void const *) { return NULL; }
void Flag_To_Set_Palette(unsigned char *colors, long, unsigned long) { palette = colors; }

// Without sound the player goes by this clock. A picture is always due.
extern "C" int ftime(struct timeb *now)
{
	static time_t seconds;
	memset(now, 0, sizeof(*now));
	now->time = seconds++;
	return 0;
}

static long Draw(unsigned char *screen, long)
{
	unsigned char colors[1 + 768] = {0};
	if (palette) {
		colors[0] = 1;
		for (int i = 0; i < 768; i++) colors[1 + i] = palette[i] & 63;	// as SetPalette does
		palette = NULL;
	}
	fwrite(colors, 1, sizeof(colors), pictures);
	unsigned char *at = screen + film->VQABuf->Drawer.ScreenOffset;
	for (long y = 0; y < height; y++) fwrite(at + y * film->Config.ImageWidth, 1, width, pictures);
	count++;
	return 0;
}

// The sound card: takes each block that is full, as VQA_Audio_Callback does, and moves the clock on.
static void Play()
{
	VQAAudio *audio = &film->VQABuf->Audio;
	if (!audio->Buffer) return;
	while (audio->IsLoaded[audio->CurBlock]) {
		fwrite(audio->Buffer + audio->CurBlock * film->Config.HMIBufSize, 1, film->Config.HMIBufSize, sound);
		played += film->Config.HMIBufSize;
		audio->IsLoaded[audio->CurBlock] = 0;
		if (++audio->CurBlock == audio->NumAudBlocks) audio->CurBlock = 0;
	}
	audio->ChunksMovedToAudioBuffer += 100;
}

int main(int argc, char **argv)
{
	if (argc != 4 || !(pictures = fopen(argv[2], "wb")) || !(sound = fopen(argv[3], "wb"))) return 2;

	// The settings of Anim_Init.
	VQAConfig config;
	VQA_DefaultConfig(&config);
	config.DrawFlags = VQACFGF_TOPLEFT | VQACFGF_BUFFER | VQACFGF_NOSKIP;
	config.FrameRate = config.DrawRate = -1;
	config.DrawerCallback = Draw;
	config.Vmode = 0;
	config.OptionFlags |= VQAOPTF_AUDIO;
	config.ImageBuf = page;
	config.ImageWidth = 640;
	config.ImageHeight = 400;
	SDL_AudioSpec spec = {};
	spec.freq = 22050;
	spec.format = AUDIO_S16;
	spec.channels = 1;
	void (*callback)(uint8_t *, int);
	config.AudioSpec = (decltype(config.AudioSpec))&spec;
	config.AudioCallback = (decltype(config.AudioCallback))&callback;

	film = (VQAHandleP *)VQA_Alloc();
	VQA_InitAsDOS((VQAHandle *)film);
	long error = VQA_Open((VQAHandle *)film, argv[1], &config);
	if (error) {
		printf("does not open: %ld\n", error);
		return 1;
	}
	width = film->Header.ImageWidth;
	height = film->Header.ImageHeight;
	do Play(); while (VQA_Play((VQAHandle *)film, VQAMODE_WALK) != VQAERR_EOF);
	Play();

	VQAAudio *audio = &film->VQABuf->Audio;
	long left = audio->Buffer ? (audio->AudBufPos + film->Config.AudioBufSize - audio->CurBlock * film->Config.HMIBufSize) % film->Config.AudioBufSize : 0;
	if (left) fwrite(audio->Buffer + audio->CurBlock * film->Config.HMIBufSize, 1, left, sound);
	fwrite(audio->TempBuf, 1, audio->TempBufLen, sound);
	printf("%ld x %ld, %ld pictures of %d, %d Hz, %d channels, %d bits, %ld bytes of sound of which %lu were left\n", width, height, count,
		film->Header.Frames, audio->SampleRate, audio->Channels, audio->BitsPerSample, played + left + audio->TempBufLen, left + audio->TempBufLen);
	return fclose(pictures) || fclose(sound);
}
