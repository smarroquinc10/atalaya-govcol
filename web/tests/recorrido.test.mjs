import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
test('cada perfil consulta el cupo por API una vez y no envía radicados cuando está agotado',async()=>{
 navegador();const memoria=new Map();globalThis.sessionStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)};
 const {refrescarRecorrido}=require('../lib/refresco-recorrido.ts');
 const r=require('../lib/recorrido.ts');const original=globalThis.fetch;const peticiones=[];
 globalThis.fetch=async(url,opciones)=>{peticiones.push({url,cuerpo:JSON.parse(opciones.body)});return new Response(JSON.stringify({disponible:0,resultados:{}}));};
 try{
  for(const rol of ['abogado','entidad_admin','despacho_judicial']){
   r.cambiarPerfilRecorrido(rol);await refrescarRecorrido();await refrescarRecorrido();
  }
  assert.equal(peticiones.length,3);
  for(const p of peticiones){assert.equal(p.url,'/api/consulta');assert.equal(p.cuerpo.operacion,'preparar');}
 }finally{globalThis.fetch=original;}
});
test('una respuesta tardía nunca pasa al perfil que se acaba de abrir',async()=>{
 navegador();const memoria=new Map();globalThis.sessionStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)};
 const {refrescarRecorrido}=require('../lib/refresco-recorrido.ts');const r=require('../lib/recorrido.ts');
 r.cambiarPerfilRecorrido('abogado');
 let resolver;const pendiente=refrescarRecorrido(()=>new Promise(resolve=>{resolver=resolve;}));
 r.cambiarPerfilRecorrido('despacho_judicial');const cartera=require('../lib/cartera.ts');const antes=JSON.stringify(cartera.leerCartera());
 resolver({ok:true,actuaciones:[]});await assert.rejects(pendiente,{name:'AbortError'});
 assert.equal(JSON.stringify(cartera.leerCartera()),antes);
});
test('el refresco se realiza una vez por sesión y conserva la copia si falla',async()=>{
 navegador();const memoria=new Map();globalThis.sessionStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)};
 const {refrescarRecorrido}=require('../lib/refresco-recorrido.ts');
 const r=require('../lib/recorrido.ts');r.cambiarPerfilRecorrido('abogado');
 const cartera=require('../lib/cartera.ts');const antes=cartera.leerCartera();let llamadas=0;
 const consultar=async()=>{llamadas++;return {ok:false,mensaje:'Fuente ocupada'};};
 await Promise.all([refrescarRecorrido(consultar),refrescarRecorrido(consultar)]);
 assert.equal(llamadas,antes.length);
 const despues=cartera.leerCartera();
 assert.deepEqual(despues[0].resultado.actuaciones,antes[0].resultado.actuaciones);
 assert.equal(despues[0].resultado.consultado,antes[0].resultado.consultado);
 assert.ok(despues[0].resultado.ultimoIntento);
 await refrescarRecorrido(consultar);assert.equal(llamadas,antes.length);
});
test('la siembra conserva la hora y fuente del éxito aunque el historial sea parcial',()=>{
 const {procesosDemo}=require('../lib/demo-cuentas.ts');
 for(const id of ['abogado-ejemplo','entidad-ejemplo','despacho-ejemplo']){
  const exitosos=procesosDemo(id).filter(p=>p.resultado.ok);
  assert.ok(exitosos.length);
  for(const {resultado:r} of exitosos){assert.equal(r.ultimaConsultaExitosa,r.consultado);assert.ok(r.fuente);}
 }
});
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
function navegador(){const m=new Map();globalThis.localStorage={get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};globalThis.window={dispatchEvent(){}};return m;}
test('recorrido directo, cuatro abogados con procesos públicos, persistencia y reinicio explícito',()=>{
 const m=navegador();const r=require('../lib/recorrido.ts');const c=require('../lib/cuentas.ts');const e=require('../lib/entidades.ts');const cartera=require('../lib/cartera.ts');
 assert.equal(r.cambiarPerfilRecorrido('abogado'),'/bandeja');
 const procesos=cartera.leerCartera();assert.ok(procesos.length>0);assert.ok(procesos.some(p=>p.resultado?.ok));
 const clave=cartera.claveCartera();const original=m.get(clave);
 assert.equal(r.cambiarPerfilRecorrido('entidad_admin'),'/entidad');
 const entidad=e.leerEntidades()[0];assert.ok(entidad.dependencias.length>=2);
 for(const d of entidad.dependencias){const miembros=entidad.miembros.filter(a=>a.dependenciaId===d.id);assert.ok(miembros.length>=2);for(const a of miembros)assert.ok(entidad.asignaciones.some(p=>p.correo===a.correo&&p.proceso.resultado?.ok));}
 assert.equal(r.cambiarPerfilRecorrido('despacho_judicial'),'/despacho');assert.equal(c.cuentaDemo().codigoDespacho,'170013103005');assert.ok(cartera.leerCartera().every(p=>p.radicado.startsWith('170013103005')));
 assert.equal(r.cambiarPerfilRecorrido('ciudadano'),'/consulta');assert.equal(c.cuentaDemo(),null);assert.equal(m.get(clave),original);
 m.delete(clave);r.asegurarRecorrido();assert.equal(m.has(clave),false);r.reiniciarRecorrido();r.cambiarPerfilRecorrido('entidad_admin');assert.equal(e.leerEntidades()[0].miembros.length,4);
 const antes=JSON.stringify([...m]);r.asegurarRecorrido();assert.equal(JSON.stringify([...m]),antes);
 m.set('dato-ajeno','conservar');m.set('atalaya.enlaces.v1.proceso.demo.cuenta.abogado-ejemplo','modificado');r.reiniciarRecorrido();assert.equal(m.has('atalaya.enlaces.v1.proceso.demo.cuenta.abogado-ejemplo'),false);assert.equal(m.get('dato-ajeno'),'conservar');assert.equal(c.cuentaDemo(),null);
});

test('respeta carteras vacías y redistribuciones sin perder anotaciones',()=>{
 navegador();const r=require('../lib/recorrido.ts');const e=require('../lib/entidades.ts');const c=require('../lib/cuentas.ts');const cartera=require('../lib/cartera.ts');
 r.cambiarPerfilRecorrido('abogado');const clave=cartera.claveCartera();localStorage.setItem(clave,'[]');r.asegurarRecorrido();assert.equal(cartera.leerCartera().length,0);r.reiniciarRecorrido();r.cambiarPerfilRecorrido('abogado');
 const proceso=cartera.leerCartera()[0];cartera.guardarCartera([{...proceso,datos:{...proceso.datos,alias:'Anotación conservada'}}]);
 r.cambiarPerfilRecorrido('entidad_admin');const cuenta=c.cuentaDemo();let estado=e.leerEntidades()[0];
 for(const a of [...estado.asignaciones]){const correo=a.dependenciaId==='juridica'?'juridica@example.com':'caldas@example.com';estado=e.asignarProceso(estado,cuenta,a.dependenciaId,correo,a.proceso);}
 estado={...estado,miembros:estado.miembros.filter(m=>!m.correo.includes('2@'))};e.guardarEntidad(estado,cuenta);
 r.asegurarRecorrido();estado=e.leerEntidades()[0];assert.equal(estado.miembros.length,2);for(const miembro of estado.miembros)assert.ok(estado.asignaciones.some(a=>a.correo===miembro.correo));
 r.cambiarPerfilRecorrido('abogado');assert.equal(cartera.leerCartera().find(p=>p.radicado===proceso.radicado).datos.alias,'Anotación conservada');
});

test('Entidad se recupera con la marca previa al separar almacenes por cuenta',()=>{
 const m=navegador();m.set('atalaya.recorrido.sembrado.v2','1');
 const r=require('../lib/recorrido.ts');const e=require('../lib/entidades.ts');const c=require('../lib/cuentas.ts');
 assert.equal(r.cambiarPerfilRecorrido('entidad_admin'),'/entidad');
 assert.equal(c.cuentaDemo().rol,'entidad_admin');
 const s=e.leerEntidades()[0];assert.ok(s,'Debe crear la entidad en el almacén de la cuenta');
 assert.equal(s.dependencias.length,2);assert.equal(s.miembros.length,4);
 const antes=JSON.stringify([...m]);r.cambiarPerfilRecorrido('entidad_admin');assert.equal(JSON.stringify([...m]),antes);
});

test('la siembra de Entidad se completa después de una escritura interrumpida',()=>{
 const m=navegador();const r=require('../lib/recorrido.ts');const e=require('../lib/entidades.ts');
 const c=require('../lib/cuentas.ts');const guardar=localStorage.setItem;
 let cortar=true;localStorage.setItem=(k,v)=>{if(cortar&&k.includes('entidad-abogado-1')){cortar=false;throw Error('Interrupción');}guardar(k,v);};
 assert.throws(()=>r.cambiarPerfilRecorrido('entidad_admin'),/Interrupción/);
 r.cambiarPerfilRecorrido('entidad_admin');const s=e.leerEntidades()[0];
 for(const miembro of s.miembros){
  const cuenta={...c.cuentaDemo(),id:miembro.cuentaId,correo:miembro.correo,rol:'abogado'};
  assert.ok(e.leerEntidades(cuenta)[0]?.asignaciones.length,'Debe completar la proyección del abogado');
 }
 const antes=JSON.stringify([...m]);r.cambiarPerfilRecorrido('entidad_admin');assert.equal(JSON.stringify([...m]),antes);
});

test('migra una Entidad vacía de la versión anterior sin perder su nombre',()=>{
 const m=navegador();const r=require('../lib/recorrido.ts');const e=require('../lib/entidades.ts');
 const {USUARIOS_DEMO}=require('../lib/demo-cuentas.ts');const cuenta=USUARIOS_DEMO.find(c=>c.rol==='entidad_admin');
 e.guardarEntidad({...e.crearEstadoEntidad(cuenta),nombre:'Nombre conservado'},cuenta);
 m.set('atalaya.recorrido.sembrado.v2','1');r.cambiarPerfilRecorrido('entidad_admin');
 const s=e.leerEntidades()[0];assert.equal(s.nombre,'Nombre conservado');assert.equal(s.dependencias.length,2);assert.equal(s.miembros.length,4);
});
