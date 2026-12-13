import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const Module=require('node:module'),resolver=Module._resolveFilename;
Module._resolveFilename=function(id,...args){return resolver.call(this,id.startsWith('@/')?path.resolve(id.slice(2)):id,...args);};
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const radicado='00000310300020269000100'; // FICTICIO
const otro='00000310300020269000101'; // FICTICIO
const p=()=>({radicado,datos:{},novedades:[],resultado:{ok:true,fuente:'CPNU',actuaciones:[]}});
const resumen=()=>require('../lib/resumen.ts');
test('final: confirmar documentos exige 23 dígitos y admite cambio de despacho',()=>{
 const {coincidenciaDocumento:c}=require('../lib/publicaciones.ts');
 assert.equal(c('000003103000_2026-90001.pdf',radicado),'probable, verifique'); // FICTICIO
 assert.equal(c('000003103000_2026-90001.pdf',otro),'probable, verifique'); // FICTICIO
 assert.equal(c(`Auto ${radicado}.pdf`,radicado,'000003103001'),'confirmada'); // FICTICIO
 assert.equal(c(`Auto ${otro}.pdf`,radicado),null);
});
test('final: caché separa radicados, vence y permite actualización deduplicada',async()=>{
 const {crearConsultaDocumental}=require('../lib/documentos-ficha.ts');let llamadas=0,ahora=1000000;
 const memoria=new Map(),storage={getItem:k=>memoria.get(k),setItem:(k,v)=>memoria.set(k,v)};
 const consultar=crearConsultaDocumental(async(_,o)=>{llamadas++;return Response.json({estados:[{documentos:[],titulo:JSON.parse(o.body).radicado}]});},()=>storage,()=>ahora);
 const body={radicado,despacho:radicado.slice(0,12),fecha:'2026-12-13'};
 await consultar('/api/publicaciones',body);
 assert.equal((await consultar('/api/publicaciones',{...body,radicado:otro})).estados[0].titulo,otro);
 await consultar('/api/publicaciones',body);assert.equal(llamadas,2);
 ahora+=16*60000;await consultar('/api/publicaciones',body);assert.equal(llamadas,3);
 await Promise.all([consultar('/api/publicaciones',body,true),consultar('/api/publicaciones',body,true)]);assert.equal(llamadas,4);
 assert.ok((await consultar('/api/publicaciones',body)).consultado);
});
test('final: copias reservadas excluyen el radicado completo en cualquier orden',()=>{
 const publico=p(),reservado={...p(),resultado:{reservado:true}};
 for(const lista of [[publico,reservado],[reservado,publico]]){const r=resumen().calcularResumen(lista,'2026-12-13');assert.equal(r.total,0);assert.equal(r.reservados,1);assert.equal(r.filas.length,0);}
});
test('final: metadato reciente supera el detalle antiguo y descarta futuro',()=>{
 const proceso=p();proceso.resultado.actuaciones=[{fecha:'2026-06-01'}];proceso.resultado.ultimaActuacion='2026-07-10';
 assert.equal(resumen().calcularResumen([proceso],'2026-07-11').filas[0].sinMovimiento,1);
 proceso.resultado.ultimaActuacion='2026-07-12';assert.equal(resumen().calcularResumen([proceso],'2026-07-11').filas[0].sinMovimiento,40);
});
test('final: alcance exige despacho vigente, nunca origen solamente',()=>{
 const proceso=p(),cuenta={rol:'despacho_judicial',codigoDespacho:radicado.slice(0,12)};
 assert.equal(resumen().alcanceResumen([proceso],cuenta,[]).length,0);
 proceso.resultado.codigoDespacho='000003103001'; // FICTICIO
 assert.equal(resumen().alcanceResumen([proceso],cuenta,[]).length,0);
 assert.equal(resumen().alcanceResumen([proceso],{...cuenta,codigoDespacho:proceso.resultado.codigoDespacho},[]).length,1);
});
test('final: audiencias incluyen novedades y conservan horas distintas',()=>{
 const proceso=p(),a={fechaEvento:'2026-12-13T09:00:00-05:00',tipoEvento:'Audiencia'};
 proceso.resultado.actuaciones=[a];proceso.novedades=[{...a,id:'a'},{...a,id:'b',fechaEvento:'2026-12-13T15:00:00-05:00'}];
 assert.equal(resumen().calcularResumen([proceso],'2026-12-13').audiencias.length,2);
});
test('final: prioridades coinciden y novedades pendientes ganan el desempate',()=>{
 const uno=p(),dos={...p(),radicado:otro,novedades:[{revisada:false}]};
 const esperado=[otro,radicado];
 assert.deepEqual(resumen().calcularResumen([uno,dos],'2026-12-13').filas.map(f=>f.proceso.radicado),esperado);
 assert.deepEqual(require('../lib/mis-procesos.ts').filtrarPorPlazo([uno,dos],'','','2026-12-13').map(p=>p.radicado),esperado);
});
test('final: estados no se infieren de traslado ni nombre del órgano',()=>{
 const {pedidoDocumental}=require('../lib/documentos-ficha.ts');
 for(const tipo of ['Corre traslado','Edicto','Audiencia ante el Consejo de Estado'])assert.equal(pedidoDocumental({tipo,fecha:'2026-12-13',codigoDespacho:radicado.slice(0,12)},radicado,'CPNU'),null);
});
test('final: fuentes largas y combinadas conservan identificación explícita',()=>{
 const proceso=p();proceso.resultado.fuente='Consejo de Estado';assert.equal(new Map(resumen().calcularResumen([proceso],'2026-12-13').fuentes).get('SAMAI'),1);
 proceso.resultado.fuente='Consulta de Procesos Nacional Unificada';assert.equal(new Map(resumen().calcularResumen([proceso],'2026-12-13').fuentes).get('CPNU'),1);
 proceso.resultado.fuente='CPNU + SAMAI';assert.equal(new Map(resumen().calcularResumen([proceso],'2026-12-13').fuentes).get('CPNU + SAMAI'),1);
});
test('final: fechas civiles, calendario y SAMAI ya son correctos',()=>{
 assert.equal(resumen().fechaResumen('2025-05-10'),'2025-05-10');
 assert.equal(require('../lib/festivos.ts').sumarDias('2026-12-07',7),'2026-12-14');
 assert.ok(require('../lib/seguridad-consulta.ts').oficial('https://samai.consejodeestado.gov.co/documentos/auto.pdf'));
});
test('final: documentos muestran consulta, actualización, aviso, nota y separación',()=>{
 const React=require('react'),previa=React.useSyncExternalStore;
 const url='https://publicacionesprocesales.ramajudicial.gov.co/';
 React.useSyncExternalStore=()=>({consultado:true,ocupado:false,mensaje:'',datos:[{consultado:'2026-12-13T15:00:00Z',estados:[{titulo:'Estado de prueba',url,nota:'Nota íntegra de la fuente',avisoSello:'Aviso específico del estado',documentos:[{nombre:`Auto ${otro}.pdf`,url:url+'otro'},{nombre:`Auto ${radicado}.pdf`,url:url+'propio'}]}]}]});
 try {
  const {renderToStaticMarkup:render}=require('react-dom/server');
  const {PublicacionesConsulta}=require('../components/PublicacionesConsulta.tsx');
  const html=render(React.createElement(PublicacionesConsulta,{radicado,fecha:'2026-12-13',codigoDespacho:radicado.slice(0,12)}));
  for(const texto of ['Actualizar','Consulta:','Aviso específico del estado','Nota íntegra de la fuente','Otros documentos del mismo estado (pueden ser de otros procesos)','de este despacho'])assert.ok(html.includes(texto),texto);
  assert.ok(html.indexOf('Auto '+radicado)<html.indexOf('Auto '+otro));
 }finally{React.useSyncExternalStore=previa;}
});
test('final: gráfico de barras mantiene etiquetas en HTML y trato de usted',()=>{
 const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server'),{PanelResumen}=require('../components/PanelResumen.tsx');
 const proceso=p();proceso.resultado.actuaciones=[{fecha:'2026-12-01',finTermino:'2026-12-14'}];
 const html=render(React.createElement(PanelResumen,{procesos:[proceso],hoy:'2026-12-13'}));
 assert.ok(html.includes('resumen-barras'));assert.ok(html.includes('Atienda este primero'));
});
test('final: eventos conservan categoría incluso sin hora o ante Consejo de Estado',()=>{
 const proceso=p();proceso.resultado.actuaciones=[{fechaEvento:'2026-12-13',tipoEvento:'Audiencia ante el Consejo de Estado'},{fechaEvento:'2026-12-14',tipo:'Fijación en estado'}];
 assert.deepEqual(require('../lib/vistas-proceso.ts').eventosProcesos([proceso]).map(e=>e.categoria),['audiencias','estados']);
});
test('final: nombre largo de CPNU se normaliza en el resumen',()=>{
 const proceso=p();proceso.resultado.fuente='Consulta de Procesos de la Rama Judicial';
 assert.equal(new Map(resumen().calcularResumen([proceso],'2026-12-13').fuentes).get('CPNU'),1);
});
test('final: caché persistida vence, ignora versión anterior y no fija vacíos',async()=>{
 const {crearConsultaDocumental}=require('../lib/documentos-ficha.ts');let ahora=1000000,llamadas=0;
 const memoria=new Map(),storage={getItem:k=>memoria.get(k),setItem:(k,v)=>memoria.set(k,v)};
 const body={radicado,despacho:radicado.slice(0,12),fecha:'2026-12-13'};
 memoria.set('atalaya.documentos.v1.'+body.despacho+':'+body.fecha,JSON.stringify({estados:[{titulo:'Viejo',documentos:[]}]}));
 let vacio=false;
 const fetcher=async()=>{llamadas++;return Response.json({estados:vacio?[]:[{titulo:'Actual',documentos:[]}]});};
 const nueva=()=>crearConsultaDocumental(fetcher,()=>storage,()=>ahora);
 assert.equal((await nueva()('/api/publicaciones',body)).estados[0].titulo,'Actual');
 await nueva()('/api/publicaciones',body);assert.equal(llamadas,1);
 ahora+=15*60000;await nueva()('/api/publicaciones',body);assert.equal(llamadas,2);
 vacio=true;const consultar=nueva();await consultar('/api/publicaciones',body,true);await consultar('/api/publicaciones',body);await nueva()('/api/publicaciones',body);assert.equal(llamadas,5);
});
test('final: el despacho vigente entra validado desde la consulta oficial',()=>{
 const {normalizarConsulta}=require('../lib/consulta-servidor.ts');
 const data={found:true,primary_case:{registration_number:radicado,office_code:'000003103001'},actions:[]}; // FICTICIO
 const r=normalizarConsulta(data,radicado);assert.equal(r.codigoDespacho,'000003103001'); // FICTICIO
 data.primary_case.office_code='inválido';assert.equal(normalizarConsulta(data,radicado).codigoDespacho,null);
});
test('final: Publicaciones reserva cupo antes de visitar el portal',async()=>{
 const config=require('../lib/consulta-configurada.ts'),previo=config.reservarCupoConfigurado,fetchPrevio=globalThis.fetch;
 config.reservarCupoConfigurado=async()=>false;let llamadas=0;
 globalThis.fetch=async()=>{llamadas++;throw Error('No debe consultar');};
 try{
  const {POST}=require('../app/api/publicaciones/route.ts');
  const r=await POST(new Request('https://example.com/api/publicaciones',{method:'POST',headers:{origin:'https://example.com'},body:JSON.stringify({radicado,despacho:radicado.slice(0,12),fecha:'2026-12-13'})}));
  assert.equal(r.status,429);assert.equal(llamadas,0);
 }finally{config.reservarCupoConfigurado=previo;globalThis.fetch=fetchPrevio;}
});
test('final: los días hábiles vencidos son cero con etiqueta explícita',()=>{
 const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server'),{PanelResumen}=require('../components/PanelResumen.tsx');
 const proceso=p();proceso.resultado.actuaciones=[{fecha:'2026-12-01',finTermino:'2026-12-04'}];
 const r=resumen().calcularResumen([proceso],'2026-12-13');assert.equal(r.filas[0].habiles,0);assert.equal(r.filas[0].tono,'vencido');
 assert.match(render(React.createElement(PanelResumen,{procesos:[proceso],hoy:'2026-12-13'})),/Vencido/);
});
test('final: la vista no reinicia la vigencia de una respuesta tomada de caché',async()=>{
 const mod=require('../lib/documentos-ficha.ts'),previa=mod.consultaDocumental;let llamadas=0;
 const pedido={radicado:'00000310300020269009900',despacho:'000003103000',fechas:['2026-12-13']}; // FICTICIO
 mod.consultaDocumental=async()=>({estados:[],consultado:new Date(Date.now()-(++llamadas===1?16*60000:0)).toISOString()});
 try{await mod.cargarDocumentos(pedido);await mod.cargarDocumentos(pedido);assert.equal(llamadas,2);}
 finally{mod.consultaDocumental=previa;}
});
test('final: el recorrido conserva el despacho explícito de la copia del catálogo',()=>{
 const {catalogo}=require('../lib/catalogo.ts'),previos=catalogo.casos;
 catalogo.casos=[{radicado,codigoDespacho:'000003103001',resultado:{ok:true,despacho:'Despacho ficticio',actuaciones:[]}}]; // FICTICIO
 try{const proceso=require('../lib/demo-cuentas.ts').procesosDemo('abogado-ejemplo')[0];assert.equal(resumen().despachoVigente(proceso),'000003103001');} // FICTICIO
 finally{catalogo.casos=previos;}
});
test('final: una audiencia de mañana no se rotula como pasada',()=>{
 const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server'),{TarjetaAgenda}=require('../components/AgendaConsolidada.tsx');
 const proceso=p();proceso.resultado.actuaciones=[{fechaEvento:'2026-12-14',tipoEvento:'Audiencia'}];
 const e=require('../lib/vistas-proceso.ts').eventosProcesos([proceso])[0];
 const html=render(React.createElement(TarjetaAgenda,{e,semana:true,hoy:'2026-12-13',despacho:'Despacho ficticio'}));
 assert.match(html,/Próxima/);assert.match(html,/Hora no informada/);assert.doesNotMatch(html,/Pasada o hoy|Vencido/);
});
