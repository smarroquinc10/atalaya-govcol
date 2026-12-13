import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {crearConsultasRecientes}=require('../lib/consulta-reciente.ts');
const respuesta=()=>Response.json({ok:true,encontrado:true,consultado:'2026-12-13T01:00:00Z'});

test('reintentos simultáneos comparten consulta, cada lector recibe su cuerpo',async()=>{
 const consultar=crearConsultasRecientes();let llamadas=0;
 const cargar=async()=>{llamadas++;return respuesta();};
 const rs=await Promise.all([consultar('ip:radicado',cargar),consultar('ip:radicado',cargar)]);
 assert.equal(llamadas,1);assert.deepEqual(await rs[0].json(),await rs[1].json());
});
test('caduca a los cinco minutos y no mezcla clientes ni radicados',async()=>{
 let reloj=0,llamadas=0;const consultar=crearConsultasRecientes(()=>reloj);
 const cargar=async()=>{llamadas++;return respuesta();};
 await consultar('a:1',cargar);reloj=299999;await consultar('a:1',cargar);assert.equal(llamadas,1);
 reloj=300000;await consultar('a:1',cargar);await consultar('b:1',cargar);await consultar('a:2',cargar);
 assert.equal(llamadas,4);
});
test('errores, reservas, resultados parciales y no encontrados se vuelven a consultar',async()=>{
 for(const dato of [{ok:false},{ok:true,reservado:true},{ok:true,encontrado:true,parcial:true},{ok:true,encontrado:false}]){
  let llamadas=0;const consultar=crearConsultasRecientes();
  const cargar=async()=>{llamadas++;return Response.json(dato);};
  await consultar('a',cargar);await consultar('a',cargar);assert.equal(llamadas,2);
 }
});
test('una caída no impide reintentar y la memoria tiene límite',async()=>{
 const consultar=crearConsultasRecientes();
 await assert.rejects(consultar('a',async()=>{throw Error('Caída');}),/Caída/);
 assert.equal((await consultar('a',async()=>respuesta())).status,200);
 for(let i=0;i<100;i++)await consultar(String(i),async()=>respuesta());
 let llamadas=0;await consultar('a',async()=>{llamadas++;return respuesta();});assert.equal(llamadas,1);
});

test('recuperar no consulta la fuente, aísla clientes y descarta copias caducadas',async()=>{
 let reloj=0;const consultar=crearConsultasRecientes(()=>reloj);
 assert.equal(await consultar.recuperar('a:1'),undefined);
 await consultar('a:1',async()=>respuesta());
 const copia=await consultar.recuperar('a:1');
 assert.equal((await copia.json()).consultado,'2026-12-13T01:00:00Z');
 assert.equal(await consultar.recuperar('b:1'),undefined);
 reloj=300000;assert.equal(await consultar.recuperar('a:1'),undefined);
});

test('recuperar no expone una respuesta reservada que todavía está en vuelo',async()=>{
 const consultar=crearConsultasRecientes();let resolver;
 const vuelo=consultar('a',()=>new Promise(r=>{resolver=r;}));
 await Promise.resolve();const copia=consultar.recuperar('a');
 resolver(Response.json({ok:true,encontrado:true,reservado:true,despacho:'Reservado'}));
 await vuelo;assert.equal(await copia,undefined);
});
