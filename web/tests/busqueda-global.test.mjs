import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);

function componente(archivo, dependencias, contexto={}){
 const exports={};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(archivo,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,URL,...contexto,require:id=>dependencias[id]??require(id)});
 return exports;
}
function nodos(elemento){return !elemento||typeof elemento!=='object'?[]:[elemento,...[elemento.props?.children].flat(Infinity).flatMap(nodos)];}

test('la cabecera envía el radicado normalizado y bloquea una entrada inválida',()=>{
 const cancelados=[];const errores=[];const campo={current:{value:'17001-3103005 20260010500',focus(){}}};
 const {BusquedaGlobal}=componente('components/BusquedaGlobal.tsx',{
  react:{useRef:()=>campo,useState:()=>[false,v=>errores.push(v)]},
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
    react:{useRef:()=>({current:null}),useEffect(){}},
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
