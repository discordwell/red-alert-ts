#!/bin/bash
# Builds the original with its record, without a screen, sound or waiting.
#
#   tools/original/build.sh SOURCE OUT [VARIANT]
#
# SOURCE is a clone of the C++ that docs/translating.md names. It is copied to OUT/source and not changed.
# VARIANT is one of (the program is OUT/VARIANT/ra, for wasm ra.js):
#   native    32 bits, clang: the reference
#   detail    the same, and every function reports itself, for the log of one tick
#   native64  64 bits, to compare
#   gcc       32 bits, gcc, to compare: it evaluates arguments from right to left
#   wasm      Emscripten, to run in Node (needs emcmake on the PATH)
#   picture   native, and it draws with the original's own assembly and writes what it shows, for judge/picture.ts (needs python3 and nasm)
#   film      only the player of films, with the original's own assembly, for tools/films.ts (needs python3 and nasm). The program is OUT/film/film
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source=$(cd "$1" && pwd)
mkdir -p "$2"
out=$(cd "$2" && pwd)
variant=${3:-native}

commit=b181326e2b4228ca57c93e03a0c9db9c6d0bf70f
stamp=$(cat "$here"/changes.patch "$here"/judge.h "$here"/judge.cpp "$here"/sdl/* | sha256sum | cut -c1-16)
tree=$out/source
if [ "$variant" = picture ]; then
	tree=$out/source-picture
	stamp=$stamp-$(cat "$here"/picture/* | sha256sum | cut -c1-16)
fi
if [ "$(cat "$tree/.stamp" 2>/dev/null)" != "$stamp" ]; then
	rm -rf "$tree"
	mkdir -p "$tree"
	git -C "$source" archive "$commit" | tar -x -C "$tree"
	patch -s -p1 -d "$tree" < "$here/changes.patch"
	cp "$here"/judge.h "$here"/judge.cpp "$tree/RA/"
	cp -r "$here/sdl" "$tree/sdl"
	if [ "$variant" = picture ]; then
		patch -s -p1 -d "$tree" < "$here/picture/changes.patch"
		cp "$here"/picture/picture.h "$here"/picture/picture.cpp "$tree/RA/"
		mkdir "$tree/asm"
		lib=$tree/WIN32LIB
		for file in "$lib"/DRAWBUFF/{BITBLIT,CLEAR,DRAWLINE,FILLRECT,GETPIX,PUTPIX,REMAP,SCALE,STAMP,TOBUFF,TOPAGE}.ASM "$lib"/MISC/{FADING,CLIPRECT}.ASM \
			"$lib"/FONT/SETFPAL.ASM "$tree"/RA/{2txtprnt,2keyfbuf}.asm; do
			name=$(basename "${file%.*}")
			python3 "$here/picture/tasm2nasm.py" "$file" "$tree/asm/${name,,}.asm" "$lib/DRAWBUFF" "$lib/INCLUDE"
		done
	fi
	echo "$stamp" > "$tree/.stamp"
fi

# What the compilers of 1996 did and the code counts on: integers wrap, a pointer may be cast, "this" may be NULL.
# Variables that the original forgot to set are 0, so that every build reads the same.
flags="-O2 -g1 -w -fwrapv -fno-strict-aliasing -fno-delete-null-pointer-checks -ftrivial-auto-var-init=zero"
native="$flags -no-pie -fno-pie -msse2 -mfpmath=sse"
if [ "$variant" = film ]; then
	vq=$tree/WINVQ
	mkdir -p "$out/film"
	for file in "$vq"/VQM32/{SOSCODEC,AUDUNZAP,LCWUNCMP}.ASM "$vq"/VQA32/unvqbuff.asm; do
		name=$(basename "${file%.*}")
		python3 "$here/picture/tasm2nasm.py" "$file" "$out/film/$name.asm" "$vq/INCLUDE/vqm32" "$vq/VQA32"
		nasm -f elf32 "$out/film/$name.asm"
	done
	# The published assembly for blocks of 4 by 4 reads the numbers of an older kind of film and makes noise of the title film. The fork's C++ reads this one.
	objcopy --weaken-symbol=UnVQ_4x4 "$out/film/unvqbuff.o"
	clang++ $native -m32 -std=c++11 -DPORTABLE=1 -DWIN32 -D__cdecl= -Dcdecl= -DUnVQ_4x2=UnVQ_4x2_Cpp -I"$vq/INCLUDE" -c "$vq/VQA32/unvqbuff.cpp" -o "$out/film/unvq4x4.o"
	clang++ $native -m32 -std=c++11 -DPORTABLE=1 -DWIN32 -D__cdecl= -Dcdecl= -I"$vq/VQA32" -I"$vq/INCLUDE" -I"$tree/port" -isystem "$here/sdl" "$here/film/film.cpp" \
		"$vq"/VQA32/{loader,drawer,task,config,dstream,audio,caption}.cpp "$out"/film/*.o -o "$out/film/film"
	echo "$out/film/film built"
	exit
fi

cmake=cmake
case $variant in
	native|picture) compiler=clang; flags="$native -m32" ;;
	detail)   compiler=clang; flags="$native -m32 -finline-hint-functions -finstrument-functions-after-inlining" ;;
	native64) compiler=clang; flags="$native" ;;
	gcc)      compiler=gcc; flags="$native -m32" ;;
	wasm)     compiler=; flags=${flags/-g1 /}; cmake="emcmake cmake" ;;
	*) echo "unknown variant $variant" >&2; exit 1 ;;
esac
args=(-G Ninja -S "$tree" -B "$out/$variant" -DSDL2_DIR="$tree/sdl" -DCMAKE_BUILD_TYPE=None)
if [ -n "$compiler" ]; then
	cxx=${compiler/clang/clang++}; cxx=${cxx/gcc/g++}
	args+=(-DCMAKE_C_COMPILER="$compiler" -DCMAKE_CXX_COMPILER="$cxx" -DCMAKE_EXE_LINKER_FLAGS=-no-pie)
else
	args+=(-DCMAKE_EXE_LINKER_FLAGS="-sENVIRONMENT=node -sNODERAWFS=1 -sEXIT_RUNTIME=1 -sALLOW_MEMORY_GROWTH=1 -sSTACK_SIZE=1mb")
fi
$cmake "${args[@]}" -DCMAKE_C_FLAGS="$flags" -DCMAKE_CXX_FLAGS="$flags" > "$out/$variant.log" 2>&1 || { tail -20 "$out/$variant.log"; exit 1; }
cmake --build "$out/$variant" --target rasdl >> "$out/$variant.log" 2>&1 || { grep -m 20 -E "error|undefined" "$out/$variant.log" || tail -20 "$out/$variant.log"; exit 1; }
if [ "$variant" = wasm ]; then cp "$out/wasm/RA/rasdl.js" "$out/wasm/ra.js"; cp "$out/wasm/RA/rasdl.wasm" "$out/wasm/"; else cp --remove-destination "$out/$variant/RA/rasdl" "$out/$variant/ra"; fi
echo "$out/$variant built"
