import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const Module = require('node:module');
const resolver = Module._resolveFilename;
Module._resolveFilename = function(id, ...args) { return resolver.call(this, id.startsWith('@/') ? path.resolve(id.slice(2)) : id, ...args); };
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { jsx:ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const React = require('react');
const {renderToStaticMarkup:render} = require('react-dom/server');
const p = (radicado, finTermino) => ({radicado, datos:{}, novedades:[], resultado:{ok:true, actuaciones:finTermino?[{fecha:'2026-12-10',tipo:'Traslado',finTermino}]:[]}});
test('un traslado con duración registrada calcula hábiles y conserva la actuación posterior sin plazo',()=>{
 const {plazoProceso}=require('../lib/mis-procesos.ts');
 const proceso=p('00001310300020269000100'); // FICTICIO
 proceso.datos['tipo de proceso']='civil';
 proceso.resultado.actuaciones=[{fecha:'2026-12-07',tipo:'Traslado',anotacion:'Por el término de 3 días hábiles'}, {fecha:'2026-12-10',tipo:'Recibe memoriales online'}];
 const plazo=plazoProceso(proceso,'2026-12-10');
 assert.equal(plazo.tono,'rojo');assert.match(plazo.texto,/11 de diciembre/);
 assert.match(plazo.texto,/Cálculo según datos registrados; confirme el término en el expediente/);
});
test('un historial parcial exitoso no muestra aviso de consulta fallida',()=>{
 const {AvisoConsulta}=require('../components/TableroProfesional.tsx');
 const {requiereAvisoConsulta}=require('../lib/mis-procesos.ts');
 assert.equal(requiereAvisoConsulta({ok:true,parcial:true}),false);
 const html=render(React.createElement(AvisoConsulta,{cantidad:1,ultima:'2026-12-13T01:20:44Z',ocupado:false,actualizar:async()=>{}}));
 assert.doesNotMatch(html,/No se pudo completar/);assert.match(html,/12 de diciembre/);
});
test('el resumen de Entidad distingue los cuatro colores del video y los plazos sin confirmar',()=>{
 const {ResumenSemaforo}=require('../components/SemaforoPlazo.tsx');
 const procesos=['2026-12-11','2026-12-14','2026-12-17','2026-12-18',undefined].map((fecha,i)=>p(String(i),fecha));
 const html=render(React.createElement(ResumenSemaforo,{procesos,hoy:'2026-12-12'}));
 for(const [tono,texto] of [['vencido','■ Vencido'],['rojo','▲ Vence pronto'],['amarillo','◆ Atención'],['verde','● A tiempo'],['gris','○ Sin confirmar']]){
  assert.ok(html.includes(`data-tono="${tono}"`),tono);assert.ok(html.includes(texto),texto);
 }
 assert.equal((html.match(/1 proceso/g)??[]).length,5);
 assert.match(html,/no constituyen cómputo oficial/);
});
test('fecha en palabras conserva el día en Colombia y admite datos ausentes',()=>{
 const {fechaHora,fechaLarga}=require('../lib/formato.ts');
 assert.match(fechaHora('2026-12-13T01:20:44Z'),/12 de diciembre de 2026/);
 assert.match(fechaHora('2026-12-13T01:20:44Z'),/8:20/);
 assert.match(fechaLarga('2026-12-13'),/13 de diciembre/);
 assert.equal(fechaHora('incorrecta'),'Fecha no informada');
});
test('fase desconocida conserva la secuencia sin inventar un nodo actual',()=>{
 const {LineaFases}=require('../components/LineaFases.tsx');
 const html=render(React.createElement(LineaFases,{tipo:'civil',actuaciones:[],hoy:'2026-12-13',compacto:true}));
 assert.match(html,/Fase por confirmar/);
 assert.match(html,/data-nodo-fase/); assert.doesNotMatch(html,/aria-current="step"/);
 const conocida=render(React.createElement(LineaFases,{tipo:'civil',actuaciones:[{tipo:'Presentación de la demanda'}],hoy:'2026-12-13',compacto:true}));
 assert.match(conocida,/Fase 1 de \d+:/);assert.match(conocida,/Sigue:/);
});

test('tabla fija de lectura; desconocidas conservan literal',()=>{
 const {lecturaActuacion}=require('../lib/mis-procesos.ts');
 for(const tipo of ['Fijación estado','Recibe memoriales online','Auto fija fecha de audiencia','Auto admite demanda','Traslado','Sentencia','Al despacho']){
 const r=lecturaActuacion(tipo);assert.notEqual(r.claro,tipo);assert.ok(r.accion.length>15);assert.equal(r.aviso,'Ayuda de lectura. Puede no coincidir.');
 }
 const r=lecturaActuacion('Auto niega demanda');assert.equal(r.claro,'Auto niega demanda');assert.equal(r.aviso,'Sin lectura en claro. Use el texto del despacho.');
});
test('cuatro filtros con conteos, búsqueda y orden; una audiencia no inventa un plazo',()=>{
 const {plazoProceso,filtrarPorPlazo,contarPlazos}=require('../lib/mis-procesos.ts');
 const lista=[p('verde','2026-12-30'),p('sin'),p('amarillo','2026-12-13'),p('rojo','2026-12-11')];
 assert.deepEqual(contarPlazos(lista,'2026-12-12'),{vencidos:1,por_vencerse:1,al_dia:1,sin_dato:1});
 for(const [f,id] of [['vencidos','rojo'],['por_vencerse','amarillo'],['al_dia','verde'],['sin_dato','sin']]) assert.deepEqual(filtrarPorPlazo(lista,f,'','2026-12-12').map(p=>p.radicado),[id]);
 assert.deepEqual(filtrarPorPlazo(lista,'','','2026-12-12').slice(0,2).map(p=>p.radicado),['rojo','amarillo']);
 assert.equal(plazoProceso({...p('audiencia'),resultado:{ok:true,actuaciones:[{fechaEvento:'2026-12-11'}]}},'2026-12-12').id,'sin_dato');
 assert.equal(plazoProceso(p('hoy','2026-12-12'),'2026-12-12').id,'por_vencerse');
 lista[0].resultado.partes=[{nombre:'María Pérez'}];
 assert.equal(filtrarPorPlazo(lista,'','maria','2026-12-12')[0].radicado,'verde');
});
test('tarjetas muestran las cuatro líneas, literal, enlaces y controles sin casillas',()=>{
 const {TarjetaProfesional}=require('../components/TableroProfesional.tsx');
 const proceso=p('11001310301220259045600','2026-12-13');
 proceso.resultado.consultado='2026-12-13T01:20:44Z';
 proceso.resultado.actuaciones[0].anotacion='Texto literal del juzgado';
 const html=render(React.createElement(TarjetaProfesional,{p:proceso,hoy:'2026-12-12'}));
 for(const texto of ['Vence pronto','Qué hacer:','Fase por confirmar','Texto literal del juzgado','Copiar radicado','Ver en el portal oficial','Marcar como vista','12 de diciembre de 2026']) assert.ok(html.includes(texto),texto);
 assert.doesNotMatch(html,/2026-12-13T|type="checkbox"|8 fases/);
 assert.ok(html.indexOf('Vence pronto')<html.indexOf('Se publicó un traslado'));
 assert.ok(html.indexOf('Qué hacer:')<html.indexOf('Fase por confirmar'));
});
test('sellos y línea de tiempo no exponen fechas ISO',()=>{
 const {SelloCaptura}=require('../components/SelloCaptura.tsx');
 const {LineaTiempo}=require('../components/LineaTiempo.tsx');
 const sello=render(React.createElement(SelloCaptura,{sello:{capturado:'2026-12-13T01:20:44Z',huella:'12345678'}}));
 assert.match(sello,/12 de diciembre de 2026/);assert.doesNotMatch(sello,/2026-12-13T/);
 const html=render(React.createElement(LineaTiempo,{proceso:p('11001310301220259045600','2026-12-13')}));
 assert.match(html,/10 de diciembre de 2026/);assert.doesNotMatch(html,/>2026-12-/);
});
test('una actualización fallida conserva los datos consultados y registra el intento',()=>{
 const {conservarConsulta}=require('../lib/mis-procesos.ts');
 const previo=p('11001310301220259045600','2026-12-13').resultado;
 previo.consultado='2026-12-12T12:00:00Z';previo.despacho='Juzgado de prueba';
 const r=conservarConsulta(previo,{ok:false,mensaje:'No responde'},'2026-12-13T12:00:00Z');
 assert.equal(r.ok,false);assert.equal(r.despacho,previo.despacho);assert.deepEqual(r.actuaciones,previo.actuaciones);
 assert.equal(r.consultado,previo.consultado);assert.equal(r.ultimoIntento,'2026-12-13T12:00:00Z');
 assert.deepEqual(conservarConsulta(r,{ok:true,actuaciones:[]},'2026-12-13T13:00:00Z').actuaciones,[]);
 assert.deepEqual(conservarConsulta(previo,{ok:false,reservado:true},'2026-12-13T13:00:00Z'),{ok:false,reservado:true});
 assert.equal(conservarConsulta(undefined,{ok:false},'2026-12-13T13:00:00Z').ultimoIntento,'2026-12-13T13:00:00Z');
});
test('fuentes consultadas excluye las que no tienen consulta y elige la última',()=>{
 const {fuentesConsultadas}=require('../lib/mis-procesos.ts');
 const lista=[{resultado:{fuente:'Correo'}},{resultado:{fuente:'SAMAI',consultado:'2026-12-12T12:00:00Z'}},{resultado:{fuente:'SAMAI',consultado:'2026-12-13T12:00:00Z'}}];
 const fuentes=fuentesConsultadas(lista);assert.equal(fuentes.length,1);assert.equal(fuentes[0][0],'SAMAI');assert.equal(fuentes[0][1].consultado,'2026-12-13T12:00:00Z');
});
test('Abogado y Juzgado comparten plazos, lenguaje y fuentes; sin filtros de jerga',()=>{
 const cartera=require('../components/CarteraLocal.tsx');const sesion=require('../components/SesionCuenta.tsx');
 const useCartera=cartera.useCartera, useCuenta=sesion.useCuenta;
 const {TableroProfesional}=require('../components/TableroProfesional.tsx');
 const proceso=p('00000310300020269000100'); // FICTICIO
 proceso.resultado.codigoDespacho='000003103000'; // FICTICIO
 proceso.resultado.fuente='CPNU';proceso.resultado.consultado='2026-12-13T01:20:44Z';
 try {
   cartera.useCartera=()=>({procesos:[proceso],error:''});
   for(const rol of ['abogado','despacho_judicial']) {
     sesion.useCuenta=()=>({rol,codigoDespacho:'000003103000'});
     const html=render(React.createElement(TableroProfesional));
     for(const texto of ['Vencidos · 0','Vence pronto o Atención · 0','A tiempo · 0','Sin confirmar · 1','Buscar por radicado, parte o juzgado','12 de diciembre de 2026','Correo, SGDE y SIUGJ: no se consultan automáticamente']) assert.ok(html.includes(texto),texto);
     assert.doesNotMatch(html,/type="checkbox"|Sin consulta exitosa registrada|Sin hora de consulta|Activo requiere|2026-12-13T|8 fases/);
     assert.match(html,rol==='abogado'?/>Mis procesos</:/>Juzgado</);
   }
   cartera.useCartera=()=>({procesos:[],error:'No se pudo leer la cartera.'});
   const html=render(React.createElement(TableroProfesional));
   assert.match(html,/No se pudo leer la cartera/);assert.doesNotMatch(html,/No tiene procesos en esta lista/);
 } finally {cartera.useCartera=useCartera;sesion.useCuenta=useCuenta;}
});
test('búsqueda acepta radicado con separadores; el plazo más reciente reemplaza el anterior',()=>{
 const {filtrarPorPlazo,plazoProceso}=require('../lib/mis-procesos.ts');
 const proceso=p('11001310301220259045600','2026-12-11');
 proceso.resultado.actuaciones.push({fecha:'2026-12-12',finTermino:'2026-12-30'});
 assert.equal(plazoProceso(proceso,'2026-12-12').id,'al_dia');
 assert.equal(filtrarPorPlazo([proceso],'','11001-31-03-012-2025-90456-00','2026-12-12').length,1);
});

test('bandeja combina hoy, pendientes, especialidad y fuente sin confundir consulta con actuación',()=>{
 const {filtrarBandeja,resumenBandeja}=require('../lib/bandeja.ts');
 const a=p('11001310301220259045600');a.datos.alias='Audiencia de María';a.datos['tipo de proceso']='civil';
 a.resultado.fuente='CPNU';a.resultado.consultado='2026-12-13T01:00:00Z';
 a.novedades=[{id:'1',tipo:'Auto fija fecha de audiencia',fecha:'2026-12-12',fuente:'CPNU',revisada:false}];
 const b=p('11001310301220259045700');b.datos['tipo de proceso']='laboral';b.resultado.fuente='SAMAI'; // FICTICIO
 b.resultado.consultado=a.resultado.consultado;b.novedades=[{id:'2',tipo:'Sentencia',fecha:'2026-12-11',fuente:'SAMAI',revisada:true}];
 const filtros={hoy:true,noRevisados:true,especialidad:'civil',fuente:'CPNU'};
 assert.deepEqual(filtrarBandeja([a,b],filtros,'2026-12-12'),[a]);
 assert.equal(filtrarBandeja([a,b],{...filtros,fuente:'SAMAI'},'2026-12-12').length,0);
 assert.equal(resumenBandeja([a,b],'2026-12-12').hoy,1);
 assert.equal(resumenBandeja([a,b],'2026-12-12').pendientes,1);
 assert.deepEqual(resumenBandeja([a,b],'2026-12-12').tipos,[['civil',1],['laboral',1]]);
 const {filtrarPorPlazo}=require('../lib/mis-procesos.ts');
 assert.deepEqual(filtrarPorPlazo([a,b],'','AUTO FIJA','2026-12-12'),[a]);
 a.novedades[0].fecha='2026-12-13T01:00:00Z';
 assert.equal(resumenBandeja([a],'2026-12-12').hoy,1);
 a.novedades[0].fecha='Fecha no publicada';
 assert.equal(resumenBandeja([a],'2026-12-12').hoy,0);
});

test('ficha muestra metadatos y procedencia; nunca inventa especialidad civil',()=>{
 const {CabeceraFicha}=require('../components/CabeceraFicha.tsx');
 const html=render(React.createElement(CabeceraFicha,{proceso:p('11001310301220259045600')}));
 for(const texto of ['Copiar radicado','Clase de proceso','Especialidad','Sin dato en la fuente','Fuentes de este proceso']) assert.ok(html.includes(texto),texto);
 assert.doesNotMatch(html,/>civil</);
});

test('sello expone huella completa y alcance sin garantía probatoria',()=>{
 const {SelloCaptura}=require('../components/SelloCaptura.tsx');
 const huella='a'.repeat(64);
 const html=render(React.createElement(SelloCaptura,{sello:{capturado:'2026-12-12T12:00:00Z',huella,fuente:'CPNU',url:'https://consultaprocesos.ramajudicial.gov.co/'}}));
 for(const texto of ['Sello de procedencia','SHA-256',huella,'no acredita','CPNU']) assert.ok(html.includes(texto),texto);
});

test('la ficha del video permanece aislada en presentación',()=>{
 const {FichaVideo}=require('../components/video/FichaVideo.tsx');
 const html=render(React.createElement(FichaVideo));
 assert.match(html,/Expediente ficticio/);assert.match(html,/Sello de procedencia/);
 assert.doesNotMatch(html,/Manizales/);
 for(const enlace of html.matchAll(/href="(\/proceso\/[^"]+)"/g)) assert.equal(enlace[1],'/proceso/tutela-cartagena-003');
 assert.match(html,/Huella, fuente y hora reproducidas del video; no certifica/);
});

test('despacho ofrece revisión manual, sin fingir verificación del correo',()=>{
 const {RevisionSirna}=require('../components/RevisionSirna.tsx');
 const html=render(React.createElement(RevisionSirna));
 assert.match(html,/id="sirna"/);assert.match(html,/Verificar correo entrante/);
 assert.match(html,/no verifica al remitente/);assert.match(html,/https:\/\/sirna.ramajudicial.gov.co/);
 assert.doesNotMatch(html,/Verificado por SIRNA|example.com/);
});

test('actuación conserva texto literal, ayuda de lectura y documentos de todas las filas',()=>{
 const {LineaTiempo}=require('../components/LineaTiempo.tsx');
 const proceso=p('11001310301220259045600');
 proceso.resultado.actuaciones=[{orden:1,tipo:'Sentencia',fecha:'2026-12-12',anotacion:'Decisión literal publicada',conDocumentos:false}];
 const html=render(React.createElement(LineaTiempo,{proceso}));
 for(const texto of ['Texto del despacho','Decisión literal publicada','Documentos y anexos']) assert.ok(html.includes(texto),texto);
 assert.ok(!html.includes('Explicación en lenguaje claro'));
 proceso.resultado.actuaciones[0].anotacion='Sentencia publicada por el despacho';
 assert.match(render(React.createElement(LineaTiempo,{proceso})),/Explicación en lenguaje claro/);
});


test('selector público muestra cuatro perfiles ordenados y Ciudadano abre consulta sin cuenta',()=>{
 const sesion=require('../components/SesionCuenta.tsx');
 const anterior=sesion.useCuenta;
 const {SelectorPerfil}=require('../components/SelectorPerfil.tsx');
 try {
  for(const cuenta of [null,{rol:'abogado',ficticio:true,perfiles:['despacho_judicial','entidad_admin','abogado']}]) {
   sesion.useCuenta=()=>cuenta;
   const html=render(React.createElement(SelectorPerfil));
   const nombres=[...html.matchAll(/<strong[^>]*>(.*?)<\/strong>/g)].map(m=>m[1]);
   assert.deepEqual(nombres,['Ciudadano','Abogado','Entidad','Juzgado']);
   assert.match(html, /href="\/consulta"[^>]*><strong[^>]*>Ciudadano</);
   assert.match(html,/Rama Judicial/);
   assert.doesNotMatch(html,/Juez|>Despacho</);
  }
  assert.equal(require('../lib/acceso.ts').puedeRuta(null,'/seleccionar-perfil'),true);
  assert.equal(require('../lib/acceso.ts').nombreRol('despacho_judicial'),'Juzgado');
 } finally {sesion.useCuenta=anterior;}
});


test('portada ofrece los mismos cuatro perfiles y entrada pública Ciudadano',()=>{
 const Portada=require('../app/page.tsx').default;
 const html=render(React.createElement(Portada));
 assert.deepEqual([...html.matchAll(/<strong[^>]*>(Ciudadano|Abogado|Entidad|Juzgado)<\/strong>/g)].map(m=>m[1]),['Ciudadano','Abogado','Entidad','Juzgado']);
 assert.match(html,/href="\/consulta"[^>]*><strong[^>]*>Ciudadano</);
 assert.match(html,/Rama Judicial/);
});

test('semáforo aprobado conserva paleta, forma, texto, aviso y variante compacta',()=>{
 const {SemaforoPlazo}=require('../components/SemaforoPlazo.tsx');
 for(const [tono,forma,texto,fondo,borde,tinta] of [
  ['verde','●','A tiempo','#ECFDF3','#16A34A','#15803D'],
  ['amarillo','◆','Atención','#FEF9C3','#CA8A04','#854D0E'],
  ['rojo','▲','Vence pronto','#FEE2E2','#DC2626','#991B1B'],
  ['vencido','■','Vencido','#3B0808','#DC2626','#FECACA'],
 ]){
  const html=render(React.createElement(SemaforoPlazo,{tono,detalle:'Fecha publicada'}));
  for(const textoEsperado of [forma,texto,fondo,borde,tinta,'Fecha publicada','no constituyen cómputo oficial'])assert.ok(html.includes(textoEsperado),textoEsperado);
  assert.match(html,/border-left:4px solid/);
  const compacto=render(React.createElement(SemaforoPlazo,{tono,compacto:true}));assert.match(compacto,/border-left:3px solid/);
 }
});
test('cartera no ofrece enlaces a expedientes ficticios antiguos',()=>{
 const Pagina=require('../app/cartera/page.tsx').default;
 const html=render(React.createElement(Pagina));
 assert.doesNotMatch(html,/tutela-cartagena|Procesos ficticios de ejemplo|civil-manizales/);
});

test('los controles de perfil esperan la suscripción de sesión antes de aceptar clics',()=>{
 const {BarraRecorrido}=require('../components/Recorrido.tsx');
 const {AppRouterContext}=require('next/dist/shared/lib/app-router-context.shared-runtime');
 const html=render(React.createElement(AppRouterContext.Provider,{value:{push(){}}},React.createElement(BarraRecorrido)));
 assert.equal((html.match(/disabled=""/g)??[]).length,4);
});

test('el nodo actual muestra su plazo y no hereda el vencimiento de fases pasadas',()=>{
 const {FasesProceso}=require('../components/FasesProceso.tsx');
 const html=render(React.createElement(FasesProceso,{tipo:'civil',hoy:'2026-12-12',tono:'rojo',actuaciones:[
  {id:'uno',fecha:'2026-12-01',tipo:'Presentación de la demanda',finTermino:'2026-12-11'},
  {id:'dos',fecha:'2026-12-10',tipo:'Auto admite demanda',finTermino:'2026-12-14'},
 ]}));
 assert.doesNotMatch(html,/data-tono="vencido"/);assert.match(html,/data-tono="rojo"/);
 assert.match(html,/no constituyen cómputo oficial/);
});

test('las tarjetas aplican los cuatro estados del video debajo de la fase y conservan el aviso',()=>{
 const {TarjetaProfesional}=require('../components/TableroProfesional.tsx');
 for(const [fecha,tono,etiqueta] of [['2026-12-11','vencido','■ Vencido'],['2026-12-14','rojo','▲ Vence pronto'],['2026-12-17','amarillo','◆ Atención'],['2026-12-18','verde','● A tiempo']]){
  const html=render(React.createElement(TarjetaProfesional,{p:p('17001310300520260010500',fecha),hoy:'2026-12-12'}));
  assert.ok(html.includes(`data-tono="${tono}"`));assert.ok(html.includes(etiqueta));
  assert.ok(html.indexOf('Fase por confirmar')<html.indexOf('semaforo-plazo'));
  assert.match(html,/no constituyen cómputo oficial/);
 }
 const {tonoFecha}=require('../lib/vistas-proceso.ts');
 assert.equal(tonoFecha(undefined,'2026-12-12'),'gris');assert.equal(tonoFecha('inválida','2026-12-12'),'gris');
});
