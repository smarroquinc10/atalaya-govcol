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

test('el selector se identifica como Video de referencia sin incluir sus opciones', () => {
  const { PresentacionVideo } = require('../components/video/PresentacionVideo.tsx');
  const { load } = require('cheerio');
  const $ = load(render(React.createElement(PresentacionVideo)));
  const selector = $('.v-controles select').first();
  const id = selector.attr('aria-labelledby');
  const nombre = id ? $(`[id="${id}"]`).text() : selector.closest('label').text();
  assert.equal(nombre, 'Video de referencia');
  assert.deepEqual(selector.find('option').map((_, e) => $(e).attr('value')).get(), ['1', '2']);
});

test('las tarjetas del video usan expedientes ficticios y cifras rotuladas del guion', () => {
  const { BandejaVideo } = require('../components/video/BandejaVideo.tsx');
  const html = render(React.createElement(BandejaVideo));
  assert.match(html, /Mi bandeja/);
  assert.match(html, /11 para revisar/);
  assert.match(html, /Ejemplo ilustrativo/);
  assert.match(html, /Despacho Ficticio de Ejemplo 1/);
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

test('la bandeja muestra cifras, títulos y especialidades del segundo video', () => {
 const {BandejaVideo}=require('../components/video/BandejaVideo.tsx');
 const html=render(React.createElement(BandejaVideo));
 for(const texto of ['11 para revisar','Por revisar · 11','12 expedientes ficticios','2 actualizaciones','2026-12-12','Ejemplo · civil','familia','laboral','tutela'])assert.ok(html.includes(texto),texto);
 const {procesosVideo,filtrarVideo}=require('../lib/video.ts');
 const lista=procesosVideo();
 assert.equal(lista[0].radicado,'00000310300020259000100'); // FICTICIO
 assert.equal(filtrarVideo(lista,{buscar:'EJÉMPLO civil',hoy:false,noRevisados:false,especialidad:'',fuente:''}).length,6);
});

test('la ficha del guion conserva partes y metadatos con advertencia junto', () => {
 const {FichaVideo}=require('../components/video/FichaVideo.tsx');
 const html=render(React.createElement(FichaVideo));
 for(const texto of ['Marta Demo Salas','EPS Ficticia del Caribe','Partes ficticias de demostración','Tutela en salud, Cartagena','Acción de tutela','Constitucional (tutela)'])assert.ok(html.includes(texto),texto);
});
test('la fase de un expediente ficticio es estable al filtrar', () => {
 const {FaseVideo,faseVideo}=require('../components/video/FaseVideo.tsx');
 const {procesosVideo}=require('../lib/video.ts');const p=procesosVideo()[0];
 const a=render(React.createElement(FaseVideo,{radicado:p.radicado}));
 const b=render(React.createElement(FaseVideo,{radicado:p.radicado,filtrada:true}));
 assert.ok(a.includes(faseVideo(p.radicado).titulo));assert.ok(b.includes(faseVideo(p.radicado).titulo));
 assert.match(a,/expediente ficticio/);assert.ok(!a.includes('caso real'));
});

test('cinco tarjetas de portales bajo seis plataformas y contactos sin marcadores', () => {
 const {ProblemaVideo}=require('../components/video/PresentacionVideo.tsx');
 const {load}=require('cheerio');
 const $=load(render(React.createElement(ProblemaVideo)));
 assert.equal($('.v-portales article').length,5);
 assert.ok($.text().includes('6 plataformas'));
 const {Pie}=require('../components/Pie.tsx');
 assert.doesNotMatch(render(React.createElement(Pie)), /\[ENTIDAD|\[CORREO|\[TELÉFONO|\[DIRECCIÓN/);
});
test('documento y sello identifican la ficción dentro de la pieza', () => {
 const {DocumentoVideo}=require('../components/video/ModulosVideo.tsx');
 assert.match(render(React.createElement(DocumentoVideo)), /class="v-marca-ficticio">FICTICIO/);
 const {EstampadoVideo}=require('../components/video/FichaVideo.tsx');
 assert.match(render(React.createElement(EstampadoVideo)),/Ejemplo, no es constancia/);
});
test('fuentes distingue propuestas de consultas registradas', () => {
 const {EstadoFuentes}=require('../components/EstadoFuentes.tsx');
 const html=render(React.createElement(EstadoFuentes));
 for(const nombre of ['SIUGJ','SGDE','Correo']) assert.ok(html.includes(nombre),nombre);
 assert.match(html,/Sin conexión/);
 assert.match(html,/Sin consultas registradas/);
});

test('el sello del video conserva fuente, hora y huella con aviso inmediato', () => {
 const {SelloVideo}=require('../components/video/FichaVideo.tsx');
 const html=render(React.createElement(SelloVideo));
 for(const texto of ['Texto ilustrativo del video (no es una huella SHA-256)','76fa1be14951ac2c247b64161820a8cb5ff0d3863576e7ba1deb4f6b25b427926','11 dic. 2026 · 06:15','Abrir portal de CPNU','no certifica']) assert.ok(html.includes(texto),texto);
});

test('la presentación restituye las promesas con su aviso y el resultado visual de SIRNA', () => {
 const {CierreVideo}=require('../components/video/PresentacionVideo.tsx');
 const cierre=render(React.createElement(CierreVideo));
 assert.match(cierre,/Ningún plazo perdido/);assert.match(cierre,/no garantiza/);
 const {SirnaVideo}=require('../components/video/SirnaVideo.tsx');
 const sirna=render(React.createElement(SirnaVideo,{verificado:true}));
 assert.match(sirna,/Simulación · no se consultó SIRNA/);assert.match(sirna,/Abogado inscrito y vigente · Resultado simulado/);assert.match(sirna,/Sin consulta a SIRNA/);
});

test('la vista completa muestra todas las tomas, incluso con movimiento reducido', () => {
 const {ProblemaVideo,DoloresVideo}=require('../components/video/PresentacionVideo.tsx');
 const {load}=require('cheerio');
 const problema=load(render(React.createElement(ProblemaVideo,{completo:true})));
 for(const texto of ['20 correos sin leer','1.000 páginas','Diciembre 2026']) assert.equal(problema('h2,h3').filter((_,e)=>problema(e).text().includes(texto)).parents('[hidden]').length,0,texto);
 assert.equal(problema('[aria-label="Reloj de la presentación"]').length,1);
 const dolores=load(render(React.createElement(DoloresVideo,{completo:true})));
 assert.equal(dolores('[hidden]').length,0);
});

test('cada comprobación de producción corresponde a contenido renderizado de la presentación', () => {
 const {PresentacionVideo}=require('../components/video/PresentacionVideo.tsx');
 const {load}=require('cheerio');
 const $=load(render(React.createElement(PresentacionVideo,{completa:true})));
 const items=JSON.parse(fs.readFileSync(new URL('../../docs/implementacion/video-verificable.json',import.meta.url),'utf8'));
 const errores=[];
 const revision=JSON.parse(fs.readFileSync(new URL('./fixtures/video-revision-noche.json',import.meta.url),'utf8'));
 for(const original of items){
  const item={...original,texto:revision[original.id]??original.texto};
  const nodos=$(item.selector).filter((_,el)=>!$(el).closest('[hidden]').length);
  if(nodos.length<item.minimo) errores.push(`${item.id}: ${item.elemento}: ${nodos.length} < ${item.minimo}`);
  const coincidencias=nodos.filter((_,el)=>$(el).text().replace(/\s+/g,' ').includes(item.texto));
  if(!coincidencias.length)errores.push(`${item.id}: texto ${item.texto}`);
  if(item.aviso&&!coincidencias.find('.v-aviso').length)errores.push(`${item.id}: aviso`);
 }
 assert.deepEqual(errores,[]);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
});

test('ambos montajes de filtros conservan sus cuatro tarjetas y los estados del guion', () => {
 const {MontajesVideo}=require('../components/video/MontajesVideo.tsx');
 const {load}=require('cheerio');
 const $=load(render(React.createElement(MontajesVideo)));
 assert.equal($('[data-montaje="video1"] article').length,4);
 assert.equal($('[data-montaje="video2"] article').length,4);
 for(const texto of ['5 meses y 28 días','2026-06-10','10 meses y 25 días','Audiencia de pruebas','Sigue: Alegatos de conclusión','Vencido','Hoy'])assert.ok($.text().includes(texto),texto);
});

test('la versión uno conserva su bandeja y la dos usa sus propios tiempos', () => {
 const {BandejaVideo}=require('../components/video/BandejaVideo.tsx');
 const html=render(React.createElement(BandejaVideo,{version:1}));
 for(const texto of ['00000 31 03 000 2025 90003 00','00000 31 03 000 2025 90005 00','5 meses y 28 días','10 meses y 25 días'])assert.ok(html.includes(texto),texto);
 const {escenaEn}=require('../lib/video.ts');
 assert.equal(escenaEn(53,2).id,'etapas');
 assert.equal(escenaEn(53,1).id,'documento');
 assert.equal(escenaEn(75,2).id,'sirna');
 assert.equal(escenaEn(75,1).id,'perfiles');
});
