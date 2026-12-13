import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);

function componente(archivo, dependencias, contexto={}){
 const exports={};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(archivo,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,URL,...contexto,require:id=>dependencias[id]??(id==='next/navigation'?{usePathname:()=>'/fuentes'}:require(id))});
 return exports;
}
function nodos(elemento){return !elemento||typeof elemento!=='object'?[]:[elemento,...[elemento.props?.children].flat(Infinity).flatMap(nodos)];}

test('la búsqueda de cabecera desaparece donde ya hay consulta principal',()=>{
 for(const ruta of ['/','/consulta','/registrar','/fuentes','/bandeja']){
  const {BusquedaGlobal}=componente('components/BusquedaGlobal.tsx',{
   react:{useEffect(){},useRef:()=>({current:null}),useState:()=>[false,()=>{}],useSyncExternalStore:()=>false},
   'next/navigation':{usePathname:()=>ruta},'next/form':{default:'form-interno'},
   '@/lib/busqueda-global':cargar(),
  });
  assert.equal(nodos(BusquedaGlobal()).some(n=>n.type==='input'),!['/','/consulta','/registrar'].includes(ruta),ruta);
 }
});

test('el botón móvil de búsqueda espera a que pueda abrir el formulario',()=>{
 for(const listo of [false,true]){
  const {BusquedaGlobal}=componente('components/BusquedaGlobal.tsx',{
   react:{useEffect(){},useRef:()=>({current:null}),useState:()=>[false,()=>{}],useSyncExternalStore:()=>listo},
   'next/navigation':{usePathname:()=>'/ayuda'},'next/form':{default:'form-interno'},
   '@/lib/busqueda-global':cargar(),
  });
  const boton=nodos(BusquedaGlobal()).find(n=>n.type==='button'&&n.props['aria-controls']);
  assert.equal(boton.props.disabled,!listo);
 }
});

test('consulta abre vacía y el ejemplo se llena únicamente al activarlo',()=>{
 const ejemplo='00000310300020259000100'; // FICTICIO
 const {default:Pagina}=componente('app/consulta/page.tsx',{
  '@/lib/catalogo':{catalogo:{casos:[{radicado:ejemplo}]}},
  '@/components/ConsultaMultiple':{ConsultaMultiple:'consulta'},
 });
 const props=nodos(Pagina()).find(n=>n.type==='consulta').props;
 const cambios=[];
 const {ConsultaMultiple}=componente('components/ConsultaMultiple.tsx',{
  react:{...require('react'),useId:()=> 'radicado',useRef:()=>({current:null}),useEffect(){},useState:v=>[v,n=>cambios.push(n)]},
  'next/navigation':{useSearchParams:()=>new URLSearchParams()},
  '@/lib/formato':{},'@/lib/consulta-multiple':{leerEntrada:()=>[]},'@/lib/cartera':{},'./SesionCuenta':{useCuenta:()=>null},'@/lib/consulta-publica':{},
 });
 const direccion=ConsultaMultiple(props).props.children;
 const formulario=direccion.type(direccion.props);
 const vista=nodos(formulario.type(formulario.props));
 assert.equal(vista.find(n=>n.type==='textarea').props.value,'');
 assert.ok(vista.find(n=>n.type==='textarea').props.placeholder.includes(ejemplo));
 assert.deepEqual(cambios,[]);
 vista.find(n=>n.type==='button'&&n.props.children==='Probar con un radicado de ejemplo').props.onClick();
 assert.ok(cambios.includes(ejemplo));
});

test('la cabecera envía el radicado normalizado y bloquea una entrada inválida',()=>{
 const cancelados=[];const errores=[];const campo={current:{value:'17001-3103005 20260010500',focus(){}}};
 const {BusquedaGlobal}=componente('components/BusquedaGlobal.tsx',{
  react:{useEffect(){},useRef:()=>campo,useState:()=>[false,v=>errores.push(v)],useSyncExternalStore:()=>true},
  '@/lib/busqueda-global':cargar(),
  'next/form':{default:'form-interno'},
 });
 const formulario=nodos(BusquedaGlobal()).find(n=>n.type==='form-interno');
 assert.ok(formulario,'La búsqueda debe navegar sin recargar la sesión');
 formulario.props.onSubmit({preventDefault(){cancelados.push(true);}});
 assert.equal(formulario.props.action,'/consulta');assert.equal(formulario.props.prefetch,false);
 assert.equal(campo.current.value,'17001310300520260010500');assert.equal(cancelados.length,0);
 campo.current.value='incorrecto';formulario.props.onSubmit({preventDefault(){cancelados.push(true);}});
 assert.equal(cancelados.length,1);assert.match(errores.at(-1),/23 dígitos/);
});

test('Volver usa el historial interno y la principal del perfil al entrar directamente',()=>{
 for(const [rol,principal] of [[null,'/consulta'],['abogado','/bandeja'],['entidad_admin','/entidad'],['despacho_judicial','/despacho']]){
  for(const interno of [false,true]){
   const acciones=[];
   const {Regreso}=componente('components/Regreso.tsx',{
    react:{useRef:()=>({current:null}),useEffect(){},useLayoutEffect(){},useSyncExternalStore:()=>true},
    'next/navigation':{usePathname:()=>'/proceso/123',useSearchParams:()=>new URLSearchParams(),useRouter:()=>({back:()=>acciones.push('atrás'),push:r=>acciones.push(r)})},
    './SesionCuenta':{useCuenta:()=>rol?{rol}:null},
    '@/lib/acceso':{rutaInicial:r=>({abogado:'/bandeja',entidad_admin:'/entidad',despacho_judicial:'/despacho'})[r]},
   },{document:{referrer:'https://example.org/pagina-antigua'},window:{location:{origin:'https://example.org'},history:{length:2,state:{atalayaAnterior:interno}}}});
   const elementos=nodos(Regreso());elementos.find(n=>n.type==='button').props.onClick();
   assert.deepEqual(acciones,[interno?'atrás':principal]);
   assert.ok(elementos.some(n=>n.props?.children==='Buscar otro proceso'));
  }
 }
});

function cargar(){
 const exports={};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/busqueda-global.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports});
 return exports;
}
test('buscar admite separadores y rechaza caracteres y longitudes inválidas',()=>{
 const {radicadoBusqueda}=cargar();
 assert.equal(radicadoBusqueda(' 17001-31 03-005 2026 00105 00 '),'17001310300520260010500');
 for(const entrada of ['', '123', '170013103005202600105001', 'a17001310300520260010500']) assert.equal(radicadoBusqueda(entrada),null);
});


test('el identificador de consulta sobrevive a una recarga y cambia al cambiar de cuenta',()=>{
 const almacen=new Map();let identidad='cuenta A';let n=0;
 const cargarToken=()=>componente('lib/operacion-carga.ts',{
  './cartera':{claveCartera:()=> 'cartera'},'./cuentas':{CLAVE_CUENTA:'cuenta'},
 },{localStorage:{getItem:()=>identidad},sessionStorage:{getItem:k=>almacen.get(k)??null,setItem:(k,v)=>almacen.set(k,v)},crypto:{randomUUID:()=>`00000000-0000-4000-8000-${String(++n).padStart(12,'0')}`}}).tokenConsulta;
 const primero=cargarToken()();
 assert.equal(cargarToken()(),primero,'Una recarga debe reutilizar la misma sesión');
 identidad='cuenta B';assert.notEqual(cargarToken()(),primero);
});

test('cambiar el radicado en la URL monta una consulta nueva en la misma página',()=>{
 let parametros=new URLSearchParams('radicado=17001310300520260010500');
 const {ConsultaMultiple}=componente('components/ConsultaMultiple.tsx',{
  'next/navigation':{useSearchParams:()=>parametros},
  '@/lib/formato':{},'@/lib/consulta-multiple':{},'@/lib/cartera':{},'./SesionCuenta':{},'@/lib/consulta-publica':{},
 });
 const raiz=ConsultaMultiple({});const hijo=raiz.props.children;
 assert.equal(typeof hijo.type,'function');
 const primero=hijo.type(hijo.props);
 parametros=new URLSearchParams('radicado=17001400300820260092700');
 const segundo=hijo.type(hijo.props);
 assert.notEqual(primero.key,segundo.key);
});

test('la consulta toma el radicado de la dirección desde el primer render',()=>{
 const {ConsultaMultiple}=componente('components/ConsultaMultiple.tsx',{
  'next/navigation':{useSearchParams:()=>new URLSearchParams('radicado=17001400300820260092700')},
  '@/lib/formato':{},'@/lib/consulta-multiple':{},'@/lib/cartera':{},'./SesionCuenta':{},'@/lib/consulta-publica':{},
 });
 const hijo=ConsultaMultiple({inicial:'17001310300520260010500'}).props.children;
 assert.equal(hijo.type(hijo.props).props.inicial,'17001400300820260092700');
});

test('la sesión separa el árbol de cada dirección para no retener formularios ocultos',()=>{
 let ruta='/';let parametros=new URLSearchParams();
 const {SesionCuenta}=componente('components/SesionCuenta.tsx',{
  react:{...require('react'),useEffect(){},useSyncExternalStore:()=> 'null',useMemo:fn=>fn()},
  'next/navigation':{usePathname:()=>ruta,useSearchParams:()=>parametros},
  '@/lib/refresco-recorrido':{refrescarRecorrido:()=>assert.fail('El render no debe iniciar consultas')},
  '@/lib/cuentas':{parsearCuenta:()=>null},
  '@/lib/acceso':{esRutaInterna:()=>false},
 });
 const portada=SesionCuenta({children:'formulario'});
 ruta='/consulta';parametros=new URLSearchParams('radicado=17001310300520260010500');
 const consulta=SesionCuenta({children:'formulario'});
 assert.notEqual(portada.key,consulta.key);
});

test('Volver espera la sesión al hidratar y ofrece un acceso al inicio del perfil',()=>{
 let listo=false;
 const {Regreso}=componente('components/Regreso.tsx',{
  react:{useRef:()=>({current:null}),useEffect(){},useLayoutEffect(){},useSyncExternalStore:()=>listo},
  'next/navigation':{usePathname:()=>'/proceso/123',useSearchParams:()=>new URLSearchParams(),useRouter:()=>({})},
  './SesionCuenta':{useCuenta:()=>null},'@/lib/acceso':{rutaInicial:()=>'/consulta'},
 });
 assert.equal(nodos(Regreso()).find(n=>n.type==='button').props.disabled,true);
 listo=true;
 const elementos=nodos(Regreso());
 assert.equal(elementos.find(n=>n.type==='button').props.disabled,false);
 assert.ok(elementos.some(n=>n.props?.href==='/consulta'));
});

test('consulta pública recupera el resultado reciente aun con cupo cero y evita un POST rechazado',async()=>{
 for(const reciente of [false,true]){
  const llamadas=[];const radicado='17001310300520260010500';
  const resultado={ok:true,encontrado:true,radicado,consultado:'2026-12-13T12:00:00Z'};
  const {consultarPublico}=componente('lib/consulta-publica.ts',{
   './operacion-carga':{tokenConsulta:()=> 'sesion'},'./estado-fuentes':{registrarIntento(){}},'./radicado':{fuenteRadicado:()=> 'CPNU'},
   './carga-directa':{disponibilidadConsulta:async(pedir,radicados)=>{
    await pedir('/api/consulta',{method:'POST',body:JSON.stringify({operacion:'preparar',radicados})});
    return {disponible:0,mensaje:'Cupo agotado',resultados:reciente?{[radicado]:resultado}:{}};
   }},
  },{Headers,AbortSignal});
  const r=await consultarPublico(radicado,async(url,op)=>{llamadas.push(op);return Response.json({ok:false},{status:429});});
  assert.equal(llamadas.length,1);
  assert.equal(JSON.parse(llamadas[0].body).operacion,'preparar');
  assert.equal(new Headers(llamadas[0].headers).get('x-consulta-sesion'),'sesion');
  assert.equal(r.ok,reciente);
  if(reciente)assert.equal(r.consultado,resultado.consultado);else assert.match(r.mensaje,/Cupo agotado/);
 }
});

test('una consulta pendiente por cupo permite volver a intentarlo',()=>{
 const radicado='17001310300520260010500';
 const estados=[radicado,null,{[radicado]:{estado:'No se pudo consultar',resultado:{ok:false,pendiente:true,radicado}}},false,'',10,10];
 const {ConsultaMultiple}=componente('components/ConsultaMultiple.tsx',{
  react:{...require('react'),useId:()=> 'campo',useRef:()=>({current:null}),useEffect(){},useState:()=>[estados.shift(),()=>{}]},
  'next/navigation':{useSearchParams:()=>new URLSearchParams()},
  '@/lib/formato':{fechaHora:()=>''},'@/lib/consulta-multiple':{leerEntrada:()=>[{estado:'valida',radicado}]},
  '@/lib/cartera':{estadoResultado:()=> 'Pendiente'},'./SesionCuenta':{useCuenta:()=>null},'@/lib/consulta-publica':{},
 });
 const direccion=ConsultaMultiple({}).props.children;
 const formulario=direccion.type(direccion.props);
 const vista=formulario.type(formulario.props);
 assert.equal(nodos(vista).find(n=>n.type==='button').props.disabled,false);
});

// Revisión nocturna: conservar formularios y límites del historial interno.
test('un filtro no remonta la sesión de la misma ruta',()=>{
 let parametros=new URLSearchParams();
 const {SesionCuenta}=componente('components/SesionCuenta.tsx',{
  react:{...require('react'),useEffect(){},useSyncExternalStore:()=> 'null',useMemo:fn=>fn()},
  'next/navigation':{usePathname:()=>'/entidad',useSearchParams:()=>parametros},
  '@/lib/refresco-recorrido':{refrescarRecorrido:()=>assert.fail('El render no debe iniciar consultas')},
  '@/lib/cuentas':{parsearCuenta:()=>null},'@/lib/acceso':{esRutaInterna:()=>false},
 });
 const primero=SesionCuenta({children:'selector'});
 parametros=new URLSearchParams('fuente=CPNU');
 assert.equal(SesionCuenta({children:'selector'}).key,primero.key);
});
test('Volver no toma un filtro por navegación interna y en la principal llega a portada',()=>{
 let ruta='/consulta',query='',indice=0;const refs=[],acciones=[];
 const historial={length:2,state:{},replaceState(s){this.state=s;}};
 const {Regreso}=componente('components/Regreso.tsx',{
  react:{useRef:v=>refs[indice++]??(refs[indice-1]={current:v}),useEffect(){},useLayoutEffect:fn=>fn(),useSyncExternalStore:()=>true},
  'next/navigation':{usePathname:()=>ruta,useSearchParams:()=>new URLSearchParams(query),useRouter:()=>({back:()=>acciones.push('atrás'),push:r=>acciones.push(r)})},
  './SesionCuenta':{useCuenta:()=>null},'@/lib/acceso':{},
 },{window:{history:historial}});
 const vista=()=>{indice=0;return nodos(Regreso());};
 vista();query='fuente=CPNU';historial.state={};
 let elementos=vista();elementos.find(n=>n.type==='button').props.onClick();
 assert.deepEqual(acciones,['/']);assert.equal(historial.state.atalayaAnterior,false);
 assert.ok(!elementos.some(n=>n.props?.children==='Ir al inicio del perfil'));
 ruta='/proceso/00000310300020259000100'; // FICTICIO
 historial.state={};vista();assert.equal(historial.state.atalayaAnterior,true);
 query='tab=actuaciones';historial.state={};elementos=vista();
 elementos.find(n=>n.type==='button').props.onClick();assert.equal(acciones.at(-1),'atrás');
});
test('Buscar proceso cierra el desplegable tras un envío válido y asocia el error',()=>{
 let abierto=true,error='',indice=0;const campo={current:{value:'00000310300020259000100',focus(){}}}; // FICTICIO
 const {BusquedaGlobal}=componente('components/BusquedaGlobal.tsx',{
  react:{useEffect(){},useRef:()=>campo,useState:()=>indice++===0?[abierto,v=>abierto=v]:[error,v=>error=v],useSyncExternalStore:()=>true},
  '@/lib/busqueda-global':cargar(),'next/form':{default:'form-interno'},
 });
 const vista=()=>{indice=0;return nodos(BusquedaGlobal());};
 vista().find(n=>n.type==='form-interno').props.onSubmit({preventDefault(){}});
 assert.equal(abierto,false);
 campo.current.value='incorrecto';vista().find(n=>n.type==='form-interno').props.onSubmit({preventDefault(){}});
 const nodosError=vista();const alerta=nodosError.find(n=>n.props?.role==='alert');
 assert.ok(nodosError.find(n=>n.type==='input').props['aria-describedby'].includes(alerta.props.id));
});

 test('buscador abierto se cierra al pulsar fuera y retira el oyente al desmontar',()=>{
  let cursor=0;const estados=[true,''];let escuchar,retirado=false;const dentro={};const fuera={};const efectos=[];
  const {BusquedaGlobal}=componente('components/BusquedaGlobal.tsx',{
   react:{useState:v=>{const i=cursor++;return [estados[i]??v,n=>estados[i]=n];},useRef:()=>({current:{contains:n=>n===dentro}}),useSyncExternalStore:()=>true,useEffect:fn=>efectos.push(fn)},
   '@/lib/busqueda-global':cargar(),'next/form':{default:'form-interno'},
  },{document:{addEventListener:(nombre,fn)=>{assert.equal(nombre,'pointerdown');escuchar=fn;},removeEventListener:(nombre,fn)=>{retirado=nombre==='pointerdown'&&fn===escuchar;}}});
  BusquedaGlobal();const limpiar=efectos.map(fn=>fn()).find(fn=>typeof fn==='function');
  assert.equal(typeof escuchar,'function');escuchar({target:dentro});assert.equal(estados[0],true);
  escuchar({target:fuera});assert.equal(estados[0],false);limpiar();assert.equal(retirado,true);
 });
