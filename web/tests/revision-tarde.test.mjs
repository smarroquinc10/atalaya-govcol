import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const React=require('react');
const {renderToStaticMarkup:render}=require('react-dom/server');
const radicado='00000310300020269000100'; // FICTICIO
const despacho='000003103001'; // FICTICIO
function entorno(fetcher=fetch,reloj=Date) {
 const cache=new Map();
 function cargar(nombre) {
  const archivo=path.resolve(nombre);
  if(cache.has(archivo))return cache.get(archivo);
  const exports={};cache.set(archivo,exports);
  const importar=id=>{
   if(!id.startsWith('.')&&!id.startsWith('@/'))return require(id);
   const base=id.startsWith('@/')?path.resolve(id.slice(2)):path.resolve(path.dirname(archivo),id);
   const ruta=['','.ts','.tsx','.json'].map(ext=>base+ext).find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());
   return ruta.endsWith('.json')?JSON.parse(fs.readFileSync(ruta,'utf8')):cargar(ruta);
  };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(archivo,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,{exports,require:importar,fetch:fetcher,AbortSignal,Date:reloj,Intl,URL,process,console});
  return exports;
 }
 return cargar;
}
const acto={tipo:'Fijación estado',fecha:'2026-12-01',codigoDespacho:despacho};
test('documentos exigen despacho confirmado y no usan fechas de términos',()=>{
 const d=entorno()('lib/documentos-ficha.ts');
 for(const codigoDespacho of [null,undefined,'','incorrecto'])assert.equal(d.pedidoDocumental({...acto,codigoDespacho},radicado,'CPNU'),null);
 assert.equal(JSON.stringify(d.pedidoDocumental({...acto,inicioTermino:'2026-12-02',finTermino:'2026-12-03'},radicado,'CPNU').fechas),'["2026-12-01"]');
});
test('tres cupos corresponden a pedidos distintos',()=>{
 const d=entorno()('lib/documentos-ficha.ts');
 const plan=d.planDocumentos([acto,acto,{...acto,fecha:'2026-11-30'},{...acto,fecha:'2026-11-29'}],radicado,'CPNU');
 assert.equal(new Set(plan.map(d.claveDocumental)).size,3);
});
test('error de red y respuesta parcial permiten reintentar hasta completar',async()=>{
 let llamadas=0;
 const cargar=entorno(async()=>{llamadas++;if(llamadas===1)throw Error('red');return Response.json({estados:[],parcial:llamadas===2});});
 const d=cargar('lib/documentos-ficha.ts');const p=d.pedidoDocumental(acto,radicado,'CPNU');
 await d.cargarDocumentos(p);assert.equal(d.verDocumentos(d.claveDocumental(p)).consultado,false);
 await d.cargarDocumentos(p);assert.equal(d.verDocumentos(d.claveDocumental(p)).consultado,false);
 await d.cargarDocumentos(p);assert.equal(d.verDocumentos(d.claveDocumental(p)).consultado,true);assert.equal(llamadas,3);
});
test('fuente de la actuación gobierna carga y presentación SAMAI',()=>{
 const cargar=entorno();const a={...acto,fuente:'SAMAI',documentosUrl:'https://samai.consejodeestado.gov.co/PaginasTransversales/DocumentosExpediente.aspx'};
 assert.equal(cargar('lib/documentos-ficha.ts').pedidoDocumental(a,radicado,'CPNU').url,a.documentosUrl);
 const html=render(React.createElement(cargar('components/DocumentosConsulta.tsx').DocumentosConsulta,{a,radicado,fuente:'CPNU'}));
 assert.match(html,/Traer documentos del expediente/);assert.doesNotMatch(html,/Traer documentos de este estado/);
});
test('sin despacho la ficha explica la falta de confirmación',()=>{
 const html=render(React.createElement(entorno()('components/PublicacionesConsulta.tsx').PublicacionesConsulta,{radicado,fecha:acto.fecha}));
 assert.match(html,/despacho vigente no está confirmado/);assert.doesNotMatch(html,/Traer documentos de este estado/);
});
test('Resumen no asigna prioridad urgente sin término próximo y explica reservados',()=>{
 const cargar=entorno();const p={radicado,datos:{},novedades:[],resultado:{actuaciones:[]}};
 const html=render(React.createElement(cargar('components/PanelResumen.tsx').PanelResumen,{procesos:[p,{...p,radicado:radicado.replace('90001','90002'),resultado:{reservado:true}}],hoy:'2026-12-13'})); // FICTICIO
 assert.doesNotMatch(html,/Atiende este primero|data-primero="true"/);
 assert.match(html,/1 proceso.*reservad/);
});
test('fechas puras conservan el día y los vencidos tienen tono propio',()=>{
 const cargar=entorno();assert.equal(cargar('lib/resumen.ts').fechaResumen('2026-04-15'),'2026-04-15');
 assert.equal(cargar('lib/vistas-proceso.ts').tonoFecha('2026-12-01','2026-12-13'),'vencido');
});
test('tras 429 el reintento respeta el minuto de espera y luego consulta de nuevo',async()=>{
 let ahora=0,llamadas=0;
 class Reloj extends Date {static now(){return ahora;}}
 const d=entorno(async()=>{llamadas++;return llamadas===1?new Response('',{status:429}):Response.json({estados:[]});},Reloj)('lib/documentos-ficha.ts');
 const p=d.pedidoDocumental(acto,radicado,'CPNU');
 await d.cargarDocumentos(p);assert.equal(d.verDocumentos(d.claveDocumental(p)).consultado,false);
 assert.match(d.verDocumentos(d.claveDocumental(p)).mensaje,/cupo/);
 await d.cargarDocumentos(p);assert.equal(llamadas,1);
 ahora=60001;await d.cargarDocumentos(p);assert.equal(llamadas,2);
 assert.equal(d.verDocumentos(d.claveDocumental(p)).consultado,true);
});
test('las categorías de las barras usan tipos normalizados, no nombres largos',()=>{
 const {calcularResumen}=entorno()('lib/resumen.ts');
 for(const [clase,tipo] of [['Ordinario laboral','laboral'],['Ejecutivo singular','ejecutivo'],['Acción de tutela','tutela'],['Nulidad y restablecimiento','Sin dato']]) {
  const r=calcularResumen([{radicado,datos:{},novedades:[],resultado:{clase,actuaciones:[]}}],'2026-12-13');
  assert.equal(r.tipos[0][0],tipo);
 }
});
