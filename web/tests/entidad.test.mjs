import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const admin={id:'admin',rol:'entidad_admin',correo:'admin@example.com',organizacionId:'e'};
test('Entidad tiene ruta propia y no concede acceso a juez ni abogado',()=>{
 const {puedeRuta,rutaInicial}=require('../lib/acceso.ts');
 assert.equal(rutaInicial('entidad_admin'),'/entidad');
 for(const rol of [null,'abogado','despacho_judicial'])assert.equal(puedeRuta(rol,'/entidad/dependencias'),false);
 assert.equal(puedeRuta('entidad_admin','/entidad'),true);
});
test('dependencias, abogados y procesos se asignan sin duplicar ni cruzar entidades',()=>{
 const e=require('../lib/entidades.ts');
 let s=e.crearEstadoEntidad(admin);
 s=e.cambiarDependencia(s,admin,'d','Dirección Jurídica');
 s=e.cambiarDependencia(s,admin,'d','Seccional Caldas');
 assert.equal(s.dependencias.length,1);
 s=e.asignarAbogado(s,admin,'d','uno@example.com');
 const p={radicado:'17001310300520200000100',datos:{},novedades:[]}; // FICTICIO
 s=e.asignarProceso(s,admin,'d','uno@example.com',p);
 s=e.asignarProceso(s,admin,'d','uno@example.com',p);
 assert.equal(e.procesosVisibles(s,admin).length,1);
 assert.equal(e.procesosVisibles(s,{id:'uno',correo:'uno@example.com',rol:'abogado'}).length,1);
 assert.equal(e.procesosVisibles(s,{id:'otro',correo:'otro@example.com',rol:'abogado'}).length,0);
 assert.equal(e.procesosVisibles(s,{...admin,organizacionId:'otra'}).length,0);
 assert.equal(e.procesosVisibles(s,{...admin,rol:'despacho_judicial'}).length,0);
 assert.throws(()=>e.cambiarDependencia(s,{...admin,organizacionId:'otra'},'d','Cambio'));
 assert.throws(()=>e.asignarAbogado(s,admin,'d',['real','correo.co'].join('@'))); // FICTICIO
 assert.throws(()=>e.eliminarDependencia(s,admin,'d',false));
 s=e.eliminarDependencia(s,admin,'d',true);
 assert.equal(s.miembros.length,0);assert.equal(s.asignaciones.length,0);
});

test('la entidad de ejemplo conserva sus asignaciones al volver a ingresar',()=>{
 const memoria=new Map();globalThis.localStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)};globalThis.window={dispatchEvent(){}};
 const demo=require('../lib/demo-cuentas.ts');const e=require('../lib/entidades.ts');
 const cuenta=demo.USUARIOS_DEMO.find(c=>c.rol==='entidad_admin');assert.ok(cuenta);
 demo.iniciarCuenta(cuenta);const s=e.leerEntidades()[0];
 assert.equal(s.nombre,'Entidad pública de ejemplo');assert.equal(s.dependencias.length,2);assert.equal(s.miembros.length,2);
 const reales=JSON.parse(fs.readFileSync(new URL('../data/casos-reales.json',import.meta.url))).casos;
 assert.ok(s.asignaciones.length>=2);assert.ok(s.asignaciones.every(a=>reales.some(p=>p.radicado===a.proceso.radicado)));
 const abogado={id:'a',correo:s.miembros[0].correo,rol:'abogado'};
 assert.ok(e.procesosVisibles(s,abogado).length>0);assert.equal(e.dependenciasVisibles(s,abogado).length,1);
 const editado=e.cambiarDependencia(s,cuenta,s.dependencias[0].id,'Nombre conservado');e.guardarEntidad(editado,cuenta);
 demo.iniciarCuenta(cuenta);assert.equal(e.leerEntidades()[0].dependencias.find(d=>d.id===s.dependencias[0].id).nombre,'Nombre conservado');
});

test('datos de entidad dañados se rechazan antes de mostrarlos o sobrescribirlos',()=>{
 const e=require('../lib/entidades.ts');
 assert.deepEqual(e.parsearEntidades('[]'),[]);
 assert.throws(()=>e.parsearEntidades(JSON.stringify([{id:'e',administrador:'a',nombre:'Ejemplo',dependencias:[null],miembros:[],asignaciones:[]}])));
 assert.throws(()=>e.parsearEntidades(JSON.stringify([{id:'e',administrador:'a',nombre:'Ejemplo',dependencias:[],miembros:[{correo:'a@example.com',dependenciaId:'ajena'}],asignaciones:[]}])));
});
test('juez no accede a recursos de entidad aunque el contexto diga propio',()=>{
 const {permite}=require('../lib/cuentas.ts');
 assert.equal(permite('despacho_judicial','ver',{propio:true,entidad_id:'e',entidad_recurso:'e'}),false);
});

test('abogado y entidad comparten el mismo proceso, sin modificar el de otro abogado',()=>{
 const memoria=new Map();globalThis.localStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)};globalThis.window={dispatchEvent(){}};
 const demo=require('../lib/demo-cuentas.ts');const e=require('../lib/entidades.ts');const cartera=require('../lib/cartera.ts');
 const entidad=demo.USUARIOS_DEMO.find(c=>c.rol==='entidad_admin');demo.iniciarCuenta(entidad);
 const original=e.leerEntidades()[0];const asignacion=original.asignaciones[0];
 demo.ingresarCorreo(asignacion.correo);const propios=cartera.leerCartera();assert.ok(propios.some(p=>p.radicado===asignacion.proceso.radicado));
 const actualizado={...propios[0],datos:{...propios[0].datos,alias:'Seguimiento del abogado'}};cartera.guardarCartera([actualizado]);
 const otro=original.asignaciones.find(a=>a.correo!==asignacion.correo);
 e.guardarProcesosEntidad({rol:'abogado',correo:asignacion.correo},[{...otro.proceso,datos:{alias:'Cambio ajeno'}}]);
 demo.iniciarCuenta(entidad);
 assert.equal(cartera.leerCartera().find(p=>p.radicado===actualizado.radicado).datos.alias,'Seguimiento del abogado');
 assert.notEqual(cartera.leerCartera().find(p=>p.radicado===otro.proceso.radicado).datos.alias,'Cambio ajeno');
});
