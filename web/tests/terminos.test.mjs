import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require = createRequire(import.meta.url);
test('dos días hábiles conservan Atención y el video su escala ilustrativa',()=>{
 const {calcular,estado}=require('../lib/terminos.ts');
 const {estadoSemaforo}=require('../lib/video.ts');
 const plazo=calcular({notificacion:'2026-12-11',dias:2});
 assert.equal(plazo.vencimiento,'2026-12-15');
 assert.equal(estado(plazo.vencimiento,'2026-12-11'),'amarillo');
 assert.equal(estadoSemaforo(2).color,'rojo');
});
test('historial de la fuente caída coincide con el reintento anunciado', () => {
  const { FUENTES, REINTENTOS_DEMO } = require('../data/demo.ts');
  const fuente = FUENTES.find(f => f.estado === 'fallo');
  assert.equal(fuente.ultimoIntento.slice(11,16), REINTENTOS_DEMO.historial.at(-1).hora);
  assert.deepEqual(fuente.intentos.map(v => v.slice(11,16)), REINTENTOS_DEMO.historial.map(v => v.hora));
});
test('seis ejemplos cubren los cinco estados con la escala del video', () => {
  const { TERMINOS } = require('./fixtures/demo-historico.ts');
  const { calcular, estado } = require('../lib/terminos.ts');
  assert.equal(TERMINOS.length, 6);
  const estados = TERMINOS.map(t => estado(calcular(t).vencimiento, '2026-12-11', t.confirmado, t));
  assert.equal(new Set(estados).size, 5);
  assert.equal(estados.filter(e => e === 'amarillo').length, 2);
  assert.equal(estados.filter(e => e === 'rojo').length, 1);
});
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('calcula, explica el acuerdo y comparte los cinco estados', () => {
  const { calcular, estado } = require('../lib/terminos.ts');
  const r = calcular({notificacion:'2026-11-12',dias:2});
  assert.equal(r.vencimiento,'2026-11-19');
  assert.equal(r.detalle.filter(d => !d.cuenta && d.motivo.includes('PCSJA26-12615')).length,5);
  assert.equal(calcular({notificacion:'2026-12-18',dias:1}).vencimiento,'2027-01-12');
  assert.equal(calcular({notificacion:'2026-12-18',dias:3,tipo:'calendario'}).vencimiento,'2026-12-21');
  for (const [fecha,e] of [['2026-12-10','vencido'],['2026-12-11','rojo'],['2026-12-14','rojo'],['2026-12-15','amarillo'],['2026-12-18','amarillo'],['2027-01-12','verde']]) assert.equal(estado(fecha,'2026-12-11'),e);
  assert.equal(estado('2026-12-14','2026-12-11',false),'gris');
  assert.throws(() => calcular({notificacion:'2026-02-30',dias:1}));
});
test('radicado civil con especialidad 03 se dirige exclusivamente a Rama Judicial', async () => {
  const { crearServicioConsulta } = require('../lib/consulta-servidor.ts');
  const urls=[];
  const s=crearServicioConsulta({clave:'ficticia',limiteLote:20}, {reservar:async()=>true,fetch:async(u)=>{urls.push(u);return Response.json({data:{found:false}});}});
  const r=await s.individual(new Request('https://example.com/api/consulta',{method:'POST',headers:{origin:'https://example.com'},body:JSON.stringify({radicado:'11001.31.03.012.2025.90456.00'})}));
  assert.equal(r.status,200); assert.equal(urls.length,1); assert.match(urls[0],/rama-judicial/); assert.ok(urls.every(u=>!u.includes('samai')));
});
test('formatea progresivamente y busca sin tildes ni separadores', () => {
  const { formatoEntrada, fuenteRadicado, coincideBusqueda }=require('../lib/radicado.ts');
  assert.equal(formatoEntrada('11001-31.03 01220259045600'),'11001\u200931\u200903\u2009012\u20092025\u200990456\u200900');
  assert.equal(fuenteRadicado('11001310301220259045600'),'Rama Judicial');
  assert.equal(fuenteRadicado('76001333300720259007800'),'SAMAI');
  assert.ok(coincideBusqueda('bogota', ['Juzgado de Bogotá']));
  assert.ok(coincideBusqueda('11001-31', ['11001310301220259045600']));
});

test('alarmas hábiles cruzan vacancia y suspensiones y el calendario las conserva', () => {
  require.extensions['.tsx'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,f);
  const { antesHabiles } = require('../lib/terminos.ts');
  const { construirIcs } = require('../components/BotonIcs.tsx');
  const alarmas = [3,1].map(n => `${antesHabiles('2027-01-12', n)}T09:00:00-05:00`);
  assert.deepEqual(alarmas, ['2026-12-16T09:00:00-05:00','2026-12-18T09:00:00-05:00']);
  const ics = construirIcs([{id:'ficticio',titulo:'Aviso ficticio',descripcion:'Cálculo de apoyo',dia:'2027-01-12',alarmas}]);
  assert.equal(ics.match(/BEGIN:VALARM/g).length, 2);
  assert.ok(ics.includes('TRIGGER;VALUE=DATE-TIME:20261216T140000Z'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270112'));
});

test('almacenamiento rechaza reglas de tipos inválidos', () => {
  const { parsearTerminos } = require('../lib/terminos.ts');
  const { TERMINOS } = require('./fixtures/demo-historico.ts');
  assert.throws(() => parsearTerminos(JSON.stringify([{...TERMINOS[0], vacancia:'false'}])));
  assert.throws(() => parsearTerminos(JSON.stringify([{...TERMINOS[0], suspensiones:{}}])));
});
