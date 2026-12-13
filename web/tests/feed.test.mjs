import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const Module = require('node:module');
const resolver = Module._resolveFilename;
Module._resolveFilename = function(id, ...args) { return resolver.call(this, id.startsWith('@/') ? path.resolve(id.slice(2)) : id, ...args); };
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { jsx:ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
test('la entrada ofrece tablero y estado vacío sin procesos inventados',()=>{
 const Bandeja=require('../components/TableroProfesional.tsx').TableroProfesional;
 const html=renderToStaticMarkup(React.createElement(Bandeja));
 assert.match(html,/Mis procesos/);assert.match(html,/No tiene procesos en esta lista/);
 assert.match(html,/Disponibilidad de las fuentes/);assert.doesNotMatch(html,/Fin estimado de demostración/);
});

test('Hoy usa la fecha de consulta y no inventa inicio ni duración', () => {
 const { novedadesHoy, datosProceso } = require('../lib/feed.ts');
 const { PROCESOS } = require('./fixtures/demo-historico.ts');
 assert.equal(novedadesHoy(PROCESOS, '2030-01-01').length, 0);
 assert.ok(novedadesHoy(PROCESOS, '2026-12-11').length > 0);
 const p = {...PROCESOS[0], fechaInicio:undefined, actuaciones: PROCESOS[0].actuaciones.filter(a => a.categoria !== 'demanda')};
 assert.equal(datosProceso(p).inicio, undefined);
 assert.equal(datosProceso(p).meses, null);
});
test('la cartera guardada ofrece enlaces directos y no afirma calma si falló la fuente', () => {
 const { FeedLocal } = require('../components/FeedLocal.tsx');
 const p = {radicado:'11001310301220259045600',datos:{alias:'Mi proceso'},resultado:{ok:false,fuente:'SAMAI'},novedades:[]};
 const html = renderToStaticMarkup(React.createElement(FeedLocal,{procesos:[p]}));
 assert.match(html,/No se pudo comprobar si hay novedades/);
 assert.match(html,/SAMAI/);
 assert.doesNotMatch(html,/Hoy no hay novedades en sus procesos/);
 assert.match(html,/href="\/proceso\/local\?radicado=11001310301220259045600"/);
 assert.match(html,/Fin sin estimar/);
});

test('el catálogo del despacho tiene ocho procesos reales sin tiempos inventados',()=>{
 const {procesosDemo}=require('../lib/demo-cuentas.ts');const procesos=procesosDemo('despacho-ejemplo');
 assert.ok(procesos.length>=8);assert.ok(procesos.every(p=>p.radicado.startsWith('170013103005')));
 assert.ok(procesos.every(p=>!p.resultado.demostracion&&!p.datos['fin estimado']));
});

test('barra móvil sin sesión ofrece Ingresar y Más sin rutas privadas', () => {
 const cargar = Module._load;
 Module._load = function(id, ...args) { return id === 'next/navigation' ? { usePathname: () => '/bandeja',useRouter:()=>({push:()=>{}}) } : cargar.call(this, id, ...args); };
 try {
  const { Navegacion } = require('../components/Navegacion.tsx');
  const html = renderToStaticMarkup(React.createElement(Navegacion));
  const barra = html.match(/<nav aria-label="Accesos de audiencia"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...barra.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ['/ingresar']);
  assert.match(barra, />Más</);
 } finally { Module._load = cargar; }
});

test('reprogramar y cancelar conserva UID y aumenta secuencia del calendario',()=>{
 const {construirIcs}=require('../components/BotonIcs.tsx');
 const e={id:'audiencia-ficticia',titulo:'Audiencia',descripcion:'Ejemplo',inicio:'2026-12-14T08:00:00-05:00'};
 const inicial=construirIcs([e]);const nueva=construirIcs([{...e,inicio:'2026-12-15T08:00:00-05:00',secuencia:1}]);
 assert.equal(inicial.match(/UID:.*/)[0],nueva.match(/UID:.*/)[0]);
 assert.match(nueva,/SEQUENCE:1/);
 assert.match(construirIcs([{...e,secuencia:2,cancelado:true}]),/STATUS:CANCELLED/);
});
