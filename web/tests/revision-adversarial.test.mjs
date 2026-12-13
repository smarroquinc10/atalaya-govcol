import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
function navegador(){const m=new Map();globalThis.localStorage={get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};globalThis.window={dispatchEvent(){}};return m;}
test('el recorrido respeta eliminaciones y reiniciar no cierra otras cuentas',()=>{
 const m=navegador(), r=require('../lib/recorrido.ts'),e=require('../lib/entidades.ts'),c=require('../lib/cuentas.ts');
 r.cambiarPerfilRecorrido('entidad_admin');const cuenta=c.cuentaDemo();let s=e.leerEntidades()[0];
 s=e.eliminarDependencia(s,cuenta,s.dependencias[0].id,true);e.guardarEntidad(s,cuenta);r.asegurarRecorrido();
 assert.equal(e.leerEntidades()[0].dependencias.length,1);
 m.set('atalaya.cartera.v1.demo.abogado-ejemplo.cola','secreto');
 c.activarCuenta({id:'otra',correo:'otra@example.com',rol:'abogado',ficticio:true});r.reiniciarRecorrido();
 assert.equal(c.cuentaDemo().id,'otra');assert.equal(m.has('atalaya.cartera.v1.demo.abogado-ejemplo.cola'),false);
});
test('una cuenta ajena no lee entidades; el recorrido no mezcla una cuenta real con el mismo correo',()=>{
 navegador();const r=require('../lib/recorrido.ts'),e=require('../lib/entidades.ts'),c=require('../lib/cuentas.ts');
 r.cambiarPerfilRecorrido('entidad_admin');assert.equal(e.leerEntidades().length,1);
 c.activarCuenta({id:'otra',correo:'otra@example.com',rol:'abogado'});assert.deepEqual(e.leerEntidades(),[]);
 c.activarCuenta({id:'real',correo:'entidad@example.com',rol:'entidad_admin',organizacionId:'entidad-ejemplo'});assert.deepEqual(e.leerEntidades(),[]);
});
test('guardar la cartera conserva las notas personales cuando coincide una asignación',()=>{
 const m=navegador();const r=require('../lib/recorrido.ts'),c=require('../lib/cuentas.ts'),e=require('../lib/entidades.ts'),cartera=require('../lib/cartera.ts'),demo=require('../lib/demo-cuentas.ts');
 r.cambiarPerfilRecorrido('entidad_admin');const asignacion=e.leerEntidades()[0].asignaciones[0];demo.ingresarCorreo(asignacion.correo);
 const personal={...asignacion.proceso,datos:{notas:'Nota privada personal'}};m.set(cartera.claveCartera(),JSON.stringify([personal]));
 cartera.guardarCartera([]);assert.equal(JSON.parse(m.get(cartera.claveCartera()))[0].datos.notas,'Nota privada personal');
 r.cambiarPerfilRecorrido('entidad_admin');assert.notEqual(e.leerEntidades()[0].asignaciones[0].proceso.datos.notas,'Nota privada personal');
 assert.ok(c.cuentaDemo());
});
test('preparar no espera consultas en vuelo y otro llamador no reutiliza reservas',async()=>{
 const {crearConsultasRecientes}=require('../lib/consulta-reciente.ts');const cache=crearConsultasRecientes();let resolver;
 const vuelo=cache('a',()=>new Promise(r=>resolver=r));await Promise.resolve();
 assert.equal(await Promise.race([cache.recuperar('a'),new Promise(r=>setTimeout(()=>r('bloqueada'),30))]),undefined);
 const segundo=cache('a',async()=>Response.json({ok:true,encontrado:true,marca:'propia'}));
 resolver(Response.json({ok:true,reservado:true}));await vuelo;assert.equal((await (await segundo).json()).marca,'propia');
});
test('una desconexión queda pendiente para reintentar sin repetir éxitos',async()=>{
 const {consultarCargaDirecta}=require('../lib/carga-directa.ts');const rad='00000000000020990000100';
 const pedir=async(_url,o)=>JSON.parse(o.body).operacion?Response.json({disponible:20}):Promise.reject(Error('red'));
 const r=await consultarCargaDirecta([rad],{},()=>{},pedir);assert.equal(r.resultados[rad].pendiente,true);
});

test('el CSV neutraliza fórmulas también en encabezados importados',()=>{
 const {crearLibro}=require('../lib/carga.ts');const XLSX=require('xlsx');
 const libro=crearLibro([{'=1+1':'@SUM(1)',radicado:'00000000000020990000100'}]);
 const csv=XLSX.utils.sheet_to_csv(libro.Sheets.Procesos);
 assert.ok(csv.includes("'=1+1"));assert.ok(csv.includes("'@SUM(1)"));
});

test('el almacén se identifica por cuenta y no solamente por correo',()=>{
 navegador();const r=require('../lib/recorrido.ts'),e=require('../lib/entidades.ts'),c=require('../lib/cuentas.ts');
 r.cambiarPerfilRecorrido('entidad_admin');const original=c.cuentaDemo();
 assert.equal(e.leerEntidades().length,1);
 c.activarCuenta({...original,id:'otra-cuenta'});assert.equal(e.leerEntidades().length,0);
 require('../lib/demo-cuentas.ts').ingresarCorreo('juridica@example.com');const abogado=c.cuentaDemo();
 c.activarCuenta({...abogado,id:'otra-cuenta-abogado'});assert.equal(e.leerEntidades().length,0);
});

test('retirar un proceso personal no copia asignaciones a la cartera privada',()=>{
 navegador();const r=require('../lib/recorrido.ts'),demo=require('../lib/demo-cuentas.ts'),cartera=require('../lib/cartera.ts');
 r.cambiarPerfilRecorrido('entidad_admin');demo.ingresarCorreo('juridica@example.com');
 const radicado='00000000000020990000100';cartera.guardarCartera([{radicado,datos:{},novedades:[]}]);
 require('../lib/retiros.ts').retirarProceso(radicado);
 assert.deepEqual(JSON.parse(localStorage.getItem(cartera.claveCartera())),[]);
 assert.ok(cartera.leerCartera().length>0);
});
test('términos y fechas de una cuenta real no se mezclan con el recorrido del mismo identificador',()=>{
 navegador();const {clavePrivada}=require('../lib/cuentas.ts');const c={id:'abogado-ejemplo',correo:'abogado1@example.com',rol:'abogado'};
 assert.notEqual(clavePrivada('fechas',c),clavePrivada('fechas',{...c,ficticio:true}));
});
test('una respuesta tardía no se puede persistir tras cambiar la sesión o desmontar',async t=>{
 navegador();const c=require('../lib/cuentas.ts');c.activarCuenta({id:'a',correo:'a@example.com',rol:'abogado'});
 const {crearOperacionCarga}=require('../lib/operacion-carga.ts');const abortar=new AbortController();let resolver;
 t.mock.method(globalThis,'fetch',()=>new Promise(r=>resolver=r));
 const op=crearOperacionCarga(abortar.signal);const vuelo=op.pedir('/api/consulta');
 c.activarCuenta({id:'b',correo:'b@example.com',rol:'abogado'});resolver(Response.json({ok:true}));
 await assert.rejects(vuelo,{name:'AbortError'});assert.throws(op.comprobar,{name:'AbortError'});
 const nueva=crearOperacionCarga(abortar.signal);abortar.abort();assert.throws(nueva.comprobar,{name:'AbortError'});
});
test('asignaciones dañadas no bloquean ni sobrescriben la cartera personal',()=>{
 const m=navegador();const r=require('../lib/recorrido.ts'),e=require('../lib/entidades.ts'),c=require('../lib/cuentas.ts'),cartera=require('../lib/cartera.ts');
 r.cambiarPerfilRecorrido('entidad_admin');const clave=e.claveEntidad(c.cuentaDemo(),'entidad-ejemplo');m.set(clave,'{');
 const personal={radicado:'00000000000020990000100',datos:{notas:'Conservar'},novedades:[]};m.set(cartera.claveCartera(),JSON.stringify([personal]));
 assert.equal(cartera.estadoCartera().procesos[0].datos.notas,'Conservar');assert.match(cartera.estadoCartera().error,/asignaciones/);
 cartera.guardarCartera([]);assert.equal(m.get(clave),'{');assert.equal(cartera.leerCartera().length,1);
});
test('la semana es lunes a domingo en Colombia y el catálogo vacío es válido',()=>{
 const {rangoAudiencias,diaAudiencia}=require('../lib/audiencias.ts');
 assert.deepEqual(rangoAudiencias('2026-12-13',7),{inicio:'2026-12-07',fin:'2026-12-13',cantidad:7});
 assert.equal(diaAudiencia('2026-12-14T02:00:00Z'),'2026-12-13');
 const {leerCatalogo}=require('../lib/catalogo.ts');for(const valor of [null,{}, {default:{}},{casos:[]}])assert.deepEqual(leerCatalogo(valor),[]);
});
test('una cola pendiente conserva consultas exitosas y el bloqueo de almacenamiento permite trabajo en memoria',()=>{
 const {fusionarResultados}=require('../lib/progreso-carga.ts');const previo={ok:true,consultado:'2026-12-13'};
 const fusion=fusionarResultados({a:previo,b:previo},{a:{ok:false,pendiente:true}});assert.equal(fusion.a,previo);assert.equal(fusion.b,previo);
 globalThis.localStorage={getItem(){throw Error('bloqueado');}};
 const {crearOperacionCarga}=require('../lib/operacion-carga.ts');assert.doesNotThrow(()=>crearOperacionCarga(new AbortController().signal).comprobar());
});

test('el mismo radicado de dos entidades conserva sus notas separadas',()=>{
 navegador();const e=require('../lib/entidades.ts'),c=require('../lib/cuentas.ts');
 const abogado={id:'abogado',correo:'a@example.com',rol:'abogado',ficticio:true};
 const admins=['uno','dos'].map(id=>({id,organizacionId:id,organizacion:id,correo:id+'@example.com',rol:'entidad_admin',ficticio:true}));
 for(const admin of admins){let s=e.crearEstadoEntidad(admin);s=e.cambiarDependencia(s,admin,'d','Dependencia');s=e.asignarAbogado(s,admin,'d',abogado.correo,abogado.id);s=e.asignarProceso(s,admin,'d',abogado.correo,{radicado:'00000000000020990000100',datos:{notas:admin.id},novedades:[]});e.guardarEntidad(s,admin);}
 c.activarCuenta(abogado);const propios=e.procesosEntidad(abogado);assert.equal(propios.length,2);
 e.guardarProcesosEntidad(abogado,[{...propios.find(p=>p.origenEntidad==='uno'),datos:{notas:'Cambio uno'}}]);
 assert.equal(e.leerEntidades(admins[0])[0].asignaciones[0].proceso.datos.notas,'Cambio uno');
 assert.equal(e.leerEntidades(admins[1])[0].asignaciones[0].proceso.datos.notas,'dos');
 const antes=JSON.stringify([...Array(localStorage.length)].map((_,i)=>[localStorage.key(i),localStorage.getItem(localStorage.key(i))]));
 e.guardarProcesosEntidad({...abogado,rol:'despacho_judicial'},propios);
 assert.equal(JSON.stringify([...Array(localStorage.length)].map((_,i)=>[localStorage.key(i),localStorage.getItem(localStorage.key(i))])),antes);
});
