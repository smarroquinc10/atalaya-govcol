import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);

test('cupo agotado no consulta fuentes ni inventa resultados y deja todas las filas en pausa',async()=>{
 const {consultarCargaDirecta}=require('../lib/carga-directa.ts');const peticiones=[];
 const r=await consultarCargaDirecta(['a','b'],{},()=>{},async(url,op)=>{peticiones.push([url,op?.method]);return Response.json({disponible:0,mensaje:'Cupo agotado'});});
 assert.equal(peticiones.length,1);assert.equal(peticiones[0][1],'POST');
 assert.match(r.mensaje,/Carga en pausa/);assert.equal(r.resultados.a.pendiente,true);assert.equal(r.resultados.b.pendiente,true);
 assert.equal(r.resultados.a.despacho,undefined);
});
test('solo consulta el cupo disponible y conserva el progreso previo con su fecha',async()=>{
 const {consultarCargaDirecta}=require('../lib/carga-directa.ts');const posts=[],guardados=[];
 const previo={ok:true,radicado:'a',consultado:'2026-12-13T12:00:00Z',despacho:'Juzgado de prueba'};
 const r=await consultarCargaDirecta(['a','b','c'],{a:previo},(rad,resultado)=>guardados.push([rad,resultado]),async(url,op)=>{
  if(JSON.parse(op.body).operacion==='preparar')return Response.json({disponible:1,mensaje:''});
  const {radicado}=JSON.parse(op.body);posts.push(radicado);return Response.json({ok:true,despacho:'Juzgado de prueba'});
 });
 assert.deepEqual(posts,['b']);assert.deepEqual(r.resultados.a,previo);assert.equal(r.resultados.b.ok,true);assert.equal(r.resultados.c.pendiente,true);
 assert.ok(guardados.some(([rad,r])=>rad==='b'&&r.ok));assert.match(r.mensaje,/2 de 3/);
});
test('429 concurrente detiene nuevas consultas, conserva las filas y permite reanudar',async()=>{
 const {consultarCargaDirecta}=require('../lib/carga-directa.ts');let posts=0;
 const r=await consultarCargaDirecta(['a','b','c','d','e'],{},()=>{},async(url,op)=>{
  if(JSON.parse(op.body).operacion==='preparar')return Response.json({disponible:5,mensaje:''});posts++;return Response.json({ok:false,mensaje:'Cupo agotado'},{status:429});
 });
 assert.ok(posts<=3);assert.ok(Object.values(r.resultados).every(r=>r.pendiente));
 const reanudado=await consultarCargaDirecta(['a','b','c','d','e'],r.resultados,()=>{},async(url,op)=>Response.json(JSON.parse(op.body).operacion==='preparar'?{disponible:5,mensaje:''}:{ok:true,despacho:'Juzgado de prueba'}));
 assert.match(reanudado.mensaje,/Listo: 5 de 5/);assert.ok(Object.values(reanudado.resultados).every(r=>r.ok));
});
test('no confunde fallas de fuente con éxito y rechaza capacidades mal formadas',async()=>{
 const {consultarCargaDirecta}=require('../lib/carga-directa.ts');
 await assert.rejects(()=>consultarCargaDirecta(['a'],{},()=>{},async()=>Response.json({disponible:-1})),/formato/);
 const r=await consultarCargaDirecta(['a'],{},()=>{},async(url,op)=>JSON.parse(op.body).operacion==='preparar'?Response.json({disponible:1}):Response.json({ok:false,mensaje:'Fuente sin respuesta'},{status:502}));
 assert.match(r.mensaje,/0 consultas respondidas y 1 sin respuesta/);assert.equal(r.resultados.a.ok,false);
});

test('restaurar una carga valida los datos y excluye resultados reservados o ajenos',()=>{
 const {restaurarCarga}=require('../lib/progreso-carga.ts');
 const radicado='00000000000020990000100';
 const copia={filas:[{fila:1,radicado,datos:{radicado},estado:'valida',mensaje:'Válido'}],resultados:{[radicado]:{ok:true,despacho:'Juzgado ficticio',consultado:'2026-12-13'},ajeno:{ok:true}}};
 assert.deepEqual(restaurarCarga(JSON.stringify(copia)).resultados,{[radicado]:copia.resultados[radicado]});
 copia.resultados[radicado]={ok:false,pendiente:true,mensaje:'Consultando la Rama Judicial'};
 assert.match(restaurarCarga(JSON.stringify(copia)).resultados[radicado].mensaje,/^En cola/);
 copia.resultados[radicado].reservado=true;
 assert.deepEqual(restaurarCarga(JSON.stringify(copia)).resultados,{});
 assert.throws(()=>restaurarCarga('{'),/JSON/);
 assert.throws(()=>restaurarCarga(JSON.stringify({filas:[null]})),/carga/);
 assert.deepEqual(restaurarCarga(null),{filas:[],resultados:{}});
});
