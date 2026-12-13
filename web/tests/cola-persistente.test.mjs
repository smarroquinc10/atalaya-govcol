import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';
import {DatabaseSync} from 'node:sqlite';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('un cuerpo excesivo se informa como tamaño inválido, no como cupo agotado',async()=>{
 const {POST}=require('../app/api/consulta/cola/route.ts');
 const r=await POST(new Request('https://example.com/api/consulta/cola',{method:'POST',headers:{origin:'https://example.com','x-cola-token':'00000000-0000-0000-0000-000000000001','content-length':'8193'},body:'{}'}));
 assert.equal(r.status,413);
});
test('reanuda la migración de la cola si se interrumpe entre columnas',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atalaya-migracion-'));const archivo=path.join(dir,'cola.sqlite');
 const db=new DatabaseSync(archivo);db.exec("CREATE TABLE lote(id TEXT PRIMARY KEY,presupuesto INTEGER,consumidos INTEGER DEFAULT 0,ip TEXT DEFAULT '')");db.close();
 const {crearCola}=require('../lib/cola-servidor.ts');
 const c=crearCola(archivo);
 try {const id=c.encolar('nuevo',['00000000000020999000100'],20,'192.0.2.1');assert.equal(c.ipLote(id),'192.0.2.1');}
 finally{c.cerrar();fs.rmSync(dir,{recursive:true,force:true});}
});
test('conserva la IP, impide cambiarla y limita lotes nuevos sin penalizar reintentos',()=>{
 const {crearCola}=require('../lib/cola-servidor.ts');
 const c=crearCola(':memory:');const rad=['00000000000020999000100'];
 try {
  const id=c.encolar('primero',rad,20,'192.0.2.1');
  assert.equal(c.ipLote(id),'192.0.2.1');
  assert.throws(()=>c.encolar('primero',rad,20,'192.0.2.2'),/IP/);
  for(let i=0;i<4;i++)c.encolar(`otro-${i}`,rad,20,'192.0.2.1');
  assert.equal(c.encolar('primero',rad,20,'192.0.2.1'),id);
  assert.throws(()=>c.encolar('exceso',rad,20,'192.0.2.1'),/lotes/);
  assert.ok(c.encolar('otra-ip',rad,20,'192.0.2.2'));
 }finally{c.cerrar();}
});
test('el límite diario de lotes se renueva a medianoche de Colombia',()=>{
 let ahora=Date.parse('2026-12-13T04:59:00Z');
 const {crearCola}=require('../lib/cola-servidor.ts');const c=crearCola(':memory:',()=>ahora);
 try {
  for(let i=0;i<5;i++)c.encolar(`ayer-${i}`,['00000000000020999000100'],20,'192.0.2.1');
  ahora+=60000;
  assert.ok(c.encolar('hoy',['00000000000020999000100'],20,'192.0.2.1'));
 }finally{c.cerrar();}
});
test('el trabajador reserva cada consulta contra la IP persistida del solicitante',async()=>{
 const configuracion=require('../lib/consulta-configurada.ts');
 const anterior=configuracion.servicioConfigurado;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atalaya-ip-'));
 const dbAnterior=process.env.ATALAYA_COLA_DB;process.env.ATALAYA_COLA_DB=path.join(dir,'cola.sqlite');
 const ips=[];
 configuracion.servicioConfigurado=()=>({individual:async r=>{ips.push(r.headers.get('x-real-ip'));return Response.json({ok:true});}});
 try {
  const {colaConfigurada,ejecutarCola}=require('../lib/cola-configurada.ts');
  const c=colaConfigurada();const id=c.encolar('ip-ficticia',['00000000000020999000100','00000000000020999000200'],20,'192.0.2.8');c.cerrar();
  await ejecutarCola(id);assert.deepEqual(ips,['192.0.2.8','192.0.2.8']);
 }finally{configuracion.servicioConfigurado=anterior;if(dbAnterior===undefined)delete process.env.ATALAYA_COLA_DB;else process.env.ATALAYA_COLA_DB=dbAnterior;fs.rmSync(dir,{recursive:true,force:true});}
});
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
