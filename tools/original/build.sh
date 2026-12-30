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
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source=$(cd "$1" && pwd)
mkdir -p "$2"
out=$(cd "$2" && pwd)
variant=${3:-native}

commit=b181326e2b4228ca57c93e03a0c9db9c6d0bf70f
stamp=$(cat "$here"/changes.patch "$here"/judge.h "$here"/judge.cpp "$here"/sdl/* | sha256sum | cut -c1-16)
if [ "$(cat "$out/source/.stamp" 2>/dev/null)" != "$stamp" ]; then
	rm -rf "$out/source"
	mkdir -p "$out/source"
	git -C "$source" archive "$commit" | tar -x -C "$out/source"
	patch -s -p1 -d "$out/source" < "$here/changes.patch"
	cp "$here"/judge.h "$here"/judge.cpp "$out/source/RA/"
	cp -r "$here/sdl" "$out/source/sdl"
	echo "$stamp" > "$out/source/.stamp"
fi

# What the compilers of 1996 did and the code counts on: integers wrap, a pointer may be cast, "this" may be NULL.
# Variables that the original forgot to set are 0, so that every build reads the same.
flags="-O2 -g1 -w -fwrapv -fno-strict-aliasing -fno-delete-null-pointer-checks -ftrivial-auto-var-init=zero"
native="$flags -no-pie -fno-pie -msse2 -mfpmath=sse"
cmake=cmake
case $variant in
	native)   compiler=clang; flags="$native -m32" ;;
	detail)   compiler=clang; flags="$native -m32 -finline-hint-functions -finstrument-functions-after-inlining" ;;
	native64) compiler=clang; flags="$native" ;;
	gcc)      compiler=gcc; flags="$native -m32" ;;
	wasm)     compiler=; flags=${flags/-g1 /}; cmake="emcmake cmake" ;;
	*) echo "unknown variant $variant" >&2; exit 1 ;;
esac
args=(-G Ninja -S "$out/source" -B "$out/$variant" -DSDL2_DIR="$out/source/sdl" -DCMAKE_BUILD_TYPE=None)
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
