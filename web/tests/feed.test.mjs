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
test('la entrada presenta Hoy, procesos enlazados y resumen después de los procesos', () => {
 const Bandeja = require('../app/bandeja/page.tsx').default;
 const html = renderToStaticMarkup(React.createElement(Bandeja));
 assert.match(html,/>Hoy</);
 assert.match(html,/Mis procesos/);
 assert.match(html,/Resumen de mi cartera/);
 assert.ok(html.indexOf('Mis procesos') < html.indexOf('Resumen de mi cartera'));
 assert.match(html,/href="\/proceso\/[^"#]+#a-/);
 assert.match(html,/Fin estimado de demostración/);
});

test('Hoy usa la fecha de consulta y no inventa inicio ni duración', () => {
 const { novedadesHoy, datosProceso } = require('../lib/feed.ts');
 const { PROCESOS } = require('../data/demo.ts');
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

test('la semilla muestra inicio, fase, duración, fin ilustrativo y cuatro colores', () => {
 const { FeedLocal } = require('../components/FeedLocal.tsx');
 const { procesosDemo } = require('../lib/demo-cuentas.ts');
 const procesos = procesosDemo('abogado-demo-1');
 const html = renderToStaticMarkup(React.createElement(FeedLocal,{procesos}));
 assert.doesNotMatch(html,/Fase actual: sin informar|Inicio: fecha de radicación sin informar|Duración sin datos/);
 assert.match(html,/Fin estimado de demostración/);
 assert.match(html,/Por verificar con la norma/);
 for (const color of ['verde','amarillo','rojo','vencido']) assert.ok(html.includes(`data-tono="${color}"`), color);
});


test('barra móvil conserva Bandeja, Términos, Agenda y Más', () => {
 const cargar = Module._load;
 Module._load = function(id, ...args) { return id === 'next/navigation' ? { usePathname: () => '/bandeja' } : cargar.call(this, id, ...args); };
 try {
  const { Navegacion } = require('../components/Navegacion.tsx');
  const html = renderToStaticMarkup(React.createElement(Navegacion));
  const barra = html.match(/<nav aria-label="Accesos de audiencia"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...barra.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ['/bandeja', '/terminos', '/agenda']);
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
