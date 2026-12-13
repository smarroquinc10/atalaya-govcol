import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('300 guardados, 20 consultados, 280 en cola; reenviar y reabrir no duplica ni consulta otra vez',async()=>{
 const {crearCola,procesarCola}=require('../lib/cola-servidor.ts');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atalaya-cola-'));const archivo=path.join(dir,'cola.sqlite');
 const radicados=Array.from({length:300},(_,i)=>`0000000000002099${String(90001+i)}00`);
 let c=crearCola(archivo);const lote=c.encolar('token-ficticio',radicados,20);let consultas=0;
 await procesarCola(c,lote,async radicado=>{consultas++;return {ok:true,encontrado:true,radicado};});
 assert.equal(c.estado(lote).filter(x=>x.estado==='hecha').length,20);
 assert.equal(c.estado(lote).filter(x=>x.estado==='pendiente').length,280);c.cerrar();
 c=crearCola(archivo);const mismo=c.encolar('token-ficticio',radicados,20);assert.equal(lote,mismo);
 await procesarCola(c,lote,async()=>{consultas++;return {ok:true};});
 assert.equal(consultas,20);assert.equal(c.estado(lote).length,300);c.cerrar();
 assert.equal(path.dirname(path.resolve(dir)),path.resolve(os.tmpdir()));
 fs.rmSync(dir,{recursive:true,force:true});
});

test('tras una caída conserva el intento incierto sin cobrar otra vez y continúa al día siguiente',async()=>{
 const {crearCola,procesarCola}=require('../lib/cola-servidor.ts');
 let ahora=Date.parse('2026-12-12T12:00:00Z');
 const c=crearCola(':memory:',()=>ahora);
 const radicados=['11001310301220259045600','05001310500420249011200'];
 const id=c.encolar('token-ficticio',radicados,1);assert.equal(c.tomar(id),radicados[0]);
 ahora+=86400000;
 await procesarCola(c,id,async radicado=>({ok:true,radicado,encontrado:true}));
 assert.equal(c.estado(id)[0].resultado.ok,false);assert.match(c.estado(id)[0].resultado.mensaje,/interrump/);
 assert.equal(c.estado(id)[1].resultado.encontrado,true);c.cerrar();
});
