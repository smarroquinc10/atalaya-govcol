import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
function cargar(file,deps={},context={}) {const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date,Intl,...context,require:id=>deps[id]??require(id)});return exports;}
function nodos(e){return !e||typeof e!=='object'?[]:[e,...[e.props?.children].flat(Infinity).flatMap(nodos)];}
const evento={id:'a',radicado:'00000310300020269000100',fecha:'2026-12-02',titulo:'Audiencia inicial',fuente:'CPNU',href:'/proceso/00000310300020269000100'}; // FICTICIO
function preparar(eventos=[evento]) {
 const almacen=new Map();const estados=[];let cursor=0;let ancho=320;const efectos=[];let medir;
 const nodo={get clientWidth(){return ancho;}};
 const react={useState:v=>{const i=cursor++;if(!(i in estados))estados[i]=typeof v==='function'?v():v;return [estados[i],v=>estados[i]=v];},useRef:()=>({current:nodo}),useEffect:f=>efectos.push(f),useSyncExternalStore:(_,snapshot)=>snapshot()};
 const deps={react,
 '@/lib/terminos':{SEMAFORO:{verde:{texto:'A tiempo',forma:'●'}}},'./SemaforoPlazo':{SemaforoPlazo:()=>null},
 '@/lib/formato':cargar('lib/formato.ts'),'next/link':{default:'a'},
 '@/lib/cartera':{},'@/lib/integrar-audiencias':{},'./CarteraLocal':{useCartera:()=>({procesos:[]})},
 './SesionCuenta':{useCuenta:()=>null},'@/lib/fechas':{hoyBogota:()=> '2026-12-02'},
 '@/lib/vistas-proceso':{eventosProcesos:()=>eventos,urgenciaFecha:()=>({tono:'verde',forma:'●',texto:'Fecha publicada lejana',color:'verde'})},
 './AudienciasConsulta':{AudienciasConsulta:()=>null}};
 const mod=cargar('components/AgendaConsolidada.tsx',deps,{
 localStorage:{getItem:k=>almacen.get(k),setItem:(k,v)=>almacen.set(k,v)},document:{documentElement:{}},
 getComputedStyle:()=>({fontSize:'16',paddingLeft:'16',paddingRight:'16'}),
 ResizeObserver:class {constructor(f){medir=f;}observe(){}disconnect(){}}
 });
 return {mod,almacen,render(){cursor=0;return nodos(mod.AgendaConsolidada());},resize(w){ancho=w;efectos.at(-1)();medir();}};
}
test('agenda muestra días, lista inicial y conmutador',()=>{
 const h=preparar();const tree=h.render();
 assert.ok(tree.some(n=>n.props?.['data-vista']==='lista'));
 assert.ok(tree.some(n=>n.type==='h2'&&JSON.stringify(n.props.children).includes('miércoles 2 de diciembre')));
 assert.ok(tree.some(n=>n.type==='button'&&n.props.children==='Semana'));
});
test('Semana pasa a Lista al reducir espacio y recupera la elección guardada al ampliarlo',()=>{
 const h=preparar();let tree=h.render();
 tree.find(n=>n.type==='button'&&n.props.children==='Semana').props.onClick();
 assert.equal(h.almacen.get('atalaya.agenda.vista'),'semana');
 h.resize(1280);tree=h.render();assert.ok(tree.some(n=>n.props?.['data-vista']==='semana'));
 h.resize(320);tree=h.render();assert.ok(tree.some(n=>n.props?.['data-vista']==='lista'));
 assert.ok(tree.some(n=>n.props?.role==='status'&&n.props.children==='Vista en lista por el tamaño de la pantalla'));
 h.resize(1280);tree=h.render();assert.ok(tree.some(n=>n.props?.['data-vista']==='semana'));
 tree.find(n=>n.type==='button'&&n.props.children==='Lista').props.onClick();
 h.resize(1600);assert.ok(h.render().some(n=>n.props?.['data-vista']==='lista'));
 assert.equal(h.almacen.get('atalaya.agenda.vista'),'lista');
});
test('una nueva visita recupera Semana y mantiene Lista cuando no cabe',()=>{
 const h=preparar();h.almacen.set('atalaya.agenda.vista','semana');
 assert.ok(h.render().some(n=>n.props?.['data-vista']==='lista'));
 h.resize(1280);assert.ok(h.render().some(n=>n.props?.['data-vista']==='semana'));
});
test('tarjeta conserva radicado completo agrupado, hora, despacho y enlace corto sin fecha repetida',()=>{
 const h=preparar();const tree=nodos(h.mod.TarjetaAgenda({e:evento,semana:false,hoy:'2026-12-02',despacho:'Despacho de prueba',anotacion:'Se fija fecha para la audiencia inicial.'}));
 assert.equal(tree.find(n=>n.props?.className==='agenda-radicado').props.children,'00000 31 03 000 2026 90001 00'); // FICTICIO
 assert.equal(tree.find(n=>n.props?.className==='agenda-literal').props.children,'Se fija fecha para la audiencia inicial.');
 assert.equal(tree.find(n=>n.props?.className==='agenda-enlace').props.children,'Ver proceso');
 assert.equal(tree.find(n=>n.props?.className==='agenda-hora').props.children,'Todo el día');
 assert.ok(!tree.some(n=>n.type==='p'&&JSON.stringify(n.props.children).includes('miércoles')));
 const css=fs.readFileSync('components/agenda.css','utf8');
 assert.match(css,/\.agenda-radicado\s*\{[^}]*white-space:nowrap/);
});

 test('agenda avisa eventos fuera de semana y permite llegar a la siguiente fecha',()=>{
  const h=preparar([{...evento,fecha:'2026-12-23'}]);let tree=h.render();
  assert.ok(tree.some(n=>n.type==='p'&&(JSON.stringify(n.props.children)??'').includes('eventos en otras semanas')));
  const boton=tree.find(n=>n.type==='button'&&n.props.children==='Ir a la próxima fecha con eventos');
  assert.ok(boton);boton.props.onClick();tree=h.render();
  assert.ok(tree.some(n=>n.props?.e?.fecha==='2026-12-23'));
 });
