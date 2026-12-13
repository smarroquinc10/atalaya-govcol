import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,f);
test('las fechas registradas usan días hábiles y los umbrales únicos del tablero',()=>{
  const { estado }=require('../lib/terminos.ts');
  assert.equal(estado('2027-01-12','2026-12-12'),'verde');
  assert.equal(estado('2026-12-18','2026-12-12'),'amarillo');
  assert.equal(estado('2026-12-15','2026-12-12'),'amarillo');
  assert.equal(estado('2026-12-14','2026-12-12'),'rojo');
  assert.equal(estado('2026-12-12','2026-12-12'),'rojo');
  assert.equal(estado('2026-12-11','2026-12-12'),'vencido');
  assert.equal(estado('2026-12-11','2026-12-12',false),'gris');
});
