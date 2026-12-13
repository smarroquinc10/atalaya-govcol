import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
function cargar(nombre, mocks={}, cache=new Map()) {
 const archivo=path.resolve(nombre);
 if(cache.has(archivo))return cache.get(archivo);
 const exports={};cache.set(archivo,exports);
 const resolver=id=>{
  if(id in mocks)return mocks[id];
  if(!id.startsWith('.')&&!id.startsWith('@/'))return require(id);
  const base=id.startsWith('@/')?path.resolve(id.slice(2)):path.resolve(path.dirname(archivo),id);
  if(base.endsWith('.json'))return JSON.parse(fs.readFileSync(base,'utf8'));
  return cargar(['', '.ts','.tsx'].map(e=>base+e).find(f=>fs.existsSync(f)&&fs.statSync(f).isFile()),mocks,cache);
 };
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(archivo,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,{exports,require:resolver,URL,Intl,Date});
 return exports;
}
const html=(C,props={})=>renderToStaticMarkup(React.createElement(C,props));
const radicado='00000310300020259000100'; // FICTICIO
test('el filtro del Resumen tiene etiqueta propia sin incluir sus opciones',()=>{
 const cuenta={rol:'entidad_admin'};
 const entidad={dependencias:[{id:'ejemplo',nombre:'Dependencia ficticia'}],asignaciones:[]};
 const {Resumen}=cargar('components/Resumen.tsx',{
  './SesionCuenta':{useCuenta:()=>cuenta}, './CarteraLocal':{useCartera:()=>({procesos:[]})},
  './Entidad':{useEntidades:()=>({estados:[entidad]})},
  '@/lib/entidades':{esAdministrador:()=>true},
  '@/lib/resumen':{alcanceResumen:()=>[],calcularResumen:()=>({total:0,filas:[],sin30:0,sin90:0})},
  './PanelResumen':{PanelResumen:()=>null},
 });
 const vista=html(Resumen);
 const id=vista.match(/<label for="([^"]+)">Dependencia<\/label>/)?.[1];
 assert.ok(id);
 assert.ok(vista.includes(`<select id="${id}"`));
 assert.match(vista,/Resumen por dependencia/);
});
test('abrir documentos de una actuación antigua inicia su consulta sin otro clic',async()=>{
 const pedidos=[];
 const real=cargar('lib/documentos-ficha.ts');
 const {DocumentosDesplegables}=cargar('components/DocumentosDesplegables.tsx',{
  '@/lib/documentos-ficha':{...real,cargarDocumentos:async p=>pedidos.push(p)},
  './DocumentosConsulta':{DocumentosConsulta:()=>null},
 });
 const a={tipo:'Fijación de estado',fecha:'2026-01-02',codigoDespacho:radicado.slice(0,12)};
 const detalle=DocumentosDesplegables({a,radicado,fuente:'CPNU'});
 assert.equal(detalle.type,'details');
 await detalle.props.onToggle({currentTarget:{open:false}});
 assert.equal(pedidos.length,0);
 await detalle.props.onToggle({currentTarget:{open:true}});
 assert.deepEqual(JSON.parse(JSON.stringify(pedidos)),[{radicado,despacho:radicado.slice(0,12),fechas:['2026-01-02']}]);
});
test('dos días hábiles conservan Atención; el video conserva rojo',()=>{
 assert.equal(cargar('lib/terminos.ts').estado('2026-12-15','2026-12-11'),'amarillo');
 assert.equal(cargar('lib/video.ts').estadoSemaforo(2).color,'rojo');
});
test('la etapa informada prevalece y los empates respetan el orden publicado',()=>{
 const f=cargar('lib/fases.ts');
 const actos=[{fecha:'2026-12-01',orden:2,tipo:'Contestación de la demanda'},{fecha:'2026-12-01',orden:1,tipo:'Auto admite demanda'}];
 assert.equal(f.estimarFase('civil',actos,'segunda instancia'),'segunda instancia');
 assert.equal(f.estimarFase('civil',actos),f.lineaTemporal('civil',actos,'2026-12-13').at(-1).fase);
 assert.equal(f.estimarFase('civil',actos),'contestación y excepciones');
 assert.equal(f.reconocer('civil','No se decreta archivo definitivo'),null);
 assert.equal(f.inferirTipoProceso('Ejecutivo laboral','Juzgado civil'),'laboral');
});
test('una tutela no toma el tipo penal del despacho y la etapa identifica su origen',()=>{
 const {LineaFases}=cargar('components/LineaFases.tsx');
 const vista=html(LineaFases,{tipo:'',despacho:'Juzgado Penal',hoy:'2026-12-13',actuaciones:[{fecha:'2026-12-01',tipo:'Admisión de tutela'}],etapa:'segunda instancia'});
 assert.match(vista,/Etapa informada por la fuente/);
 assert.doesNotMatch(vista,/data-nodo-fase="acusación"/);
});
test('fechas con hora usan el día de Colombia y no convierten audiencias en vencimientos',()=>{
 const v=cargar('lib/vistas-proceso.ts');
 assert.equal(v.tonoFecha('2026-12-14T02:00:00Z','2026-12-11'),'rojo');
 assert.equal(v.urgenciaFecha(null,'2026-12-11').color,'gris');
 const {LineaTiempo}=cargar('components/LineaTiempo.tsx');
 const vista=html(LineaTiempo,{hoy:'2026-12-13',proceso:{radicado,datos:{},novedades:[],resultado:{actuaciones:[{fechaEvento:'2026-12-01',tipo:'Audiencia'}]}}});
 assert.match(vista,/Fecha publicada pasada o para hoy/);
 assert.doesNotMatch(vista,/Vencido/);
});
test('las fases compactas tienen un solo control y no inventan otro semáforo',()=>{
 const {LineaFases}=cargar('components/LineaFases.tsx');
 const vista=html(LineaFases,{tipo:'civil',hoy:'2026-12-13',compacto:true,actuaciones:[{fecha:'2026-12-01',tipo:'Auto admite demanda'}]});
 assert.equal((vista.match(/<button/g)??[]).length,1);
 assert.doesNotMatch(vista,/data-plazo-fase-actual/);
});
test('vencido enciende la luz roja y el gris tiene contraste suficiente',()=>{
 const s=cargar('components/SemaforoPlazo.tsx');
 assert.match(html(s.LucesPlazo,{tono:'vencido'}),/plazo-luz rojo" data-encendida="true"/);
 assert.match(html(s.SemaforoPlazo,{tono:'gris'}),/#475569/);
});
test('no se estima duración con fase desconocida',()=>{
 assert.match(html(cargar('components/FasesProceso.tsx').FasesProceso,{tipo:'civil',hoy:'2026-12-13',actuaciones:[]}),/Fase por confirmar; sin estimación/);
});
test('la secuencia ilustrativa calcula la siguiente fase y la posición',()=>{
 const {LineaGuion}=cargar('components/video/LineaGuion.tsx');
 assert.match(html(LineaGuion,{fase:1}),/Vas al inicio/);
 assert.match(html(LineaGuion,{fase:1}),/Sigue: Reparto/);
 assert.match(html(LineaGuion,{fase:9}),/No hay otra fase/);
});
test('los sellos ilustrativos no afirman verificaciones y la bandeja cuenta sus pendientes',()=>{
 assert.match(html(cargar('components/video/FichaVideo.tsx').SelloVideo),/Texto ilustrativo del video/);
 assert.doesNotMatch(html(cargar('components/video/SirnaVideo.tsx').SirnaVideo,{verificado:true}),/Verificado por SIRNA/);
 const vista=html(cargar('components/video/BandejaVideo.tsx').BandejaVideo);
 assert.match(vista,/11 para revisar/);
 assert.doesNotMatch(vista,/12 de 12 procesos consultados|cartera de este navegador/);
});

test('la agenda distingue audiencias y vencimientos también en su nombre accesible',()=>{
 const {AgendaConsolidada}=cargar('components/AgendaConsolidada.tsx',{
  './CarteraLocal':{useCartera:()=>({procesos:[{radicado,datos:{},novedades:[],resultado:{actuaciones:[{tipo:'Audiencia',fechaEvento:'2026-12-01'},{tipo:'Traslado',finTermino:'2026-12-02'}]}}],error:''})},
  './SesionCuenta':{useCuenta:()=>null},'./AudienciasConsulta':{AudienciasConsulta:()=>null},
  '@/lib/fechas':{hoyBogota:()=> '2026-12-03'},
 });
 const vista=html(AgendaConsolidada);
 assert.match(vista,/aria-label="Traslado · [^"]*Vencido/);
 assert.match(vista,/aria-label="Audiencia · [^"]*Fecha publicada pasada o para hoy/);
});
test('una consulta fallida no atribuye campos vacíos a la fuente',()=>{
 const {FichaProceso}=cargar('components/FichaProceso.tsx',{
  './CarteraLocal':{useCartera:()=>({procesos:[{radicado,datos:{},novedades:[],resultado:{ok:false,mensaje:'Fuente no disponible'}}]})},
  './SesionCuenta':{useCuenta:()=>null},
 });
 const vista=html(FichaProceso,{radicado});
 assert.match(vista,/Fuente no disponible/);
 assert.doesNotMatch(vista,/Sin dato en la fuente|Semáforo del proceso|data-linea-fases/);
});

test('la ficha y el documento ilustrativos usan radicados sin municipio real',()=>{
 const ficha=html(cargar('components/video/FichaVideo.tsx').FichaVideo);
 const documento=html(cargar('components/video/ModulosVideo.tsx').DocumentoVideo);
 assert.match(ficha,/00000 31 03 000/);
 assert.match(documento,/DESPACHO FICTICIO DEL VIDEO/);
 assert.doesNotMatch(ficha+documento,/13001|11001|JUZGADO 12 CIVIL/);
 let destino;
 cargar('app/proceso/tutela-cartagena-003/page.tsx',{'next/navigation':{redirect:d=>destino=d}}).default();
 assert.equal(destino,'/presentacion/proceso/00000310300020259001100'); // FICTICIO
});
test('tarjeta y línea de fases comparten el mismo día y tono de Colombia',()=>{
 const p={radicado,datos:{'tipo de proceso':'civil'},novedades:[],resultado:{actuaciones:[{tipo:'Auto admite demanda',fecha:'2026-12-01',finTermino:'2026-12-14T02:00:00Z'}]}};
 const vista=html(cargar('components/TableroProfesional.tsx').TarjetaProfesional,{p,hoy:'2026-12-11'});
 assert.equal((vista.match(/data-tono="rojo"/g)??[]).length,2);
 assert.doesNotMatch(vista,/data-tono="amarillo"/);
});
test('la nota y el semáforo usan el mismo vocabulario para cada plazo',()=>{
 const {plazoProceso}=cargar('lib/mis-procesos.ts');
 for(const [fin,texto] of [['2026-12-10','Vencido'],['2026-12-13','Vence pronto'],['2026-12-16','Atención'],['2026-12-25','A tiempo']]){
  assert.match(plazoProceso({radicado,datos:{},resultado:{actuaciones:[{finTermino:fin}]}},'2026-12-11').texto,new RegExp('^'+texto));
 }
});
