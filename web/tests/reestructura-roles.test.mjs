import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
test('consulta y ficha públicas; tres perfiles profesionales',()=>{
 const {puedeRuta}=require('../lib/acceso.ts');
 assert.equal(puedeRuta(null,'/consulta'),true);
 assert.equal(puedeRuta(null,'/proceso/123'),true);
 assert.deepEqual(Object.keys(require('../data/permisos.json')).sort(),['abogado','despacho_judicial','entidad_admin']);
 assert.equal(puedeRuta('despacho_judicial','/terminos'),false);
});
test('habilitación explícita y selección sin elevar permisos',()=>{
 const {perfilesHabilitados,seleccionarPerfil}=require('../lib/seleccion-perfil.ts');
 const cuenta={id:'prueba',correo:'abogado@example.com',rol:'abogado',verificacion:'pendiente'};
 assert.deepEqual(perfilesHabilitados(cuenta),[]);
 assert.deepEqual(perfilesHabilitados({...cuenta,verificacion:'sirna'}),['abogado']);
 assert.throws(()=>seleccionarPerfil(cuenta,'despacho_judicial'));
 assert.deepEqual(perfilesHabilitados({...cuenta,ficticio:true,perfiles:['abogado','despacho_judicial']}),['abogado','despacho_judicial']);
});
test('colores solo por fecha publicada, agenda enlazada y filtros combinados',()=>{
 const {urgenciaFecha,eventosProcesos,filtrarProcesos}=require('../lib/vistas-proceso.ts');
 assert.equal(urgenciaFecha(null,'2026-12-12').color,'verde');
 assert.equal(urgenciaFecha('2026-12-12','2026-12-12').color,'rojo');
 assert.equal(urgenciaFecha('2026-12-15','2026-12-12').color,'ambar');
 assert.equal(urgenciaFecha('2026-12-25','2026-12-12').color,'verde');
 const p={radicado:'00000000000020990000100',datos:{origen:'registrado'},novedades:[],resultado:{ok:true,fuente:'CPNU',actuaciones:[{idExterno:'auto-1',fecha:'2026-12-01',finTermino:'2026-12-15',tipo:'Traslado'}]}};
 const eventos=eventosProcesos([p]);assert.equal(eventos.length,1);
 assert.equal(eventos[0].fecha,'2026-12-15');assert.match(eventos[0].href,/#act-/);
 assert.equal(filtrarProcesos([p],{fuente:'CPNU',urgencia:'ambar'},'2026-12-12').length,1);
 assert.equal(filtrarProcesos([p],{fuente:'SAMAI'},'2026-12-12').length,0);
});

test('audiencias se integran sin duplicar y conservan la hora en el calendario',()=>{
 const {integrarAudiencias}=require('../lib/integrar-audiencias.ts');
 const {eventosProcesos,calendarioIcs}=require('../lib/vistas-proceso.ts');
 const p={radicado:'00000000000020990000100',datos:{},novedades:[],resultado:{ok:true,actuaciones:[]}};
 const a={agendamientoID:'aud-1',numeroDeProceso:p.radicado,fechaRealizacion:'2026-12-15T09:00:00',tipoAudiencia:'Audiencia'};
 const uno=integrarAudiencias([p],[a],'2026-12-12T20:00:00Z');
 const dos=integrarAudiencias(uno,[a],'2026-12-12T20:00:00Z');
 assert.equal(dos[0].resultado.actuaciones.length,1);
 const eventos=eventosProcesos(dos);assert.equal(eventos[0].fuente,'Sistema de Audiencias');
 assert.match(eventos[0].href,/#act-audiencia-aud-1$/);
 assert.match(calendarioIcs(eventos),/DTSTART:20261215T140000Z/);
});
