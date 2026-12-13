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
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const React = require('react');
const { renderToStaticMarkup: render } = require('react-dom/server');

test('las tarjetas del video muestran el catálogo real y separan los indicadores ilustrativos', () => {
  const { BandejaVideo } = require('../components/video/BandejaVideo.tsx');
  const html = render(React.createElement(BandejaVideo));
  assert.match(html, /Mi bandeja/);
  assert.match(html, /82 para revisar/);
  assert.match(html, /Ejemplo ilustrativo/);
  assert.match(html, /Juzgado 005 Civil del Circuito de Manizales/);
  assert.doesNotMatch(html, /Marta Demo|EPS Ficticia/);
  for (const texto of ['No revisados', 'Especialidad', 'Fuente', '06:15', 'Cambió hoy']) assert.ok(html.includes(texto), texto);
});
test('el semáforo mantiene sincronizados días, luz y aviso sin calcular un término oficial', () => {
  const { estadoSemaforo } = require('../lib/video.ts');
  assert.deepEqual([20, 7, 5, 2].map(n => estadoSemaforo(n).color), ['verde', 'verde', 'amarillo', 'rojo']);
  const { SemaforoVideo } = require('../components/video/ModulosVideo.tsx');
  const html = render(React.createElement(SemaforoVideo, { dias: 2 }));
  assert.match(html, /data-color="rojo"/);
  assert.match(html, /Vence pronto/);
  assert.match(html, /No es un cómputo oficial/);
});
test('SIRNA es una simulación validada, no concede acceso ni verifica un correo real', () => {
  const { verificarSirnaIlustrativo } = require('../lib/video.ts');
  assert.equal(verificarSirnaIlustrativo(' abogado1@example.com ', '00000310300020259000100'), 'vigente');
  assert.equal(verificarSirnaIlustrativo('otro@example.com', '00000310300020259000100'), 'no_figura');
  assert.equal(verificarSirnaIlustrativo('abogado1@example.com', 'invalido'), 'invalido');
  const { SirnaVideo } = require('../components/video/SirnaVideo.tsx');
  const html = render(React.createElement(SirnaVideo));
  assert.match(html, /Verificar correo entrante/);
  assert.match(html, /Simulación · Integración propuesta con SIRNA/);
  assert.doesNotMatch(html, /✓ Verificado por SIRNA/);
});
test('el visor reproduce el auto y sus tres anexos con aviso al lado', () => {
  const { DocumentoVideo } = require('../components/video/ModulosVideo.tsx');
  const html = render(React.createElement(DocumentoVideo));
  for (const texto of ['Auto que fija fecha de audiencia', '22 de enero de 2027', 'Anexo 1', 'Anexo 2', 'Anexo 3', 'Documento ficticio de demostración', 'No es una notificación oficial']) assert.ok(html.includes(texto), texto);
});
test('la secuencia cubre las 17 escenas y termina a los 89 segundos', () => {
  const { ESCENAS, escenaEn } = require('../lib/video.ts');
  assert.equal(ESCENAS.length, 17);
  assert.equal(escenaEn(34).id, 'registro');
  assert.equal(escenaEn(57).id, 'semaforo');
  assert.equal(escenaEn(88).id, 'cierre');
  assert.equal(ESCENAS.at(-1).fin, 89);
});
test('filtros ilustrativos combinables conservan radicados y textos de fuente', () => {
  const { procesosVideo, filtrarVideo } = require('../lib/video.ts');
  const lista = procesosVideo();
  assert.ok(lista.length >= 4);
  assert.ok(lista.every(p => /^\d{23}$/.test(p.radicado)));
  assert.equal(filtrarVideo(lista, { buscar: lista[0].radicado, hoy: false, noRevisados: false, especialidad: '', fuente: '' }).length, 1);
  assert.ok(filtrarVideo(lista, { buscar: '', hoy: true, noRevisados: true, especialidad: '', fuente: '' }).every(p => p.cambio && !p.revisado));
});
test('el relato renderiza las 17 escenas en orden y las cifras siempre incluyen aviso', () => {
  const { PresentacionVideo } = require('../components/video/PresentacionVideo.tsx');
  const html = render(React.createElement(PresentacionVideo));
  assert.deepEqual([...html.matchAll(/data-escena="(\d+)"/g)].map(m => Number(m[1])), Array.from({length:17},(_,i)=>i+1));
  for (const texto of ['1.000 procesos','Ningún plazo perdido.','Proceso reservado','Ciudadano','Entidad','Juzgado','Público, sin cuenta']) assert.ok(html.includes(texto),texto);
  assert.doesNotMatch(html, /\bIA\b|inteligencia artificial|[«»]/i);
});
test('las tarjetas conservan las fases literales como ejemplos, sin atribuírselas al caso real', () => {
  const { FaseVideo } = require('../components/video/FaseVideo.tsx');
  const inicial = render(React.createElement(FaseVideo,{indice:0}));
  assert.match(inicial,/Fase 6 de 8: Audiencia de instrucción y juzgamiento/);
  assert.match(inicial,/no corresponden al caso real/);
  const vencida = render(React.createElement(FaseVideo,{indice:2,filtrada:true}));
  assert.match(vencida,/data-color="vencido"/);
  assert.match(vencida,/8 sin revisar/);
});
