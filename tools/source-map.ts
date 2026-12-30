// Reads the original C++ with clang and writes the derived parts of docs/source-map.md.
//
//   RA_SOURCE=<the C++> RA_BUILD=<its ninja build folder> node tools/source-map.ts [--facts out.json]
//
// Needs clang++ and ninja. The build folder only supplies the list of files and their flags.
// Text between `<!-- derived:NAME -->` and `<!-- end -->` is replaced. In the tables of files and of pieces only the
// derived columns are replaced: what a person wrote in the other columns stays.
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { createInterface } from "node:readline";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

type Use = { to: string; at: string };
type Fn = { file: string; line: number; virtual: boolean; calls: Use[]; fields: Use[]; globals: Use[] };
type Class = { file: string; line: number; bases: string[] };
/** A call or operator of which at least two operands call something: C++11 leaves their order open. */
type Operands = { fn: string; at: string; kind: string; calls: string[][] };
type Facts = {
  fns: Record<string, Fn>;
  classes: Record<string, Class>;
  globals: Record<string, string>;
  operands: Operands[];
  files: string[];
};
type Unit = { file: string; flags: string[] };

const DOC = new URL("../docs/source-map.md", import.meta.url);
/** The record of all calls, member accesses and variables outside a function: tables and globals of one file. */
const FILE_SCOPE = "(file scope) ";
const LATER = "@";

// ---------------------------------------------------------------------------------------------------- one file

const LINE = /^([ |`-]*)(\w+) (0x[0-9a-f]+) (?:parent (0x[0-9a-f]+) )?(?:prev (0x[0-9a-f]+) )?<((?:<[^<>]*>|[^<>])*)>(?: (<[^<>]*>:\d+:\d+|\/[^: ]+:\d+:\d+|line:\d+:\d+|col:\d+))?(.*)$/;
const BASE = /^([ |`-]*)(?:virtual )?(?:public|protected|private) '([^']+)'/;
const LOCATION = /(<[^<>]*>|\/[^:,]+|line):(\d+):\d+/g;
const FLAGS = /^(?: (?:implicit|used|referenced|invalid|constexpr|friend|friend_undeclared))* /;
const OPERANDS = new Set(["CallExpr", "CXXMemberCallExpr", "CXXOperatorCallExpr", "CXXConstructExpr", "CXXTemporaryObjectExpr", "BinaryOperator", "CompoundAssignOperator"]);
const SEQUENCED = /'(?:&&|\|\||,)'/;

/** `TFixedIHeapClass<AnimClass> *` and `const AnimClass &` are named by their class alone. */
const className = (type: string) =>
  type.replace(/<.*>/, "").replace(/\b(?:const|volatile|class|struct|enum|union)\b/g, "").replace(/[*&\s]/g, "").replace(/\[.*/, "");

async function parse(unit: Unit, root: string): Promise<Facts> {
  const facts: Facts = { fns: {}, classes: {}, globals: {}, operands: [], files: [] };
  const clang = spawn("clang++", [...unit.flags, "-w", "-fsyntax-only", "-fno-color-diagnostics", "-Xclang", "-ast-dump", `${root}/${unit.file}`], { stdio: ["ignore", "pipe", "inherit"] });
  const exit = new Promise<number | null>((done) => clang.on("close", done));

  type Open = { depth: number; kind: string; children: number; key?: string; fn?: string; record?: string; template?: boolean; operands?: Map<number, Set<string>>; at?: string };
  const stack: Open[] = [];
  const functions = new Map<string, string>(); // address -> key
  const fields = new Map<string, string>();
  const records = new Map<string, string>();
  const files = new Set<string>();
  let file = "";
  let line = 0;
  let deleting = false;
  const local = (path: string) => (path.startsWith(root + "/") ? path.slice(root.length + 1) : "");

  const locate = (text: string) => {
    for (const [, where, number] of text.matchAll(LOCATION)) {
      if (where !== "line") file = local(where!);
      line = Number(number);
    }
  };
  const owner = (): string | undefined => {
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i]!.fn) return stack[i]!.fn;
    return undefined;
  };
  const enclosingRecord = () => {
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i]!.record) return stack[i]!;
    return undefined;
  };
  const note = (list: "calls" | "globals", to: string, at: string) => {
    let key = owner();
    if (!key) {
      if (!stack.some((open) => open.kind === "VarDecl") || !at) return;
      key = FILE_SCOPE + at.split(":")[0];
      facts.fns[key] ??= { file: at.split(":")[0]!, line: 0, virtual: false, calls: [], fields: [], globals: [] };
    }
    facts.fns[key]![list].push({ to, at });
    if (list !== "calls") return;
    for (let i = stack.length - 2, inner = true; i >= 0; i--) {
      const open = stack[i]!;
      if (!open.operands) continue;
      const child = open.children;
      const callee = inner && child === 1 && open.kind.endsWith("CallExpr");
      inner = false;
      if (callee) continue;
      if (!open.operands.has(child)) open.operands.set(child, new Set());
      open.operands.get(child)!.add(to);
    }
  };
  /** The function declared last has a body, so what follows belongs to it. */
  const body = (open: Open | undefined) => {
    const fn = open?.key && facts.fns[open.key];
    if (!fn || !open.at || open.fn) return;
    if (fn.file) {
      // Only an instance of a template says what the template calls, and there can be many.
      if (open.key!.endsWith("<T>")) open.fn = open.key;
      return;
    }
    const split = open.at.lastIndexOf(":");
    fn.file = open.at.slice(0, split);
    fn.line = Number(open.at.slice(split + 1));
    open.fn = open.key;
  };
  const close = (depth: number) => {
    while (stack.length && stack.at(-1)!.depth >= depth) {
      const open = stack.pop()!;
      if (open.operands && open.operands.size > 1) {
        const fn = owner();
        if (fn) facts.operands.push({ fn, at: open.at!, kind: open.kind, calls: [...open.operands.values()].map((set) => [...set]) });
      }
    }
  };

  for await (const text of createInterface({ input: clang.stdout })) {
    const match = LINE.exec(text);
    if (!match) {
      const initializer = /^([ |`-]*)CXXCtorInitializer /.exec(text);
      if (initializer) {
        close(initializer[1]!.length);
        body(stack.at(-1));
        continue;
      }
      const base = BASE.exec(text);
      const record = base && enclosingRecord();
      const bases = record && facts.classes[record.record!]?.bases;
      if (base && bases && !bases.includes(className(base[2]!))) bases.push(className(base[2]!));
      continue;
    }
    const [, indent, kind, address, parent, previous, range, position, rest] = match as unknown as string[];
    const depth = indent!.length;
    close(depth);
    const above = stack.at(-1);
    if (above) above.children++;
    locate(range!);
    const at = file && `${file}:${line}`;
    if (position) locate(position);
    const here = file && `${file}:${line}`;
    const open: Open = { depth, kind: kind!, children: 0, at };
    stack.push(open);

    switch (kind) {
      case "CXXRecordDecl":
      case "ClassTemplateSpecializationDecl": {
        const name = /(?:class|struct|union) (?:([\w:]+) )?definition/.exec(rest!);
        const outer = enclosingRecord()?.record;
        const known = /(?:class|struct|union) (?!definition)(\w+)/.exec(rest!)?.[1];
        const full = known && (outer && outer !== known ? `${outer}::${known}` : known);
        if (full) records.set(address!, full);
        if (!name || !full) break;
        open.record = full;
        open.template = kind === "ClassTemplateSpecializationDecl" || above?.kind === "ClassTemplateDecl";
        if (here) facts.classes[full] ??= { file, line, bases: [] };
        break;
      }
      case "FunctionDecl":
      case "CXXMethodDecl":
      case "CXXConstructorDecl":
      case "CXXDestructorDecl":
      case "CXXConversionDecl": {
        const declared = /^(.+?) '(.*?)'(.*)$/.exec(rest!.replace(FLAGS, ""));
        if (!declared) break;
        const [, name, type, tail] = declared as unknown as string[];
        const record = kind === "FunctionDecl" ? undefined : ((parent && records.get(parent)) ?? enclosingRecord()?.record);
        const template = enclosingRecord()?.template || above?.kind === "FunctionTemplateDecl";
        let key = (record ? record + "::" : "") + name + "|" + (template ? "<T>" : type);
        if (kind === "FunctionDecl" && / static/.test(tail!) && here) key += "|" + file;
        if (previous && functions.has(previous)) key = functions.get(previous)!;
        functions.set(address!, key);
        open.key = key;
        if (here && !facts.fns[key]) facts.fns[key] = { file: "", line: 0, virtual: false, calls: [], fields: [], globals: [] };
        if (facts.fns[key] && / virtual/.test(tail!)) facts.fns[key]!.virtual = true;
        open.at = here;
        break;
      }
      case "CompoundStmt":
        body(above);
        break;
      case "FieldDecl": {
        const name = /^(\w+) '/.exec(rest!.replace(FLAGS, ""))?.[1];
        const record = enclosingRecord()?.record;
        if (name && record && here) fields.set(address!, `${record}.${name}`);
        break;
      }
      case "VarDecl": {
        const name = /^(\w+) '/.exec(rest!.replace(FLAGS, ""))?.[1];
        if (!name || !here || owner()) break;
        const record = (parent && records.get(parent)) ?? enclosingRecord()?.record;
        const full = record ? `${record}::${name}` : name;
        fields.set(address!, full);
        if (!/ extern/.test(rest!) && (!record || !above || above.kind === "TranslationUnitDecl")) facts.globals[full] ??= file;
        break;
      }
      case "MemberExpr": {
        const target = /(?:->|\.)(?:\S.*? )?(0x[0-9a-f]+)/.exec(rest!)?.[1];
        // A member used in a class before its declaration is not known yet: its address stands in for it.
        if (target) note("calls", functions.get(target) ?? LATER + target, at);
        break;
      }
      case "DeclRefExpr": {
        const target = / (Function|CXXMethod|Var) (0x[0-9a-f]+) /.exec(rest!);
        if (!target) break;
        if (target[1] !== "Var") {
          const fn = functions.get(target[2]!);
          if (fn) note("calls", fn, at);
        } else if (fields.has(target[2]!)) note("globals", fields.get(target[2]!)!, at);
        break;
      }
      case "CXXConstructExpr":
      case "CXXTemporaryObjectExpr": {
        const [, type, signature] = /^ '(.*?)'(?::'.*?')? '(.*?)'/.exec(rest!) ?? [];
        if (!type) break;
        const name = className(type);
        const key = `${name}::${name}|`;
        note("calls", facts.fns[key + signature] ? key + signature : key + "<T>", at);
        break;
      }
      case "CXXNewExpr": {
        const fn = functions.get(/ (?:Function|CXXMethod) (0x[0-9a-f]+) 'operator new/.exec(rest!)?.[1] ?? "");
        if (fn) note("calls", fn, at);
        break;
      }
      case "ImplicitCastExpr":
      case "CStyleCastExpr":
        if (deleting) {
          const name = className(/'(.*?)'/.exec(rest!)?.[1] ?? "");
          if (facts.classes[name]) note("calls", `${name}::~${name}|void () noexcept`, at);
        }
        break;
    }
    deleting = kind === "CXXDeleteExpr";
    if (OPERANDS.has(kind!) && !(kind === "BinaryOperator" && SEQUENCED.test(rest!))) open.operands = new Map();
    if (file) files.add(file);
  }
  close(0);
  if ((await exit) !== 0) throw new Error(`clang failed on ${unit.file}`);
  const known = (to: string) => (to.startsWith(LATER) ? functions.get(to.slice(1)) : to);
  const once = (uses: Use[]) => [...new Map(uses.map((use) => [use.to + use.at, use])).values()];
  for (const [key, fn] of Object.entries(facts.fns)) {
    fn.fields = fn.calls.flatMap(({ to, at }) => (fields.has(to.slice(1)) && !known(to) ? { to: fields.get(to.slice(1))!, at } : []));
    fn.calls = fn.calls.flatMap(({ to, at }) => (known(to) ? { to: known(to)!, at } : []));
    if (key.endsWith("<T>")) [fn.fields, fn.calls] = [once(fn.fields), once(fn.calls)];
  }
  for (const each of facts.operands) each.calls = each.calls.map((calls) => calls.flatMap((to) => known(to) ?? []));
  facts.operands = facts.operands.filter(({ calls }) => calls.filter((each) => each.length).length > 1);
  // Declarations without a body in this file are defined elsewhere.
  for (const [key, fn] of Object.entries(facts.fns)) if (!fn.file && !fn.virtual) delete facts.fns[key];
  facts.files = [...files];
  return facts;
}

// ---------------------------------------------------------------------------------------------------- all files

function units(build: string, root: string): Unit[] {
  const commands = JSON.parse(execFileSync("ninja", ["-C", build, "-t", "compdb"], { encoding: "utf8", maxBuffer: 1 << 28 }).replace(/^ninja: .*\n/, "")) as { command: string; file: string }[];
  const found = new Map<string, Unit>();
  for (const { command, file } of commands) {
    if (!file.startsWith(root + "/") || !/^(RA|SDLLIB|WINVQ|port)\//.test(file.slice(root.length + 1))) continue;
    const flags: string[] = [];
    const words = command.split(/\s+/);
    words.forEach((word, i) => {
      if (/^-[DUI]/.test(word) || word.startsWith("-std=")) flags.push(word.replace(/""/g, ""));
      if (word === "-isystem") flags.push(word, words[i + 1]!);
    });
    const unit = { file: file.slice(root.length + 1), flags };
    if ((found.get(unit.file)?.flags.length ?? 0) < flags.length) found.set(unit.file, unit);
  }
  return [...found.values()];
}

function merge(into: Facts, more: Facts) {
  for (const [key, fn] of Object.entries(more.fns)) {
    const have = into.fns[key];
    if (key.startsWith(FILE_SCOPE) && have) continue;
    if (!have || (!have.file && fn.file)) into.fns[key] = { ...fn, virtual: fn.virtual || !!have?.virtual };
    else if (fn.virtual) have.virtual = true;
  }
  for (const [name, record] of Object.entries(more.classes)) if (!into.classes[name] || record.bases.length > into.classes[name]!.bases.length) into.classes[name] = record;
  for (const [name, file] of Object.entries(more.globals)) if (!into.globals[name] || into.globals[name]!.endsWith(".h")) into.globals[name] = file;
  into.operands.push(...more.operands);
  into.files.push(...more.files);
}

async function readAll(build: string, root: string): Promise<Facts> {
  const queue = units(build, root);
  if (!queue.length) throw new Error(`${build} builds nothing from ${root}`);
  const all: Facts = { fns: {}, classes: {}, globals: {}, operands: [], files: [] };
  const results = new Map<string, Facts>();
  const order = queue.map((unit) => unit.file).sort();
  await Promise.all(
    Array.from({ length: availableParallelism() }, () =>
      new Promise<void>((done, fail) => {
        const worker = new Worker(new URL(import.meta.url), { workerData: root });
        const next = () => {
          const unit = queue.shift();
          if (unit) worker.postMessage(unit);
          else void worker.terminate().then(() => done());
        };
        worker.on("message", ({ file, facts }: { file: string; facts: Facts }) => {
          results.set(file, facts);
          next();
        });
        worker.on("error", fail);
        next();
      }),
    ),
  );
  for (const file of order) merge(all, results.get(file)!);
  all.files = [...new Set([...all.files, ...order])].sort();
  const seen = new Set<string>();
  all.operands = all.operands.filter((each) => !seen.has(JSON.stringify(each)) && seen.add(JSON.stringify(each)));
  return all;
}

if (!isMainThread) {
  parentPort!.on("message", async (unit: Unit) => parentPort!.postMessage({ file: unit.file, facts: await parse(unit, workerData as string) }));
}

// ---------------------------------------------------------------------------------------------------- what follows from it

const short = (key: string) => key.split("|")[0]!;
/** `RA/drive.cpp` and `RA/drive.h` are one module, as they become one TypeScript file. */
const moduleOf = (file: string) =>
  file.startsWith("WINVQ/") ? "WINVQ" : file.startsWith("port/") ? "port" : file.replace("/include/", "/").replace(/\.\w+$/, "");

class Graph {
  readonly facts: Facts;
  readonly byName = new Map<string, string[]>();
  readonly heirs = new Map<string, string[]>();
  constructor(facts: Facts) {
    this.facts = facts;
    for (const key of Object.keys(facts.fns)) this.byName.set(short(key), [...(this.byName.get(short(key)) ?? []), key]);
    for (const [name, { bases }] of Object.entries(facts.classes)) for (const base of bases) this.heirs.set(base, [...(this.heirs.get(base) ?? []), name]);
  }
  descendants(name: string): string[] {
    const found = new Set<string>();
    const walk = (each: string) => this.heirs.get(each)?.forEach((heir) => !found.has(heir) && (found.add(heir), walk(heir)));
    walk(name);
    return [...found];
  }
  /** The functions a call can end in: for a virtual one also those of all heirs. */
  targets(key: string): string[] {
    const fn = this.facts.fns[key];
    if (!fn) return this.byName.get(short(key)) ?? [];
    const split = short(key).lastIndexOf("::");
    if (!fn.virtual || split < 0) return [key];
    const method = short(key).slice(split + 2);
    const rest = key.slice(short(key).length);
    const heirs = this.descendants(key.slice(0, split)).map((name) => `${name}::${method.startsWith("~") ? "~" + name : method}${rest}`);
    return [key, ...heirs.filter((heir) => this.facts.fns[heir])];
  }
  reach(roots: string[], stop: RegExp): Set<string> {
    const seen = new Set<string>();
    const open = roots.flatMap((root) => this.byName.get(root) ?? []);
    while (open.length) {
      const key = open.pop()!;
      if (seen.has(key) || stop.test(short(key))) continue;
      seen.add(key);
      for (const call of this.facts.fns[key]!.calls) open.push(...this.targets(call.to));
    }
    return seen;
  }
}

// ---------------------------------------------------------------------------------------------------- the document

const DRAWS = new Set(["Random_Pick", "Percent_Chance"]);
/** Coord_Scatter draws a direction for its caller, so a call of it is a draw too. */
const DRAWS_HIDDEN = new Set([...DRAWS, "Coord_Scatter"]);
/** Where a tick, an order or the start of a mission enters the engine. */
const ROOTS = ["LogicClass::AI", "EventClass::Execute", "LayerClass::Sort", "Read_Scenario"];
/** Templates that hold other classes. What they call in those is not a need of their own. */
const CONTAINERS = new Set(["vector", "dynavec", "heap", "ccptr"].map((name) => `RA/${name}`));

/** Functions that only draw or debug. */
const DRAWING = /::(?:Draw_\w+|Render\w*|Debug_Dump|Print\w*|Electric_Zap|Techno_Draw_Object)$/;
/** Functions through which the engine is not followed: drawing, clicks, menus and what comes after a mission. */
const OUTSIDE = new RegExp(
  `${DRAWING.source}|::(?:Active_Click_With|What_Action|Player_Assign_Mission|Response_\\w+)$|^MouseClass::AI$|` +
    "^(?:Do_Win|Do_Lose|Do_Restart|Do_Draw|Call_Back|Play_Movie|Force_CD_Available|Emergency_Exit|Restate_Mission|Shake_The_Screen|Save_Game|MonoClass|WWMessageBox)",
);
/** Files that belong to both sides, or hold pictures, and whose functions the engine asks for something. */
const SHARED = new Set(["display", "radar", "sidebar", "audio", "options", "2keyfram", "compat"].map((name) => `RA/${name}`));

const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((cell) => cell.trim());
const code = (name: string) => "`" + name + "`";

/** Replaces the derived cells of the tables in a region. Rows are known by the name in their first cell. */
function refill(text: string, region: string, derived: Map<string, Record<string, string>>, complain: (message: string) => void): string {
  return text.replace(new RegExp(`(<!-- derived:${region} -->\n)([\\s\\S]*?)(<!-- end -->)`), (_, open: string, body: string, end: string) => {
    let columns: string[] = [];
    const placed = new Set<string>();
    const lines = body.split("\n").map((line, i, all) => {
      if (!line.startsWith("|")) return line;
      if (/^\|[\s:|-]+\|$/.test(line)) return line;
      if (/^\|[\s:|-]+\|$/.test(all[i + 1] ?? "")) {
        columns = cells(line);
        return line;
      }
      const row = cells(line);
      const name = /`([^`]+)`/.exec(row[0]!)?.[1] ?? row[0]!;
      const values = derived.get(name);
      if (!values) {
        complain(`${region}: ${name} is not in the C++`);
        return line;
      }
      placed.add(name);
      columns.forEach((column, c) => {
        if (column in values) row[c] = values[column]!;
        else if (!row[c]) complain(`${region}: ${name} has no "${column}"`);
      });
      return `| ${row.join(" | ")} |`;
    });
    for (const [name, values] of derived) {
      if (placed.has(name)) continue;
      complain(`${region}: ${name} is missing`);
      lines.splice(lines.length - 1, 0, `| ${code(name)} | ${columns.slice(1).map((column) => values[column] ?? "").join(" | ")} |`);
    }
    return open + lines.join("\n") + end;
  });
}

const replace = (text: string, region: string, body: string) =>
  text.replace(new RegExp(`(<!-- derived:${region} -->\n)[\\s\\S]*?(<!-- end -->)`), (_, open: string, end: string) => open + body + "\n" + end);

function codeLines(path: string): number {
  const text = readFileSync(path, "latin1").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*/g, "");
  return text.split("\n").filter((line) => line.trim()).length;
}

/** The names most used first, at most `most` of them. */
function ranked(counts: Map<string, number>, most: number): string {
  const names = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([name]) => name.replace(/^RA\//, ""));
  return names.slice(0, most).join(", ") + (names.length > most ? ` +${names.length - most}` : "") || "-";
}
const count = <K>(map: Map<K, number>, key: K, by = 1) => map.set(key, (map.get(key) ?? 0) + by);

function document(facts: Facts, root: string): { text: string; complaints: string[] } {
  const graph = new Graph(facts);
  const complaints: string[] = [];
  const complain = (message: string) => complaints.push(message);
  let text = readFileSync(DOC, "utf8");

  // Which module uses which.
  const uses = new Map<string, Map<string, number>>();
  const usedBy = new Map<string, Map<string, number>>();
  const use = (from: string, to: string) => {
    if (!to || from === to || (CONTAINERS.has(from) && !CONTAINERS.has(to))) return;
    if (!uses.has(from)) uses.set(from, new Map());
    if (!usedBy.has(to)) usedBy.set(to, new Map());
    count(uses.get(from)!, to);
    count(usedBy.get(to)!, from);
  };
  const functions = new Map<string, number>();
  for (const [key, fn] of Object.entries(facts.fns)) {
    if (!fn.file) continue;
    const from = moduleOf(fn.file);
    if (!key.startsWith(FILE_SCOPE)) count(functions, from);
    for (const { to } of fn.calls) use(from, moduleOf(facts.fns[graph.targets(to)[0] ?? ""]?.file ?? ""));
    for (const { to } of fn.fields) use(from, moduleOf(facts.classes[to.slice(0, to.lastIndexOf("."))]?.file ?? ""));
    for (const { to } of fn.globals) use(from, moduleOf(facts.globals[to] ?? ""));
  }
  for (const { file, bases } of Object.values(facts.classes)) for (const base of bases) use(moduleOf(file), moduleOf(facts.classes[base]?.file ?? ""));

  // The modules: every file of RA, and those of the libraries that are compiled.
  const compiled = new Set(facts.files);
  const all = [...readdirSync(`${root}/RA`).filter((name) => /\.(cpp|h)$/.test(name)).map((name) => `RA/${name}`), ...facts.files.filter((file) => /^(SDLLIB|WINVQ|port)\//.test(file))];
  const modules = new Map<string, string[]>();
  for (const file of [...new Set(all)].sort()) modules.set(moduleOf(file), [...(modules.get(moduleOf(file)) ?? []), file]);
  const lines = new Map([...modules].map(([name, files]) => [name, files.reduce((sum, file) => sum + codeLines(`${root}/${file}`), 0)]));
  const goes = new Map<string, string>();
  for (const line of /<!-- derived:files -->([\s\S]*?)<!-- end -->/.exec(text)![1]!.split("\n")) {
    const [first, , to] = cells(line);
    const name = /^`([^`]+)`$/.exec(first ?? "")?.[1];
    if (name) goes.set(name, /^\w+/.exec(to ?? "")?.[0] ?? "");
  }
  for (const [name, to] of goes) if (!["engine", "both", "formats", "browser", "dropped"].includes(to)) complain(`files: ${name} goes to "${to}"`);

  // What is dropped says nothing about what is needed, so it is only named where nothing else is left.
  const stays = (name: string) => goes.get(name) !== "dropped";
  const staying = (map: Map<string, number> | undefined) => new Map([...(map ?? [])].filter(([name]) => stays(name)));
  const total = [...goes.keys()].filter(stays).length;
  const everywhere = new Set([...modules.keys()].filter((name) => stays(name) && staying(usedBy.get(name)).size > total / 3));
  const rows = new Map<string, Record<string, string>>();
  for (const [name, files] of modules) {
    const needs = [...staying(uses.get(name))].filter(([other]) => !everywhere.has(other));
    const by = staying(usedBy.get(name));
    rows.set(name, {
      Lines: String(lines.get(name)),
      Functions: files.some((file) => compiled.has(file)) ? String(functions.get(name) ?? 0) : "not compiled",
      Needs: ranked(new Map(needs), 8),
      "Needed by": by.size || !usedBy.has(name) ? ranked(by, everywhere.has(name) ? 4 : 8) : "only what is dropped",
    });
  }
  text = refill(text, "files", rows, complain);
  text = replace(text, "everywhere", [...everywhere].map((name) => name.replace(/^RA\//, "")).join(", ") + ".");

  // Classes as trees.
  const drawn = new Set<string>();
  const tree = (name: string, depth: number): string[] => {
    const { file, bases } = facts.classes[name]!;
    const others = bases.slice(1);
    drawn.add(name);
    const line = "  ".repeat(depth) + `${name}${others.length ? ` + ${others.join(" + ")}` : ""}  (${file.replace(/^RA\//, "")})`;
    const heirs = (graph.heirs.get(name) ?? []).filter((heir) => facts.classes[heir]!.bases[0] === name && kept(heir)).sort();
    return [line, ...heirs.flatMap((heir) => tree(heir, depth + 1))];
  };
  const kept = (name: string) => /engine|both|formats|browser/.test(goes.get(moduleOf(facts.classes[name]!.file)) ?? "");
  const roots = Object.keys(facts.classes).filter((name) => kept(name) && !facts.classes[name]!.bases.some((base) => facts.classes[base])).sort();
  const trees = roots.filter((name) => graph.heirs.has(name)).flatMap((name) => tree(name, 0));
  text = replace(text, "classes", "```\n" + trees.join("\n") + "\n```\n\nWithout a base and without heirs: " + roots.filter((name) => !drawn.has(name) && !/[a-z]Type$/.test(name)).join(", ") + ".");

  // Draws of the game's random numbers.
  const source = new Map<string, string[]>();
  const expression = (at: string): string => {
    const split = at.lastIndexOf(":");
    const file = at.slice(0, split);
    if (!source.has(file)) source.set(file, readFileSync(`${root}/${file}`, "latin1").split(/\r?\n/));
    const found: string[] = [];
    const line = source.get(file)![Number(at.slice(split + 1)) - 1]!;
    for (const match of line.matchAll(/\b(Random_Pick|Percent_Chance)\s*\(/g)) {
      let end = match.index + match[0].length;
      for (let open = 1; open && end < line.length; end++) open += line[end] === "(" ? 1 : line[end] === ")" ? -1 : 0;
      found.push(line.slice(match.index, end));
    }
    return found.join(", ");
  };
  const sorted = Object.entries(facts.fns).filter(([, fn]) => fn.file).sort(([, a], [, b]) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
  const ticks = graph.reach(["LogicClass::AI"], OUTSIDE);
  const orders = graph.reach(["EventClass::Execute"], OUTSIDE);
  const starts = graph.reach(["Read_Scenario"], OUTSIDE);
  const draws: string[] = [];
  let drawCount = 0;
  for (const [key, fn] of sorted) {
    const own = fn.calls.filter(({ to }) => DRAWS.has(short(to)));
    if (!own.length) continue;
    drawCount += own.length;
    const when = [ticks.has(key) && "tick", orders.has(key) && "order", starts.has(key) && "start"].filter(Boolean).join(", ") || "neither";
    const places = [...new Set(own.map(({ at }) => at))].map((at) => `${at.split(":")[1]} ${code(expression(at).replace(/\|/g, "\\|"))}`);
    draws.push(`| ${code(short(key))} | ${moduleOf(fn.file).slice(3)} | ${when} | ${places.join("<br>")} |`);
  }
  text = replace(text, "draws", `${drawCount} calls in ${draws.length} functions.\n\n| Function | File | When | Line and call |\n|---|---|---|---|\n${draws.join("\n")}`);
  const scatter = sorted.flatMap(([key, fn]) => fn.calls.filter(({ to }) => short(to) === "Coord_Scatter").map(({ at }) => `${code(short(key))} ${at.split(":")[1]}`));
  text = replace(text, "scatter", scatter.join(", ") + ".");
  const twice = facts.operands.filter(({ calls }) => calls.filter((each) => each.some((to) => DRAWS_HIDDEN.has(short(to)))).length > 1);
  text = replace(
    text,
    "operands",
    "| Place | Function | Draws, from left to right |\n|---|---|---|\n" +
      twice.map(({ at, fn, calls }) => `| ${at.replace(/^RA\//, "")} | ${code(short(fn))} | ${calls.map((each) => each.map(short).filter((name) => DRAWS_HIDDEN.has(name)).join(" + ")).filter(Boolean).map(code).join(", then ")} |`).join("\n"),
  );

  // What the engine asks of files that do not belong to it alone.
  const engine = graph.reach(ROOTS, OUTSIDE);
  const helpers = new Set([...CONTAINERS, "RA/jshell", "RA/conquer"]); // the last two: fading tables, radar icons, sizes of shapes
  const across = (file: string) => goes.get(moduleOf(file)) === "browser" || SHARED.has(moduleOf(file));
  const asked = new Map<string, Record<string, string>>();
  const askers = new Map<string, Map<string, number>>();
  for (const key of engine) {
    const fn = facts.fns[key]!;
    if (across(fn.file) || helpers.has(moduleOf(fn.file)) || !["engine", "both"].includes(goes.get(moduleOf(fn.file)) ?? "")) continue;
    for (const { to } of fn.calls) {
      const file = facts.fns[graph.targets(to)[0] ?? ""]?.file;
      if (!file || !across(file) || DRAWING.test(short(to))) continue;
      const name = short(to);
      if (!askers.has(name)) askers.set(name, new Map());
      count(askers.get(name)!, short(key));
      asked.set(name, { In: moduleOf(file).replace(/^RA\//, "") });
    }
  }
  for (const [name, by] of askers) asked.get(name)!["Asked by"] = ranked(by, 5);
  text = refill(text, "asked", new Map([...asked].sort()), complain);

  // The pieces of work. A file that goes to both sides is in one piece of each table.
  for (const [region, wanted] of [["pieces", /engine|both|formats/], ["browser-pieces", /browser|both/]] as const) {
    const pieces = new Map<string, string[]>();
    const pieceOf = new Map<string, string>();
    for (const line of new RegExp(`<!-- derived:${region} -->([\\s\\S]*?)<!-- end -->`).exec(text)![1]!.split("\n")) {
      const [number, , files] = cells(line);
      if (!/^B?\d+$/.test(number ?? "")) continue;
      pieces.set(number!, [...files!.matchAll(/`([^`]+)`/g)].map(([, name]) => (name!.includes("/") ? name! : `RA/${name}`)));
      for (const name of pieces.get(number!)!) {
        if (pieceOf.has(name)) complain(`${region}: ${name} is in ${pieceOf.get(name)} and ${number}`);
        if (!wanted.test(goes.get(name) ?? "")) complain(`${region}: ${name} in ${number} goes to ${goes.get(name)}`);
        pieceOf.set(name, number!);
      }
    }
    for (const [name, to] of goes) if (wanted.test(to) && !pieceOf.has(name)) complain(`${region}: ${name} is in no piece`);
    const needs = new Map([...pieces.keys()].map((number) => [number, new Map<string, number>()]));
    for (const [name, number] of pieceOf) for (const [other, n] of uses.get(name) ?? []) if (pieceOf.has(other) && pieceOf.get(other) !== number) count(needs.get(number)!, pieceOf.get(other)!, n);
    const common = (number: string) => [...needs.values()].filter((each) => each.has(number)).length > pieces.size * 0.75;
    const derived = new Map<string, Record<string, string>>();
    for (const [number, names] of pieces)
      derived.set(number, {
        Lines: String(names.reduce((sum, name) => sum + (lines.get(name) ?? 0), 0)),
        "Uses most": ranked(new Map([...needs.get(number)!].filter(([other]) => !common(other))), 6),
      });
    text = refill(text, region, derived, complain);
  }
  return { text, complaints };
}

if (isMainThread) {
  const root = process.env["RA_SOURCE"];
  const build = process.env["RA_BUILD"];
  if (!root || !build) throw new Error("set RA_SOURCE and RA_BUILD");
  const facts = await readAll(build, root);
  const save = process.argv.indexOf("--facts");
  if (save > 0) writeFileSync(process.argv[save + 1]!, JSON.stringify(facts));
  console.log(`${facts.files.length} files, ${Object.keys(facts.classes).length} classes, ${Object.values(facts.fns).filter((fn) => fn.file).length} functions`);
  const { text, complaints } = document(facts, root);
  writeFileSync(DOC, text);
  for (const complaint of complaints) console.log(complaint);
  process.exitCode = complaints.length ? 1 : 0;
}
