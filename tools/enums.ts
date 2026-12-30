// Writes src/engine/defines.ts from the enums of the original's headers and the numeric macros of its RA/defines.h.
// The values are printed by the C++ compiler, so that none is copied or counted by hand.
//
//   node tools/enums.ts <folder of the original C++>
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const source = process.argv[2]
if (!source) throw new Error('usage: node tools/enums.ts <folder of the original C++>')
const flags = ['-std=gnu++11', '-w', '-fno-access-control', '-DWIN32', '-DENGLISH=1', '-DPORTABLE=1', '-DWINSOCK_IPX=1', '-D__cdecl=', '-D__far=', '-D__stdcall=', '-Dcdecl=', '-Dfar=',
  ...['RA', 'SDLLIB/include', 'port', 'WINVQ/INCLUDE', 'WINVQ/INCLUDE/VQA32', 'WINVQ/INCLUDE/WWLIB32'].map((d) => `-I${join(source, d)}`)]
const work = mkdtempSync(join(tmpdir(), 'enums-'))
const gpp = (args: string[]) => execFileSync('g++', args, { encoding: 'utf8', maxBuffer: 1 << 28 })

// Everything the preprocessor leaves of these headers themselves. An enum inside a class gets the name of the class in front: EventClass_EMPTY.
const HEADERS = /\/(RA\/(defines|face|tevent|taction|teamtype|trigtype|fly|event|vortex|door|session|gadget)|SDLLIB\/include\/wwstd)\.h$/i
const main = join(work, 'main.cpp')
writeFileSync(main, '#include "function.h"\n')
let inside = false
const lines: string[] = []
for (const line of gpp([...flags, '-E', main]).split('\n')) {
  const mark = /^# \d+ "(.*?)"/.exec(line)
  if (mark) inside = HEADERS.test(mark[1]!)
  else if (inside) lines.push(line)
}
const text = lines.join('\n')

type Enum = { name: string; scope: string; members: string[] }
const enums: Enum[] = []
const scopes = [...text.matchAll(/^(?:class|struct)\s+(\w+)[^;{]*\{[\s\S]*?^\};/gm)].map((m) => ({ name: m[1]!, from: m.index, to: m.index + m[0].length }))
for (const m of text.matchAll(/(?:typedef\s+)?enum\s*(\w*)\s*(?::\s*[\w ]+)?\{([^}]*)\}\s*(\w*)\s*;/g)) {
  const members = m[2]!.split(',').map((s) => s.trim().split(/[\s=]/)[0]!).filter(Boolean)
  const scope = scopes.find((c) => c.from < m.index && m.index < c.to)?.name ?? ''
  enums.push({ name: m[3] || m[1] || '', scope, members })
}
if (enums.length === 0) throw new Error('no enum found in defines.h')

// Macros without parameters whose value is an integer. The compiler decides which those are.
const own = new Set([
  ...readFileSync(join(source, 'RA/defines.h'), 'latin1').matchAll(/^\s*#\s*define\s+([A-Z]\w*)[ \t]+\S/gm),
  // The numbers of the texts. The texts themselves are in the game's data.
  ...readFileSync(join(source, 'RA/conquer.h'), 'latin1').matchAll(/^\s*#\s*define\s+(TXT_\w+)[ \t]+\S/gm),
].map((m) => m[1]!))
const defined = new Set([...gpp([...flags, '-dM', '-E', main]).matchAll(/^#define (\w+) \S/gm)].map((m) => m[1]!))
const names = new Set(enums.flatMap((e) => e.members.map((n) => (e.scope ? `${e.scope}::${n}` : n))))
const macros = [...own].filter((n) => defined.has(n) && !names.has(n))

// Some macros name units that were taken out. A macro that does not compile has no value and is dropped; an enum member never is.
const program = join(work, 'print.cpp')
const head = `#include "function.h"
#include <type_traits>
template<class T> typename std::enable_if<std::is_integral<T>::value || std::is_enum<T>::value>::type show(char const * n, T v) {
  long long wide = (long long)v; ::printf("%s %lld\\n", n, sizeof(T) > 4 ? (long long)(int)wide : wide);
}
template<class T> typename std::enable_if<!(std::is_integral<T>::value || std::is_enum<T>::value)>::type show(char const *, T const &) {}
int main() {
`
const members = [...names]
let kept = macros
for (;;) {
  writeFileSync(program, head + [...members, ...kept].map((n) => `  show("${n}", ${n});\n`).join('') + '}\n')
  const run = spawnSync('g++', [...flags, '-fmax-errors=0', '-fno-diagnostics-show-caret', '-c', program, '-o', join(work, 'print.o')], { encoding: 'utf8', maxBuffer: 1 << 28 })
  if (run.status === 0) break
  const first = head.split('\n').length
  const bad = new Set([...run.stderr.matchAll(/print\.cpp:(\d+):/g)].map((m) => Number(m[1]) - first).filter((i) => i >= 0))
  const badMember = [...bad].find((i) => i < members.length)
  if (bad.size === 0 || badMember !== undefined) throw new Error(`does not compile: ${badMember === undefined ? '' : members[badMember]}\n${run.stderr.slice(0, 2000)}`)
  const dropped = kept.filter((_, i) => bad.has(members.length + i))
  if (dropped.length === 0) throw new Error(run.stderr.slice(0, 2000))
  console.log(`no value: ${dropped.join(' ')}`)
  kept = kept.filter((n) => !dropped.includes(n))
}
gpp([join(work, 'print.o'), '-o', join(work, 'print'), '-Wl,--unresolved-symbols=ignore-all'])
const value = new Map(execFileSync(join(work, 'print'), { encoding: 'utf8' }).trim().split('\n').map((l) => {
  const [n, v] = l.split(' ')
  return [n!, Number(v)] as const
}))

const notice = /\/\*[\s\S]*?\*\//.exec(readFileSync(join(source, 'RA/defines.h'), 'latin1'))![0]
const out = [notice, '',
  '// Translated to TypeScript and changed: the enums of the headers and the numeric macros of DEFINES.H.', '// Generated by tools/enums.ts. Do not edit.', '']
for (const e of enums) {
  if (e.name) out.push(`export type ${e.name} = number`)
  for (const n of e.members) {
    const full = e.scope ? `${e.scope}::${n}` : n
    if (!value.has(full)) throw new Error(`no value for ${full}`)
    out.push(`export const ${full.replace('::', '_')} = ${value.get(full)}`)
  }
  out.push('')
}
for (const n of macros) if (value.has(n)) out.push(`export const ${n} = ${value.get(n)}`)
writeFileSync('src/engine/defines.ts', out.join('\n') + '\n')
console.log(`${enums.length} enums, ${names.size} members, ${macros.filter((n) => value.has(n)).length} macros`)
