import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8').replace(/'@\/lib\/([^']+)'/g,(_,p)=>JSON.stringify(require.resolve(`../lib/${p}.ts`))),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const pub=require('../lib/publicaciones-servidor.ts');
const rad='00000000000020240012300'; // FICTICIO
const despacho=rad.slice(0,12);
const base='https://publicacionesprocesales.ramajudicial.gov.co';
const listado='<table><tr><td><a href="?articleId=1">Estado 1</a></td></tr></table>';
const detalle=n=>`<table id="tabla-docs"><tr><td><a href="/auto.pdf">${n}</a></td></tr></table>`;
test('1: fechas y números sin separador no son año y consecutivo',()=>{
  for(const nombre of ['2024-05-17.pdf','2024-05-17 2024-06-18.pdf','202400005.pdf'])
    assert.equal(pub.coincideDocumento(nombre,'00000000000020240000500'),false,nombre); // FICTICIO
  assert.equal(pub.coincideDocumento('00123 2024.pdf',rad),true);
});
test('4: reconoce radicado completo seguido y separado',()=>{
  for(const nombre of [rad, '00000-00-00-000-2024-00123-00']) assert.equal(pub.coincideDocumento(nombre,rad),true); // FICTICIO
});
test('2: rechaza otro despacho o proceso y distingue la coincidencia probable',async()=>{
  for(const nombre of ['000000000001 2024-00123','00000000000120240012300','00000000000020240012301']) { // FICTICIO
    const r=await pub.consultarPublicaciones(despacho,'2026-12-01',rad,async u=>u.includes('articleId')?detalle(nombre):listado);
    assert.equal(r.estados[0].coincidencias.length,0,nombre);
  }
  for(const [nombre,certeza] of [['2024-00123','probable, verifique'],[rad,'confirmada']]) {
    const r=await pub.consultarPublicaciones(despacho,'2026-12-01',rad,async u=>u.includes('articleId')?detalle(nombre):listado);
    assert.equal(r.estados[0].coincidencias[0].certeza,certeza);
  }
});
test('5,6: enlaces omitidos y siguiente inválido dejan resultado parcial',async()=>{
  for(const href of ['https://example.com/auto.pdf','http://[']) {
    const r=await pub.consultarPublicaciones(despacho,'2026-12-01',rad,async u=>u.includes('articleId')?detalle('2024-00123').replace('/auto.pdf',href):listado+`<a href="${href}">Siguiente</a>`);
    assert.match(r.mensaje,/Resultado parcial/);
    assert.equal(r.estados[0].documentos.length,0);
  }
});
test('6: Siguiente sin href no equivale al fin de resultados',async()=>{
  const r=await pub.consultarPublicaciones(despacho,'2026-12-01',rad,async u=>u.includes('articleId')?detalle('Auto'):listado+'<a>Siguiente</a>');
  assert.match(r.mensaje,/Resultado parcial/);
});
test('7: publicaciones limita páginas y estados conservando resultados',async()=>{
  let paginas=0,estados=0;
  const r=await pub.consultarPublicaciones(despacho,'2026-12-01',rad,async u=>{
    if(u.includes('articleId')) {estados++;return detalle('2024-00123');}
    paginas++;assert.ok(paginas<=10);return listado+`<a href="?pagina=${paginas+1}">Siguiente</a>`;
  });
  assert.ok(estados<=50);assert.match(r.mensaje,/Resultado parcial/);
  const muchas=Array.from({length:60},(_,i)=>`<tr><td><a href="?articleId=${i}">Estado</a></td></tr>`).join('');
  const s=await pub.consultarPublicaciones(despacho,'2026-12-01',rad,async u=>u.includes('articleId')?detalle('Auto'):`<table>${muchas}</table>`);
  assert.equal(s.estados.length,50);assert.match(s.mensaje,/Resultado parcial/);
});
const cuerpos={publicaciones:{despacho,radicado:rad,fecha:'2026-12-01'},audiencias:{tipo:'proceso',valor:rad,inicio:'2026-12-01',fin:'2026-12-02'}};
const request=(ruta,cuerpo,ip='192.0.2.10')=>new Request(`https://example.com/api/${ruta}`,{method:'POST',headers:{origin:'https://example.com','x-real-ip':ip,'content-type':'application/json'},body:typeof cuerpo==='string'?cuerpo:JSON.stringify(cuerpo)});
test('7,8: rutas reservan cupo por IP antes de consultar y distinguen 422 de 502',async t=>{
  const configurada=require('../lib/consulta-configurada.ts');let permitir=true;const reservas=[];
  t.mock.method(configurada,'reservarCupoConfigurado',async(ip,n)=>{reservas.push([ip,n]);return permitir;});
  let llamadas=0;t.mock.method(globalThis,'fetch',async()=>{llamadas++;throw Error('fuente caída');});
  for(const ruta of Object.keys(cuerpos)) {
    const {POST}=require(`../app/api/${ruta}/route.ts`);
    for(const cuerpo of ['{',null,{}, {...cuerpos[ruta],fecha:'2026-02-30',inicio:'2026-02-30'}]) assert.equal((await POST(request(ruta,cuerpo))).status,422);
    assert.equal(llamadas,0);
    assert.equal((await POST(request(ruta,cuerpos[ruta]))).status,502);
    assert.deepEqual(reservas.at(-1),['192.0.2.10',1]);
    const antes=llamadas;permitir=false;
    assert.equal((await POST(request(ruta,cuerpos[ruta]))).status,429);assert.equal(llamadas,antes);
    permitir=true;llamadas=0;
  }
});
test('10: audiencias valida fechas y acota la fuente sin totalPageOut',async()=>{
  const {consultarAudiencias}=require('../lib/audiencias-servidor.ts');
  for(const fecha of ['no-fecha','2026-02-30']) await assert.rejects(()=>consultarAudiencias('proceso',rad,fecha,'2026-12-02',()=>{throw Error('No debe consultar');}),/fecha|válido/);
  let llamadas=0;
  const r=await consultarAudiencias('proceso',rad,'2026-12-01','2026-12-02',async()=>{llamadas++;assert.ok(llamadas<=10);return Response.json({operationSuccess:true,objectResponse:{schedules:Array.from({length:10},(_,i)=>({agendamientoID:`${llamadas}-${i}`,fechaRealizacion:'2026-12-01T08:00:00'}))}});});
  assert.equal(llamadas,10);assert.match(r.mensaje,/Resultado parcial/);assert.equal(r.agendamientos.length,100);
});
test('9,13: sellos distinguen proceso y explican almacenamiento ausente',t=>{
  const {crearRegistroSellos,sellarColeccion}=require('../lib/sellos-servidor.ts');const r=crearRegistroSellos(':memory:');
  try {const a=r.capturar('ficticio-a',{},'fuente',base,'2026-12-01');const b=r.capturar('ficticio-b',{},'fuente',base,'2026-12-01');assert.notEqual(a.huella,b.huella);}finally{r.cerrar();}
  const entorno=process.env.NODE_ENV;process.env.NODE_ENV='production';t.after(()=>{if(entorno===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=entorno;});
  const anterior=process.env.ATALAYA_SELLOS_DB;delete process.env.ATALAYA_SELLOS_DB;t.after(()=>{if(anterior!==undefined)process.env.ATALAYA_SELLOS_DB=anterior;});
  assert.equal(sellarColeccion([{}],()=>({proceso:rad,fuente:'fuente',url:base}))[0].avisoSello,'sin sello: almacenamiento no configurado');
});
test('11,15: miembros solo admiten roles de su organización y directores entran',()=>{
  const memoria=new Map();globalThis.localStorage={setItem:(k,v)=>memoria.set(k,v)};globalThis.window={dispatchEvent:()=>{}};
  const {guardarMiembros}=require('../lib/cuentas.ts');const {puedeRuta}=require('../lib/acceso.ts');
  for(const [rol,valido,invalido] of [['socio','asociado','jefe_juridico'],['jefe_juridico','abogado_planta','socio'],['director_legal','abogado_interno','estudiante'],['docente_supervisor','estudiante','director_legal']]) {
    const cuenta={rol,organizacionId:'ficticia'};
    assert.equal(puedeRuta(rol,'/organizacion'),true);
    assert.throws(()=>guardarMiembros(cuenta,[{id:'a',correo:'a@example.com',rol:invalido}]),/rol/);
    guardarMiembros(cuenta,[{id:'a',correo:'a@example.com',rol:valido}]);assert.equal(JSON.parse([...memoria.values()].at(-1))[0].rol,valido);
  }
});
test('14: acceso vence al cambiar el día civil de Bogotá',t=>{
  t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-13T04:59:59Z')});
  const {permite}=require('../lib/cuentas.ts');
  assert.equal(permite('asociado','ver',{asignado:true,vence:'2026-12-12'}),true);
  t.mock.timers.tick(1000);assert.equal(permite('asociado','ver',{asignado:true,vence:'2026-12-12'}),false);
});
test('verificación pública rechaza documento y reserva el cupo de la IP antes del proveedor',async t=>{
  const configurada=require('../lib/consulta-configurada.ts');const profesional=require('../lib/verificacion-profesional.ts');
  const eventos=[];let permitir=false;
  t.mock.method(configurada,'reservarCupoConfigurado',async(ip,n)=>{eventos.push([ip,n]);return permitir;});
  t.mock.method(profesional,'verificarProfesional',async()=>{eventos.push('proveedor');return {estado:'pendiente'};});
  const {POST}=require('../app/api/cuentas/verificar/route.ts');
  const datos={perfil:'abogado_independiente',tarjeta:'FICTICIA-1',correo:'persona@example.com'};
  assert.equal((await POST(request('cuentas/verificar',{...datos,documento:'000000'}))).status,422);
  assert.equal(eventos.length,0);
  assert.equal((await POST(request('cuentas/verificar',datos))).status,429);assert.deepEqual(eventos,[['192.0.2.10',1]]);
  permitir=true;
  assert.equal((await POST(request('cuentas/verificar',datos))).status,200);assert.deepEqual(eventos.slice(-2),[['192.0.2.10',1],'proveedor']);
});
test('9: coincidencias entregan el mismo sello que el documento',async t=>{
  const configurada=require('../lib/consulta-configurada.ts');const sellos=require('../lib/sellos-servidor.ts');
  t.mock.method(configurada,'reservarCupoConfigurado',async()=>true);
  t.mock.method(globalThis,'fetch',async u=>new Response(u.includes('articleId')?detalle('2024-00123'):listado));
  const registro=sellos.crearRegistroSellos(':memory:');t.after(()=>registro.cerrar());
  const sellar=sellos.sellarColeccion;t.mock.method(sellos,'sellarColeccion',(datos,contexto)=>sellar(datos,contexto,registro));
  const r=await require('../app/api/publicaciones/route.ts').POST(request('publicaciones',cuerpos.publicaciones));
  assert.equal(r.status,200);const d=await r.json();
  assert.ok(d.estados[0].coincidencias[0].sello.huella);
  assert.equal(d.estados[0].coincidencias[0].sello.huella,d.estados[0].documentos[0].sello.huella);
});
test('9: respuestas vacías también explican la ausencia de almacenamiento de sellos',async t=>{
  const entorno=process.env.NODE_ENV,db=process.env.ATALAYA_SELLOS_DB;
  process.env.NODE_ENV='production';delete process.env.ATALAYA_SELLOS_DB;
  t.after(()=>{if(entorno===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=entorno;if(db!==undefined)process.env.ATALAYA_SELLOS_DB=db;});
  t.mock.method(require('../lib/consulta-configurada.ts'),'reservarCupoConfigurado',async()=>true);
  t.mock.method(globalThis,'fetch',async u=>u.includes('apiagendamiento')?Response.json({operationSuccess:true,objectResponse:{schedules:[],totalPageOut:0}}):new Response('No se encontraron publicaciones procesales'));
  for(const ruta of Object.keys(cuerpos)) {
    const r=await require(`../app/api/${ruta}/route.ts`).POST(request(ruta,cuerpos[ruta]));
    assert.equal(r.status,200);assert.equal((await r.json()).avisoSello,'sin sello: almacenamiento no configurado');
  }
});
test('7: las rutas comparten el cupo real en memoria sin base configurada',async t=>{
  const claves=['NODE_ENV','ATALAYA_CUPO_DB','ATALAYA_SELLOS_DB','ATALAYA_LIMITE_IP','ATALAYA_LIMITE_DIA'];
  const anteriores=Object.fromEntries(claves.map(k=>[k,process.env[k]]));
  t.after(()=>{for(const k of claves){if(anteriores[k]===undefined)delete process.env[k];else process.env[k]=anteriores[k];}});
  process.env.NODE_ENV='production';delete process.env.ATALAYA_CUPO_DB;delete process.env.ATALAYA_SELLOS_DB;
  process.env.ATALAYA_LIMITE_IP='1';process.env.ATALAYA_LIMITE_DIA='10';
  let llamadas=0;
  t.mock.method(globalThis,'fetch',async u=>{llamadas++;return u.includes('apiagendamiento')?Response.json({operationSuccess:true,objectResponse:{schedules:[],totalPageOut:0}}):new Response('No se encontraron publicaciones procesales');});
  const publicaciones=require('../app/api/publicaciones/route.ts'),audiencias=require('../app/api/audiencias/route.ts');
  assert.equal((await publicaciones.POST(request('publicaciones',cuerpos.publicaciones,'192.0.2.101'))).status,200);
  assert.equal((await audiencias.POST(request('audiencias',cuerpos.audiencias,'192.0.2.101'))).status,429);
  assert.equal(llamadas,1);
  assert.equal((await audiencias.POST(request('audiencias',cuerpos.audiencias,'192.0.2.102'))).status,200);
  assert.equal(llamadas,2);
});
