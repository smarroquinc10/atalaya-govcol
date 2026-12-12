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
test('una novedad con cero, uno y varios anexos aparece íntegra en bandeja y ficha', () => {
  const { NovedadGuardada } = require('../components/CarteraLocal.tsx');
  for (const cantidad of [0,1,3]) for (const contexto of ['bandeja','ficha']) {
    const anexos = Array.from({length:cantidad}, (_,i) => ({nombre:`Auto ficticio ${i}`,url:`https://example.com/auto-${i}.pdf`,lectura:'No se pudo leer'}));
    const html = renderToStaticMarkup(React.createElement(NovedadGuardada, {contexto,radicado:'11001310301220259045600',n:{id:'n',tipo:'Fijación estado',fecha:'2026-12-11',fuente:'Publicaciones Procesales',enlace:'https://publicacionesprocesales.ramajudicial.gov.co/',anexos,leida:false}}));
    assert.match(html,/Fijación estado/); assert.match(html,/No leída/);
    assert.equal((html.match(/Ver anexo \(PDF\)/g)||[]).length,cantidad);
    for (const a of anexos) assert.ok(html.includes(a.url));
    if (cantidad) assert.match(html,/Anexo disponible en la fuente oficial/);
  }
});
test('guardar dos veces es idempotente y un anexo nuevo reabre la novedad', () => {
  const { unirCartera } = require('../lib/cartera.ts');
  const p = {radicado:'11001310301220259045600',datos:{},novedades:[{id:'n',leida:false,anexos:[]}]};
  const primera = unirCartera([], [p]);
  primera[0].novedades[0].leida = true;
  assert.equal(unirCartera(primera,[p]).length,1);
  assert.equal(unirCartera(primera,[p])[0].novedades[0].leida,true);
  const segunda = unirCartera(primera,[{...p,novedades:[{id:'n',anexos:[{url:'https://example.com/nuevo.pdf'}]}]}]);
  assert.equal(segunda[0].novedades[0].leida,false);
  assert.equal(segunda[0].novedades[0].anexos.length,1);
});
test('documentos CPNU no inventan un PDF; SAMAI muestra todos sus adjuntos', () => {
  const { DocumentosConsulta } = require('../components/DocumentosConsulta.tsx');
  const props = {radicado:'11001310301220259045600',a:{conDocumentos:true,fecha:'2026-12-11'}};
  const cpnu = renderToStaticMarkup(React.createElement(DocumentosConsulta,props));
  assert.match(cpnu,/Tiene documento/); assert.match(cpnu,/Ver el auto en la Consulta de Procesos/);
  const samai = renderToStaticMarkup(React.createElement(DocumentosConsulta,{...props,fuente:'SAMAI',a:{...props.a,anexos:[{nombre:'Auto ficticio',url:'https://example.com/auto.pdf'}]}}));
  assert.match(samai,/Ver auto \(PDF\)/);
  const sin = renderToStaticMarkup(React.createElement(DocumentosConsulta,{...props,a:{conDocumentos:false}}));
  assert.doesNotMatch(sin,/Tiene documento|Ver el auto en/);
});
