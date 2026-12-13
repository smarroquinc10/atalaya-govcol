import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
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
