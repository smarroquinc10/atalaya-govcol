import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const webRoot=fileURLToPath(new URL('..',import.meta.url));
import ts from 'typescript';
const require=createRequire(import.meta.url);const Module=require('node:module');const resolver=Module._resolveFilename;
Module._resolveFilename=function(id,...args){return resolver.call(this,id.startsWith('@/')?path.resolve(webRoot,id.slice(2)):id,...args);};
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const React=require('react');const {renderToStaticMarkup:render}=require('react-dom/server');
test('la ficha de presentación contiene su propia línea de fases al abrirla directamente',()=>{
 const {FichaVideo}=require('../components/video/FichaVideo.tsx');
 const html=render(React.createElement(FichaVideo));
 assert.match(html,/data-linea-fases/);
 assert.match(html,/data-fase-por-confirmar/);
});
test('la ficha en consulta informa la carga sin atribuir datos a la fuente',()=>{
 const {FichaProceso}=require('../components/FichaProceso.tsx');
 const html=render(contexto(React.createElement(FichaProceso,{radicado:'17001310300520260010500'}),'/proceso/17001310300520260010500'));
 assert.doesNotMatch(html,/data-linea-fases/);
 assert.match(html,/role="status"/);
 assert.doesNotMatch(html,/Semáforo del proceso/);
});
test('la ficha informa la carga mientras se resuelve la dirección',()=>{
 const Pagina=require('../app/proceso/[id]/page.tsx').default;
 const html=render(Pagina({params:Promise.resolve({id:'17001310300520260010500'})}).props.fallback);
 assert.doesNotMatch(html,/data-linea-fases/);
 assert.match(html,/role="status"/);
 assert.doesNotMatch(html,/data-fase-por-confirmar/);
});
test('portada presenta la copia con procedencia y ofrece actualizar sin gastar cupo al navegar',()=>{
 const {CasoPortada}=require('../components/CasoPortada.tsx');
 const html=render(React.createElement(CasoPortada));
 assert.match(html,/Actualizar consulta/);
 assert.match(html,/Copia del catálogo/);
 assert.match(html,/JUZGADO/i);
});
test('agenda distingue la lista general de las audiencias',()=>{
 const {AgendaConsolidada}=require('../components/AgendaConsolidada.tsx');
 const html=render(contexto(React.createElement(AgendaConsolidada),'/agenda'));
 assert.equal((html.match(/>Lista<\/button>/g)??[]).length,1);
 assert.match(html,/>Lista de audiencias<\/button>/);
});
test('priorización identifica el despacho junto a cada radicado',()=>{
 const {EstadisticasVideo}=require('../components/video/ModulosVideo.tsx');
 const html=render(React.createElement(EstadisticasVideo));
 const {procesosVideo}=require('../lib/video.ts');
 for(const i of [2,4,1,0]) {const p=procesosVideo()[i];assert.ok(html.includes(p.resultado.despacho),p.radicado);}
});
test('juzgado ofrece nota de verificación sin apoderados publicados',()=>{
 const {RevisionSirna}=require('../components/RevisionSirna.tsx');
 const html=render(React.createElement(RevisionSirna));
 assert.match(html,/popovertarget/i);
 assert.match(html,/Atalaya no toma correos de SIRNA/);
});
test('Entidad distingue asignación y filtro de dependencia',()=>{
 navegador();require('../lib/recorrido.ts').cambiarPerfilRecorrido('entidad_admin');
 const original=React.useSyncExternalStore;React.useSyncExternalStore=(_,snapshot)=>snapshot();
 try {
  const {Entidad}=require('../components/Entidad.tsx');
  const html=render(contexto(React.createElement(Entidad,{vista:'procesos'}),'/entidad/procesos'));
  assert.match(html,/Dependencia de asignación<select/);
  const {load}=require('cheerio');const $=load(html);
  for(const nombre of ['Dependencia','Filtrar por abogado']){
   const label=$('label').filter((_,el)=>$(el).text().trim()===nombre);
   assert.equal(label.length,1,`Etiqueta exacta: ${nombre}`);
   const select=$('select').filter((_,el)=>$(el).attr('id')===label.attr('for'));
   assert.equal(select.length,1);
   assert.ok(select.find('option').length>1,`${nombre}: opciones disponibles`);
  }
 } finally {React.useSyncExternalStore=original;}
});
const {AppRouterContext}=require('next/dist/shared/lib/app-router-context.shared-runtime');
const {PathnameContext,SearchParamsContext}=require('next/dist/shared/lib/hooks-client-context.shared-runtime');
function contexto(elemento,ruta){return React.createElement(AppRouterContext.Provider,{value:{push(){},replace(){},prefetch(){}}},React.createElement(PathnameContext.Provider,{value:ruta},React.createElement(SearchParamsContext.Provider,{value:new URLSearchParams()},elemento)));}
function navegador(){const m=new Map();globalThis.localStorage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};globalThis.window={dispatchEvent(){},matchMedia:()=>({matches:false}),location:{search:"",origin:"http://localhost"}};return m;}
test('toda ruta de navegación renderiza contenido con cada perfil del recorrido',()=>{
 navegador();const recorrido=require('../lib/recorrido.ts');
 const original=React.useSyncExternalStore;const dinamico=require('../components/Dinamico.tsx');const anterior=dinamico.Dinamico;
 // SSR no tiene navegador: use la misma instantánea que lee el cliente y omita
 // únicamente la frontera connection() de Next, conservando las páginas reales.
 React.useSyncExternalStore=(_,snapshot)=>snapshot();dinamico.Dinamico=({children})=>children;
 try{
  const {Navegacion}=require('../components/Navegacion.tsx');const {BarraRecorrido}=require('../components/Recorrido.tsx');const {SesionCuenta}=require('../components/SesionCuenta.tsx');
  for(const perfil of recorrido.PERFILES_RECORRIDO){
   const inicio=recorrido.cambiarPerfilRecorrido(perfil.rol);
   const barra=render(contexto(React.createElement(BarraRecorrido),inicio));assert.ok(barra.includes('Viendo como: '+perfil.nombre));assert.equal((barra.match(/aria-pressed="true"/g)??[]).length,1);
   const nav=render(contexto(React.createElement(Navegacion),inicio));
   const rutas=new Set([...nav.matchAll(/href="(\/[^"]*)"/g)].map(m=>m[1].split('#')[0]));rutas.add('/ayuda');
   for(const ruta of rutas){
    const archivo=path.resolve(webRoot,'app',ruta.slice(1),'page.tsx');assert.ok(fs.existsSync(archivo),`${perfil.nombre}: ${ruta} existe`);
    const Pagina=require(archivo).default;const html=render(contexto(React.createElement(SesionCuenta,null,React.createElement(Pagina)),ruta));
    assert.ok(html.replace(/<[^>]*>/g,'').trim().length>80,`${perfil.nombre}: ${ruta} muestra contenido`);
    assert.doesNotMatch(html,/Inicie sesión para continuar|No tiene procesos en esta lista|Cree una dependencia para empezar/,`${perfil.nombre}: ${ruta}`);
    if(ruta===inicio){assert.match(html,/Qué está viendo:/);if(perfil.rol==='entidad_admin'){assert.match(html,/4 procesos/);assert.match(html,/Sin confirmar significa que la fuente consultada no incluye una fecha de vencimiento/);}else if(perfil.rol!=='ciudadano')assert.match(html,/17001/);else assert.match(html,/Consultar/);}
   }
  }
 }finally{React.useSyncExternalStore=original;dinamico.Dinamico=anterior;}
});

test('cambiar a Entidad actualiza el botón activo y muestra dependencias en el primer ingreso',()=>{
 const m=navegador();m.set('atalaya.recorrido.sembrado.v2','1');
 require('../lib/recorrido.ts').cambiarPerfilRecorrido('entidad_admin');
 const original=React.useSyncExternalStore;React.useSyncExternalStore=(_,snapshot)=>snapshot();
 try{
  const {BarraRecorrido}=require('../components/Recorrido.tsx');
  const {Entidad}=require('../components/Entidad.tsx');const {load}=require('cheerio');
  const $=load(render(contexto(React.createElement(BarraRecorrido),'/entidad')));
  assert.equal($('button[aria-pressed=true]').text(),'Viendo como: Entidad');
  assert.equal($('button[disabled]').length,0);
  const html=render(contexto(React.createElement(Entidad),'/entidad'));
  for(const texto of ['Dirección Jurídica','Seccional Caldas','juridica@example.com','caldas@example.com'])assert.ok(html.includes(texto),texto);
 }finally{React.useSyncExternalStore=original;}
});
