# How the C++ is translated

The source is `https://github.com/Daft-Freak/CnC_and_Red_Alert` at `b181326e2b4228ca57c93e03a0c9db9c6d0bf70f`. Where that fork rewrote
assembly, Electronic Arts' first release (`https://github.com/electronicarts/CnC_Red_Alert`) decides.

- One C++ file becomes one TypeScript file of the same name: `RA/drive.cpp` becomes `src/engine/drive.ts`.
- Classes, functions, fields and constants keep their C++ names. Statements keep their order, above all calls that draw a random number.
- Each file starts with the original's copyright and GPL notice, and a line that says it was translated to TypeScript and changed.
- `int` and `long` are 32 bits wide and wrap (`| 0`, `Math.imul`). Division truncates toward zero. `char`, `short` and bit fields keep their widths.
- The engine runs in Node without a browser. It reads no clock, no `Math.random` and no DOM. Drawing, sound and input read its state or queue orders.
- No special case for a mission, a tick or an object. A difference from the original has a cause in the translation.
- Node runs the files as they are, so only TypeScript that can be stripped: no `enum`, no `namespace`, no parameter properties. Imports end in `.ts`.
- The game's data is never committed. Tools find it in the folder named by `RA_DATA`, or in `data/`.

Folders: `src/engine` the game, `src/formats` the file formats, `src/browser` drawing, sound and input, `judge` the comparison with the original.
