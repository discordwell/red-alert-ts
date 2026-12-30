import assert from 'node:assert/strict'
import { once } from 'node:events'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { test } from 'node:test'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import ts from 'typescript'
import { parseOrders } from '../../judge/format.ts'
import '../../src/browser/draw/all.ts'
import { SeenBuff } from '../../src/browser/draw/shared.ts'
import { ChronalVortex, Coord_Add, Houses, Init_Game, Keyboard, Load_Game, Map as TheMap, Save_Game, Scen, Session, XY_Coord } from '../../src/engine/all.ts'
import { Give_Order, Main_Loop, Open_Folder, Start_Mission } from '../../src/engine/index.ts'
import { LEFT_OUT, VARIABLES } from '../../src/engine/saveload.ts'

/** Variables that Save_Game cannot see and need not: they are no state of a game. */
const NO_STATE: Record<string, string> = {
  'bdata.ts _list': 'filled anew at each use',
  'cdata.ts _occupy': 'filled anew at each use',
  'coord.ts _manual': 'filled anew at each use',
  'coord.ts _spillagelist': 'filled anew at each use',
  'sdata.ts _occupy': 'filled anew at each use',
  'findpath.ts DestLocation': 'set by each Find_Path',
  'findpath.ts path': 'filled anew by each Find_Path',
  'findpath.ts pleft': 'filled anew by each Find_Path',
  'findpath.ts pright': 'filled anew by each Find_Path',
  'findpath.ts moves_left': 'filled anew by each Find_Path',
  'findpath.ts moves_right': 'filled anew by each Find_Path',
  'findpath.ts LeftOverlap': 'filled anew by each Find_Path',
  'findpath.ts RightOverlap': 'filled anew by each Find_Path',
  'radio.ts LParam': 'another name for G.LParam',
  'display.ts TheaterData': 'the MIX file of the theater, which Load_Game opens',
  'mfcd.ts Folder': 'where the data is',
}

const folder = join(import.meta.dirname, '../../src/engine')
const Writes = new Set(['push', 'pop', 'shift', 'unshift', 'splice', 'fill', 'set', 'sort', 'reverse', 'copyWithin', 'add', 'delete', 'clear'])

/** The variables of a file that change and that nobody else sees, and what else would escape Save_Game. */
function Hidden(file: ts.SourceFile, checker: ts.TypeChecker): string[] {
  const found = new Set<string>()
  const consts = new Set<ts.Symbol>()
  for (const statement of file.statements) {
    const exported = ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)
    if (ts.isClassDeclaration(statement) && !exported) found.add(`class ${statement.name!.text}`)
    if (!ts.isVariableStatement(statement)) continue
    const isConst = (statement.declarationList.flags & ts.NodeFlags.Const) !== 0
    for (const { name } of statement.declarationList.declarations) {
      if (!isConst && !(exported && (name.getText() in LEFT_OUT || name.getText() in VARIABLES))) found.add(name.getText())
      if (isConst && !exported && ts.isIdentifier(name)) consts.add(checker.getSymbolAtLocation(name)!)
    }
  }

  const Visit = (node: ts.Node): void => {
    if (ts.isPrivateIdentifier(node)) found.add(node.text)
    if (ts.isIdentifier(node) && consts.has(checker.getSymbolAtLocation(node)!) && !(ts.isVariableDeclaration(node.parent) && node.parent.name === node) && Is_Written(node, checker)) found.add(node.text)
    ts.forEachChild(node, Visit)
  }
  Visit(file)
  return [...found].map((name) => `${basename(file.fileName)} ${name}`)
}

/** Whether this mention of a constant may change what is in it. */
function Is_Written(name: ts.Identifier, checker: ts.TypeChecker): boolean {
  let node: ts.Expression = name
  while ((ts.isPropertyAccessExpression(node.parent) || ts.isElementAccessExpression(node.parent) || ts.isNonNullExpression(node.parent)) && node.parent.expression === node) node = node.parent
  const { parent } = node
  if (ts.isBinaryExpression(parent) && parent.left === node && parent.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && parent.operatorToken.kind <= ts.SyntaxKind.LastAssignment) return true
  if ((ts.isPrefixUnaryExpression(parent) || ts.isPostfixUnaryExpression(parent)) && (parent.operator === ts.SyntaxKind.PlusPlusToken || parent.operator === ts.SyntaxKind.MinusMinusToken)) return true
  if (ts.isCallExpression(parent) && parent.expression === node) return ts.isPropertyAccessExpression(node) && Writes.has(node.name.text)
  if (ts.isSpreadElement(parent) || ts.isForOfStatement(parent)) return false
  // Whoever gets it could write into it, unless it is a value or a type forbids that.
  const taken = checker.getContextualType(node)
  return node === name && Is_Mutable(checker.getTypeAtLocation(name), checker) && (taken === undefined || Is_Mutable(taken, checker))
}

function Is_Mutable(type: ts.Type, checker: ts.TypeChecker): boolean {
  if ((type.flags & ts.TypeFlags.Object) === 0 || type.getCallSignatures().length > 0) return false
  if (checker.isArrayType(type) || checker.isTupleType(type)) return type.symbol?.name !== 'ReadonlyArray' && !(type as ts.TupleTypeReference).target?.readonly
  return type.getProperties().some((property) => (ts.getCombinedModifierFlags(property.valueDeclaration!) & ts.ModifierFlags.Readonly) === 0)
}

test('no file of the engine keeps from Save_Game what may be state of a game', { skip: !isMainThread }, () => {
  const names = readdirSync(folder).filter((name) => !['all.ts', 'index.ts', 'saveload.ts'].includes(name))
  const all = readFileSync(join(folder, 'all.ts'), 'utf8')
  assert.deepEqual(names.filter((name) => !all.includes(`export * from './${name}'`)), [])

  const files = names.map((name) => join(folder, name))
  const program = ts.createProgram(files, { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, allowImportingTsExtensions: true, noEmit: true, strict: true })
  const checker = program.getTypeChecker()
  const hidden = files.flatMap((file) => Hidden(program.getSourceFile(file)!, checker))
  assert.deepEqual(hidden.filter((name) => !(name in NO_STATE)), [])
})

const data = process.env.RA_DATA ?? 'data'
Object.assign(Keyboard, { MouseX: 240, MouseY: 200 }) // At the edge it would scroll the view into the dark.

function Play(from: number, to: number): void {
  const orders = parseOrders(readFileSync(join(import.meta.dirname, '../../judge/orders/SCU02EA-build.txt'), 'utf8'))
  for (let tick = from; tick < to; tick++) {
    Main_Loop(() => orders.filter((order) => order.tick === tick).forEach(({ type, values }) => Give_Order(type, values)), () => {})
  }
}

/** The same game, saved by a version of the program in which no building has a cost. */
function Without_Cost(game: string): string {
  const { Classes, Heaps, ...rest } = JSON.parse(game)
  const cost = Classes.BuildingTypeClass.indexOf('Cost')
  Classes.BuildingTypeClass.splice(cost, 1)
  for (const [, values] of Heaps.find(([path]: [string]) => path === 'BuildingTypes')[2]) values.splice(cost, 1)
  return JSON.stringify({ Classes, Heaps, ...rest })
}

/** Plays on. Returns what the player sees after 20 ticks, and the whole state after 1000. */
function Go_On(): string {
  Play(1500, 1520)
  const page = Buffer.alloc(640 * 400)
  SeenBuff.To_Buffer(0, 0, 640, 400, page)
  Play(1520, 2500)
  return page.toString('base64') + Save_Game()
}

// The second test starts this file again as a program that has not played yet.
if (!isMainThread) {
  Init_Game(Open_Folder(data))
  Load_Game(workerData as string)
  parentPort!.postMessage(Go_On())
}

test('a loaded game goes on like the one that was saved', { skip: !isMainThread || (!existsSync(data) && 'no data') }, async () => {
  Init_Game(Open_Folder(data))
  const unplayed = Save_Game()
  Start_Mission('SCU02EA', 1, 1, data)
  Play(0, 1500)
  ChronalVortex.Appear(Coord_Add(TheMap.TacticalCoord, XY_Coord(0x900, 0x900))) // Its colours are kept by the drawing.
  const game = Save_Game()
  TheMap.Flag_To_Redraw(true) // As Load_Game does
  const end = Go_On()

  Load_Game(game)
  assert.ok(Go_On() === end, 'at once')
  Start_Mission('SCG05EA', 2, 2, data)
  Play(0, 100)
  Load_Game(game)
  assert.ok(Go_On() === end, 'after another mission')
  const [fresh] = await once(new Worker(new URL(import.meta.url), { workerData: game }), 'message')
  assert.ok(fresh === end, 'in a program that has just started')

  // Another version knew no cost of a building, and in Scen it had one field more, through which it first came to some memory that others share.
  Load_Game(game)
  Object.assign(Scen, { Extra: { Units: Houses.Ptr(0).UQuantity } })
  const other = Without_Cost(Save_Game()).replace('["Session",{', '["Session",{"Handle":"somebody",') // Today that is in LEFT_OUT.
  delete (Scen as { Extra?: object }).Extra
  assert.throws(() => Load_Game(other), /another version of the program, which differs in BuildingTypeClass.Cost, Scen.Extra/)
  assert.deepEqual(Load_Game(other, unplayed), ['BuildingTypeClass.Cost', 'Scen.Extra'])
  assert.ok(Go_On() === end && Session.Handle !== 'somebody', 'in another version')
  assert.throws(() => Load_Game('{}'), /no saved game/)
  Object.assign(Scen, { Fresh: () => {} })
  assert.throws(() => Save_Game(), /cannot hold Scen.Fresh/)
})
