import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
test('cada rol permite o bloquea cada ruta interna',()=>{
 const {puedeRuta}=require('../lib/acceso.ts');
 const rutas=['/consulta','/cartera','/bandeja','/registrar','/terminos','/agenda','/organizacion','/despacho','/mi-cuenta'];
 const casos={ciudadano:[1,1,0,0,0,0,0,0,1],abogado_independiente:[1,1,1,1,1,1,0,0,1],socio:[1,1,1,1,1,1,1,0,1],asociado:[1,1,1,1,1,1,0,0,1],jefe_juridico:[1,1,1,1,1,1,1,0,1],auditor:[1,1,1,0,0,1,0,0,1],despacho_judicial:[0,0,0,0,0,0,0,1,1]};
 for(const rol of ['administrador','abogado_planta','contratista','abogado_interno','firma_externa','administrador_entidad']) casos[rol]=[1,1,1,1,1,1,0,0,1];
 for(const rol of ['director_legal','docente_supervisor']) casos[rol]=[1,1,1,1,1,1,1,0,1];
 for(const rol of ['practicante','secretario_tecnico','cliente_invitado','dependiente_judicial','estudiante']) casos[rol]=[1,1,1,0,0,1,0,0,1];
 assert.deepEqual(Object.keys(casos).sort(),Object.keys(require('../data/permisos.json')).sort());
 for(const [rol,valores] of Object.entries(casos)) rutas.forEach((ruta,i)=>assert.equal(puedeRuta(rol,ruta),!!valores[i],`${rol} ${ruta}`));
 assert.equal(puedeRuta(null,'/bandeja'),false);
 assert.equal(puedeRuta('ciudadano','/bandeja/oculta'),false);
 assert.equal(puedeRuta('inventado','/mi-cuenta'),false);
});
test('ingreso por correo conserva el rol de la cuenta e ignora mayúsculas',()=>{
 const {buscarCuenta}=require('../lib/acceso.ts');
 const cuenta={id:'uno',correo:'socio@example.com',rol:'socio'};
 assert.equal(buscarCuenta(' SOCIO@example.com ',[cuenta]).rol,'socio');
 assert.equal(buscarCuenta('ausente@example.com',[cuenta]),null);
});
test('SIRNA simulado solo verifica registro y tarjeta vigentes coincidentes',async()=>{
 const {verificarProfesional}=require('../lib/verificacion-profesional.ts');
 const datos={perfil:'abogado_independiente',correo:'abogada@example.com',tarjeta:'FICTICIA-1',documento:'000000'};
 assert.equal((await verificarProfesional(datos,{})).estado,'pendiente');
 let llamada;
 const consultar=async(url,init)=>{llamada={url,init};return new Response(JSON.stringify({data:{found:true,registration:{status:'VIGENTE'},cards:[{card_number:'FICTICIA-1',status:'VIGENTE'}]}}));};
 assert.equal((await verificarProfesional(datos,{clave:'prueba',consultar})).estado,'sirna');
 assert.match(llamada.url,/\/co\/sirna\/lawyer\/v1$/);
 const suspendida=async()=>new Response(JSON.stringify({data:{found:true,registration:{status:'SUSPENDIDO'},cards:[]}}));
 assert.equal((await verificarProfesional(datos,{clave:'prueba',consultar:suspendida})).estado,'no_coincide');
 const caida=async()=>new Response('{}',{status:503});
 assert.equal((await verificarProfesional(datos,{clave:'prueba',consultar:caida})).estado,'pendiente');
});
test('solo socio y jefe eliminan; asociado solicita y auditor no modifica',()=>{
 const {accionRetiro}=require('../lib/acceso.ts');
 assert.equal(accionRetiro('socio'),'eliminar');
 assert.equal(accionRetiro('jefe_juridico'),'eliminar');
 assert.equal(accionRetiro('asociado'),'solicitar');
 assert.equal(accionRetiro('abogado_independiente'),'solicitar');
 assert.equal(accionRetiro('auditor'),null);
});
test('directorio de despacho exige coincidencia de correo y código',async()=>{
 const {verificarProfesional}=require('../lib/verificacion-profesional.ts');
 const datos={perfil:'despacho_judicial',correo:'despacho@example.com',codigoDespacho:'000003103000'};
 const consultar=async()=>new Response(JSON.stringify({data:{mailboxes:[{email:'despacho@example.com',court_code:'000003103000'}]}}));
 assert.equal((await verificarProfesional(datos,{clave:'prueba',consultar})).estado,'correo_oficial');
 assert.equal((await verificarProfesional({...datos,codigoDespacho:'000003103001'},{clave:'prueba',consultar})).estado,'no_coincide');
});
function navegador() {
 const memoria=new Map();globalThis.localStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k)};
 globalThis.window={dispatchEvent:()=>{}};
 return memoria;
}
test('crear y volver a ingresar preserva el perfil y no permite reasignarlo',()=>{
 navegador();const {registrarDemo,cuentasLocales,cerrarSesion}=require('../lib/cuentas.ts');
 const d={nombre:'Persona Ficticia',correo:'nueva@example.com',perfil:'ciudadano',ciudad:'Ciudad Ficticia',participacion:'Otro',autoriza:true,rolOrganizacion:'socio'};
 assert.equal(registrarDemo(d).rol,'ciudadano');cerrarSesion();
 assert.equal(require('../lib/acceso.ts').buscarCuenta(d.correo,cuentasLocales()).rol,'ciudadano');
 assert.throws(()=>registrarDemo(d),/ya tiene cuenta/);
});
test('auditor no guarda ni marca lectura y retiro solicitado es idempotente',()=>{
 navegador();const {activarCuenta}=require('../lib/cuentas.ts');
 const {guardarCartera,marcarLeida,claveCartera}=require('../lib/cartera.ts');
 activarCuenta({id:'audit',correo:'auditor@example.com',rol:'auditor'});
 assert.throws(()=>guardarCartera([]),/solo lectura/);
 assert.throws(()=>marcarLeida('00000000000020990000100','uno'),/solo lectura/);
 activarCuenta({id:'asoc',correo:'asociado@example.com',rol:'asociado',organizacionId:'firma'});
 const radicado='00000000000020990000100';
 localStorage.setItem(claveCartera(),JSON.stringify([{radicado,datos:{},novedades:[]}]));
 const {retirarProceso}=require('../lib/retiros.ts');retirarProceso(radicado);retirarProceso(radicado);
 assert.equal(JSON.parse(localStorage.getItem('atalaya.demo.retiros.firma')).length,1);
 assert.equal(JSON.parse(localStorage.getItem(claveCartera())).length,1);
 activarCuenta({id:'asoc',correo:'socia@example.com',rol:'socio'});retirarProceso(radicado);retirarProceso(radicado);
 assert.equal(JSON.parse(localStorage.getItem(claveCartera())).length,0);
});
test('consolidado de despacho cuenta cada radicado una sola vez',()=>{
 const {procesosDespacho}=require('../lib/despacho-demo.ts');
 const procesos=procesosDespacho('000003103000');
 assert.ok(procesos.length>0);
 assert.equal(procesos.length,new Set(procesos.map(p=>p.radicado)).size);
 assert.ok(procesos.every(p=>p.radicado.startsWith('000003103000')));
 assert.deepEqual(procesosDespacho('000000000001'),[]);
});
test('cada correo de ejemplo entra sin elegir rol y conserva su cartera al volver',()=>{
 navegador();const {USUARIOS_DEMO,ingresarCorreo}=require('../lib/demo-cuentas.ts');
 const {cuentaDemo}=require('../lib/cuentas.ts');
 const {claveCartera}=require('../lib/cartera.ts');
 for(const u of USUARIOS_DEMO) {
   assert.match(u.correo,/@example\.com$/);
   assert.equal(ingresarCorreo(u.correo),u.rol==='ciudadano'?'/consulta':u.rol==='despacho_judicial'?'/despacho':'/bandeja');
   assert.equal(cuentaDemo().rol,u.rol);
   localStorage.setItem(claveCartera(),'[]');ingresarCorreo(u.correo);
   assert.equal(localStorage.getItem(claveCartera()),'[]');
 }
 assert.throws(()=>ingresarCorreo('desconocida@example.com'),/No encontramos/);
});
test('las fechas y términos privados quedan separados entre cuentas',()=>{
 navegador();const {clavePrivada,activarCuenta}=require('../lib/cuentas.ts');
 activarCuenta({id:'a',correo:'a@example.com',rol:'asociado'});
 const primera=clavePrivada('atalaya.terminos.v1');localStorage.setItem(primera,'dato de ejemplo');
 activarCuenta({id:'b',correo:'b@example.com',rol:'asociado'});
 assert.notEqual(clavePrivada('atalaya.terminos.v1'),primera);
 assert.equal(localStorage.getItem(clavePrivada('atalaya.terminos.v1')),null);
});
test('verificación valida la entrada y no confunde una caída con ausencia en SIRNA',async()=>{
 const {validarSolicitudVerificacion,verificarProfesional}=require('../lib/verificacion-profesional.ts');
 for(const dato of [null,{}, {perfil:'ciudadano',correo:'a@example.com'},{perfil:'despacho_judicial',correo:'a@example.com',codigoDespacho:'123'}]) assert.throws(()=>validarSolicitudVerificacion(dato));
 const dato=validarSolicitudVerificacion({perfil:'abogado_independiente',correo:'a@example.com',tarjeta:'FICTICIA-2'});
 let ruta;
 const consultar=async(url)=>{ruta=url;return Response.json({data:{found:true,card_number:'FICTICIA-2',card_status:'Vigente'}});};
 assert.equal((await verificarProfesional(dato,{clave:'prueba',consultar})).estado,'sirna');assert.match(ruta,/sirna\/card\/v1$/);
 for(const cuerpo of [{job_id:'ejemplo'}, {}, {data:{found:true,card_number:'otra',card_status:'Vigente'}}]) {
   const r=await verificarProfesional(dato,{clave:'prueba',consultar:async()=>Response.json(cuerpo)});
   assert.notEqual(r.estado,'sirna');
 }
 assert.equal((await verificarProfesional(dato,{clave:'prueba',consultar:async()=>{throw new Error('sin red');}})).estado,'pendiente');
});
