import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);

test('consultar disponibilidad no consume cupo y respeta límite global e individual',async()=>{
 const {crearCupo}=require('../lib/cupo-servidor.ts');
 const cupo=crearCupo(':memory:',3,2);
 try {
  assert.equal(cupo.disponible('a'),2);assert.equal(cupo.disponible('a'),2);
  assert.equal(await cupo.reservar('a',2),true);
  assert.equal(cupo.disponible('a'),0);assert.equal(cupo.disponible('b'),1);
  assert.equal(await cupo.reservar('b',1),true);assert.equal(cupo.disponible('c'),0);
 } finally {cupo.cerrar();}
});

test('la disponibilidad en memoria usa el mismo cupo y cambia a medianoche de Colombia',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-15T04:59:59Z')});
 const claves=['NODE_ENV','VERCEL','ATALAYA_CUPO_DB','ATALAYA_LIMITE_IP','ATALAYA_LIMITE_DIA'];
 const previo=Object.fromEntries(claves.map(k=>[k,process.env[k]]));
 t.after(()=>{for(const k of claves){if(previo[k]===undefined)delete process.env[k];else process.env[k]=previo[k];}});
 process.env.NODE_ENV='production';delete process.env.ATALAYA_CUPO_DB;
 process.env.ATALAYA_LIMITE_IP='1';process.env.ATALAYA_LIMITE_DIA='2';
 const c=require('../lib/consulta-configurada.ts');
 assert.equal(c.cupoDisponibleConfigurado('192.0.2.230'),1);
 await c.reservarCupoConfigurado('192.0.2.230',1);
 assert.equal(c.cupoDisponibleConfigurado('192.0.2.230'),0);
 t.mock.timers.tick(1000);
 assert.equal(c.cupoDisponibleConfigurado('192.0.2.230'),1);
});
