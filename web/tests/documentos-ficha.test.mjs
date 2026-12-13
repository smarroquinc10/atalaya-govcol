import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const radicado='00000310300020269000100'; // FICTICIO
test('la ficha selecciona tres estados recientes y ambas fechas, sin depender de documentos informados',()=>{
 const {planDocumentos}=require('../lib/documentos-ficha.ts');
 const actos=['01','02','03','04'].map(d=>({tipo:'Fijacion estado',fecha:`2026-05-${d}`,conDocumentos:false,codigoDespacho:radicado.slice(0,12)}));
 actos[3].fechaEvento='2026-05-05';
 const plan=planDocumentos(actos,radicado,'CPNU');
 assert.equal(plan.length,3);
 assert.deepEqual(plan[0].fechas,['2026-05-04','2026-05-05']);
 assert.equal(plan[0].despacho,radicado.slice(0,12));
});
test('consultas simuladas en serie, deduplicadas y en caché por despacho y fecha',async()=>{
 const {crearConsultaDocumental}=require('../lib/documentos-ficha.ts');
 let activas=0,maximo=0;const pedidos=[];const memoria=new Map();
 const storage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)};
 const fetcher=async(url,op)=>{activas++;maximo=Math.max(maximo,activas);pedidos.push(JSON.parse(op.body));await new Promise(r=>setTimeout(r,5));activas--;return Response.json({estados:[{documentos:[{nombre:'Auto.pdf',url:'https://publicacionesprocesales.ramajudicial.gov.co/auto.pdf'}]}]});};
 const consultar=crearConsultaDocumental(fetcher,()=>storage);
 const pedido={radicado,despacho:radicado.slice(0,12),fecha:'2026-05-20'};
 const resultados=await Promise.all([consultar('/api/publicaciones',pedido),consultar('/api/publicaciones',pedido),consultar('/api/publicaciones',{...pedido,fecha:'2026-05-21'})]);
 assert.equal(maximo,1);assert.equal(pedidos.length,2);assert.equal(resultados[0].estados[0].documentos[0].nombre,'Auto.pdf');
 await crearConsultaDocumental(fetcher,()=>storage)('/api/publicaciones',pedido);
 assert.equal(pedidos.length,2);
});
test('un cupo agotado detiene solicitudes en cola con aviso claro',async()=>{
 const {crearConsultaDocumental}=require('../lib/documentos-ficha.ts');let llamadas=0;
 const consultar=crearConsultaDocumental(async()=>{llamadas++;return Response.json({mensaje:'Se alcanzó el cupo de consultas'},{status:429});});
 const p={radicado,despacho:radicado.slice(0,12),fecha:'2026-05-20'};
 const resultados=await Promise.allSettled([consultar('/api/publicaciones',p),consultar('/api/publicaciones',{...p,fecha:'2026-05-21'})]);
 assert.equal(llamadas,1);assert.ok(resultados.every(r=>r.status==='rejected'&&/cupo/.test(r.reason.message)));
});
test('SAMAI carga una sola vez el expediente público para las actuaciones recientes',async()=>{
 const {planDocumentos,crearConsultaDocumental,claveDocumental}=require('../lib/documentos-ficha.ts');
 const url='https://samai.consejodeestado.gov.co/PaginasTransversales/DocumentosExpediente.aspx';
 const plan=planDocumentos([{tipo:'Auto',fecha:'2026-05-20',documentosUrl:url}],radicado,'SAMAI');
 assert.equal(plan[0].url,url);assert.deepEqual(plan[0].fechas,[]);
 assert.equal(claveDocumental(plan[0]),claveDocumental({...plan[0],despacho:'110010300000'}));
 let llamadas=0;const consultar=crearConsultaDocumental(async()=>{llamadas++;return Response.json({documentos:[{nombre:'Auto público',url}]});});
 const respuesta=await consultar('/api/documentos-samai',{url,radicado});
 assert.equal(respuesta.documentos[0].nombre,'Auto público');
 await consultar('/api/documentos-samai',{url,radicado});assert.equal(llamadas,1);
});
test('portal caído, respuesta inválida y enlaces ajenos no inventan documentos',async()=>{
 const {crearConsultaDocumental}=require('../lib/documentos-ficha.ts');
 for(const respuesta of [()=>new Response('',{status:502}),()=>Response.json({estados:'inválido'}),()=>Response.json({documentos:[{nombre:'Ajeno',url:'https://example.com/auto.pdf'}]})]) {
  const consultar=crearConsultaDocumental(async()=>respuesta());
  await assert.rejects(consultar('/api/publicaciones',{radicado,despacho:radicado.slice(0,12),fecha:'2026-05-20'}));
 }
});
test('SAMAI respeta el cupo antes de visitar el portal',async()=>{
 const config=require('../lib/consulta-configurada.ts');const previo=config.reservarCupoConfigurado;const fetchPrevio=globalThis.fetch;
 config.reservarCupoConfigurado=async()=>false;
 globalThis.fetch=async()=>{throw Error('No debe visitar el portal');};
 try {
  const {POST}=require('../app/api/documentos-samai/route.ts');
  const respuesta=await POST(new Request('https://example.com/api/documentos-samai',{method:'POST',headers:{origin:'https://example.com'},body:JSON.stringify({radicado,url:'https://samai.consejodeestado.gov.co/PaginasTransversales/DocumentosExpediente.aspx'})}));
  assert.equal(respuesta.status,429);
 }finally{config.reservarCupoConfigurado=previo;globalThis.fetch=fetchPrevio;}
});
test('SAMAI conserva un PDF directo cuando la fuente sí entrega su dirección',()=>{
 const {documentosSamai}=require('../lib/samai-documentos.ts');
 const pagina='https://samai.consejodeestado.gov.co/PaginasTransversales/DocumentosExpediente.aspx';
 const html='<p>Nivel de Acceso PUBLICO</p><a id="DocumentoLinkButton" href="/documentos/auto.pdf">Auto público</a>';
 assert.equal(documentosSamai(html,pagina)[0].url,'https://samai.consejodeestado.gov.co/documentos/auto.pdf');
});
test('al montar la ficha aparecen nombre, PDF oficial, coincidencia y sello sin pulsar un botón',async()=>{
 const Module=require('node:module');const resolver=Module._resolveFilename;
 const raiz=fileURLToPath(new URL('..',import.meta.url));
 Module._resolveFilename=function(id,...args){return resolver.call(this,id.startsWith('@/')?path.resolve(raiz,id.slice(2)):id,...args);};
 const previoTsx=require.extensions['.tsx'];
 require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
 const React=require('react');const {renderToStaticMarkup:render}=require('react-dom/server');
 const efecto=React.useEffect,suscripcion=React.useSyncExternalStore,fetchPrevio=globalThis.fetch;
 const efectos=[];const pedidos=[];
 React.useEffect=fn=>efectos.push(fn);
 React.useSyncExternalStore=(_,snapshot)=>snapshot();
 globalThis.window={location:{hash:''}};
 const url='https://publicacionesprocesales.ramajudicial.gov.co/auto.pdf';
 const sello={fuente:'Publicaciones Procesales',url,huella:'a'.repeat(64),capturado:'2026-05-21T12:00:00Z',anterior:null,version:'1',contenido:'Metadatos públicos'};
 globalThis.fetch=async(ruta,op)=>{pedidos.push({ruta,...JSON.parse(op.body)});return Response.json({estados:[{url:'https://publicacionesprocesales.ramajudicial.gov.co/estado',titulo:'Estado público',fechaEstado:'2026-05-20',documentos:[{nombre:`Auto ${radicado}.pdf`,url,sello}]}]});};
 try {
  const {LineaTiempo}=require('../components/LineaTiempo.tsx');
  const {DocumentosConsulta}=require('../components/DocumentosConsulta.tsx');
  const {pedidoDocumental,verDocumentos,claveDocumental}=require('../lib/documentos-ficha.ts');
  const actuaciones=Array.from({length:14},(_,i)=>({tipo:'Fijacion estado',fecha:`2026-05-${String(i+7).padStart(2,'0')}`,conDocumentos:false,codigoDespacho:radicado.slice(0,12),orden:i}));
  actuaciones[13].fechaEvento='2026-05-21';
  render(React.createElement(LineaTiempo,{proceso:{radicado,datos:{},novedades:[],resultado:{ok:true,fuente:'CPNU',actuaciones}},hoy:'2026-05-21'}));
  efectos.forEach(fn=>fn());
  const ultima=pedidoDocumental(actuaciones[11],radicado,'CPNU');
  for(let i=0;i<100&&!verDocumentos(claveDocumental(ultima)).consultado;i++)await new Promise(r=>setImmediate(r));
  assert.deepEqual(pedidos.map(p=>p.fecha),['2026-05-20','2026-05-21','2026-05-19','2026-05-18']);
  const html=render(React.createElement(DocumentosConsulta,{a:actuaciones[13],radicado,fuente:'CPNU'}));
  assert.match(html,/Abrir documento oficial ↗/);assert.ok(html.includes(url));
  assert.match(html,/Coincidencia con el radicado: confirmada/);assert.match(html,/Sello de procedencia/);
  const antigua=render(React.createElement(DocumentosConsulta,{a:actuaciones[0],radicado,fuente:'CPNU'}));
  assert.match(antigua,/Traer documentos de este estado/);
 }finally{React.useEffect=efecto;React.useSyncExternalStore=suscripcion;globalThis.fetch=fetchPrevio;delete globalThis.window;Module._resolveFilename=resolver;if(previoTsx)require.extensions['.tsx']=previoTsx;else delete require.extensions['.tsx'];}
});
