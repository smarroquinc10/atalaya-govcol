import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const RAD=['11001310301220259045600','05001310500420249011200'];
function solicitud(radicados, origen='https://example.com') { return new Request('https://example.com/api/consulta/lote',{method:'POST',headers:{origin:origen,'content-type':'application/json','x-forwarded-for':'192.0.2.1'},body:JSON.stringify({radicados})}); }
function servicio(data,config={}) {
  const { crearServicioConsulta }=require('../lib/consulta-servidor.ts');
  const llamadas=[];const reservas=[];
  const servicio=crearServicioConsulta({clave:'clave-ficticia',limiteLote:20,limiteDia:20,limiteIp:20,...config},{reservar:async(ip,n)=>{reservas.push(n);return reservas.reduce((a,b)=>a+b,0)<=20;},fetch:async(url,opciones)=>{llamadas.push({url,cuerpo:JSON.parse(opciones.body)});return Response.json({data});}});
  return {...servicio,llamadas,reservas};
}
test('un lote usa el endpoint batch, cuenta ítems y separa error de no encontrado',async()=>{
  const s=servicio({results:[{index:0,status:'completed',data:{found:false}},{index:1,status:'error',error:{message:'Texto no reenviable'}}]});
  const respuesta=await s.lote(solicitud(RAD));const d=await respuesta.json();
  assert.equal(respuesta.status,200);assert.equal(s.llamadas.length,1);assert.match(s.llamadas[0].url,/\/v1\/batch$/);
  assert.deepEqual(s.reservas,[2]);assert.equal(d.resultados[0].encontrado,false);assert.equal(d.resultados[1].ok,false);
  assert.equal(JSON.stringify(d).includes('Texto no reenviable'),false);
});
test('rechaza origen diferente, esquema diferente y tandas excesivas antes de consumir cuota',async()=>{
  const s=servicio({},{limiteLote:1});
  assert.equal((await s.lote(solicitud(RAD,'https://otro.example.com'))).status,403);
  assert.equal((await s.lote(solicitud(RAD))).status,422);
  assert.equal((await s.lote(solicitud(['invalido']))).status,422);
  assert.equal(s.llamadas.length,0);assert.equal(s.reservas.length,0);
});
test('conserva todas las actuaciones y marca documentos conservando las partes y notas públicas',async()=>{
  const actions=Array.from({length:65},(_,i)=>({sequence:i,action_type:'Auto',action_date:'2026-12-11',has_documents:i%2===0,note:'Persona Inventada Ejemplo'}));
  const s=servicio({results:[{index:0,status:'completed',data:{found:true,parties:[{name:'Persona Inventada Ejemplo'}],primary_case:{court:'Despacho ficticio'},actions}}]});
  const d=await(await s.lote(solicitud([RAD[0]]))).json();
  assert.equal(d.resultados[0].actuaciones.length,65);assert.equal(d.resultados[0].actuaciones[0].conDocumentos,true);
  assert.equal(d.resultados[0].actuaciones[1].conDocumentos,false);assert.equal(d.resultados[0].actuaciones[0].anotacion,'Persona Inventada Ejemplo'); assert.equal(d.resultados[0].partes[0].nombre,'Persona Inventada Ejemplo');
});
test('respuesta batch incompleta es error, nunca no encontrado',async()=>{
  const s=servicio({results:[]});const d=await(await s.lote(solicitud([RAD[0]]))).json();
  assert.equal(d.resultados[0].ok,false);assert.equal(d.resultados[0].encontrado,undefined);
});
test('SAMAI usa su conector individual y conserva documentos_url sin inventar adjuntos',async()=>{
  const s=servicio({found:true,details:{court:'Despacho ficticio',documents_url:'https://samai.consejodeestado.gov.co/'},actions:[{sequence:1,action_type:'Auto',action_date:'2026-12-11',attachments:2}]});
  const d=await(await s.lote(solicitud(['76001333300720259007800']))).json();
  assert.match(s.llamadas[0].url,/samai\/actions/);assert.equal(d.resultados[0].actuaciones[0].conDocumentos,true);
  assert.equal(d.resultados[0].actuaciones[0].documentosUrl,'https://samai.consejodeestado.gov.co/');assert.deepEqual(d.resultados[0].actuaciones[0].anexos,[]);
});
