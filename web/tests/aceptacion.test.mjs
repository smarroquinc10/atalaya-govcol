import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('aceptación civil conserva columnas, despacho, clase y contestación',()=>{
 const {normalizarConsulta}=require('../lib/consulta-servidor.ts');
 const {estimarFase}=require('../lib/fases.ts');
 const data=JSON.parse(fs.readFileSync('../tests/fixtures/aceptacion/civil-circuito.json')).data;
 const r=normalizarConsulta(data,data.registration_number);
 assert.equal(r.despacho,'JUZGADO 005 CIVIL DEL CIRCUITO DE MANIZALES');
 assert.equal(r.actuaciones.length,7);
 assert.equal(r.clase,'Verbal (Oralidad)');
 assert.equal(r.ubicacion,'Secretaria');
 assert.equal(estimarFase('civil',r.actuaciones),'contestación y excepciones');
 assert.equal(r.actuaciones[0].codigoDespacho,'170013103005');
 for(const [i,a] of r.actuaciones.entries()) {
  assert.equal(a.tipo,data.actions[i].action_type);
  assert.equal(a.anotacion,data.actions[i].note);
  assert.equal(a.registrada,data.actions[i].registered_date);
 }
});

test('el lote conserva las partes públicas de CPNU',()=>{
 const {normalizarConsulta}=require('../lib/consulta-servidor.ts');
 const r=normalizarConsulta({found:true,primary_case:{},cases:[{parties_text:'Demandante: PARTE FICTICIA 1 | Demandado: PARTE FICTICIA 2'}],actions:[]},'11001310301220259045600');
 assert.deepEqual(r.partes,[{rol:'Demandante',nombre:'PARTE FICTICIA 1'},{rol:'Demandado',nombre:'PARTE FICTICIA 2'}]);
});

test('la cartera conserva el último éxito y el historial de despachos tras un fallo',()=>{
 const {unirCartera}=require('../lib/cartera.ts');
 const radicado='11001310301220259045600';
 const previa=[{radicado,datos:{},novedades:[],resultado:{ok:true,encontrado:true,despacho:'Despacho ficticio anterior',fuente:'CPNU',ultimaConsultaExitosa:'2026-12-01T12:00:00Z'}}];
 const nueva={radicado,datos:{},novedades:[],resultado:{ok:false,fuente:'CPNU',ultimoIntento:'2026-12-02T12:00:00Z'}};
 const r=unirCartera(previa,[nueva])[0];assert.equal(r.resultado.ultimaConsultaExitosa,'2026-12-01T12:00:00Z');
 const remitido=unirCartera(previa,[{...nueva,resultado:{ok:true,fuente:'CPNU',despacho:'Despacho ficticio actual',consultado:'2026-12-02T12:00:00Z'}}])[0];
 assert.deepEqual(remitido.historialDespachos.map(x=>x.nombre),['Despacho ficticio anterior','Despacho ficticio actual']);
});

test('los tres perfiles se resuelven juntos por su fuente y SAMAI completa 67 actuaciones',async()=>{
 const {crearServicioConsulta}=require('../lib/consulta-servidor.ts');
 const civil=['civil-circuito','civil-municipal'].map(n=>JSON.parse(fs.readFileSync(`../tests/fixtures/aceptacion/${n}.json`)).data);
 const administrativo=JSON.parse(fs.readFileSync('../tests/fixtures/aceptacion/contencioso.json')).data;
 const radicados=[...civil.map(d=>d.registration_number),'17001333300420999000100'];
 let segunda=0;
 const servicio=crearServicioConsulta({clave:'credencial-ficticia',limiteLote:20,limiteDia:20,limiteIp:20},{reservar:async()=>true,fetch:async(url,o)=>{
   const cuerpo=JSON.parse(o.body);
   if(url.endsWith('/batch'))return Response.json({data:{results:civil.map((data,index)=>({index,status:'completed',data}))}});
   assert.match(url,/samai\/actions\/v1$/);
   if(cuerpo.page===2){segunda++;return Response.json({data:{...administrativo,actions:Array.from({length:17},(_,i)=>({...administrativo.actions[0],sequence:51+i,note:'ACTUACIÓN FICTICIA ADICIONAL PARA PROBAR PAGINACIÓN'}))}});}
   return Response.json({data:{...administrativo,total:67,total_pages:2}});
 }});
 const respuesta=await servicio.lote(new Request('https://example.com/api/consulta/lote',{method:'POST',headers:{origin:'https://example.com'},body:JSON.stringify({radicados})}));
 const {resultados}=await respuesta.json();
 assert.deepEqual(resultados.map(r=>r.encontrado),[true,true,true]);assert.deepEqual(resultados.map(r=>r.actuaciones.length),[7,5,67]);
 assert.equal(segunda,1);assert.equal(resultados[2].etapa,'Admisión');assert.equal(resultados[2].despacho,'Juzgado 04 Administrativo de Manizales');
});
