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
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { jsx:ts.JsxEmit.ReactJSX, module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022 } }).outputText, filename);
const proceso = (numero, fin, fecha='2026-12-01') => ({
  radicado:`00000310300020259000${numero}00`, // FICTICIO
  datos:{alias:`Proceso ${numero}`, 'tipo de proceso':'civil'}, novedades:[],
  resultado:{ok:true, codigoDespacho:'000003103000', fuente:'CPNU', actuaciones:[{fecha,tipo:'Auto admite demanda',finTermino:fin,orden:1,conDocumentos:false}]},
});
test('Resumen prioriza los cinco estados y cuenta días hábiles excluyendo el festivo', () => {
  const { calcularResumen } = require('../lib/resumen.ts');
  const r = calcularResumen([proceso(5),proceso(4,'2026-12-18'),proceso(3,'2026-12-11'),proceso(2,'2026-12-09'),proceso(1,'2026-12-04')], '2026-12-07');
  assert.deepEqual(r.filas.map(f=>f.tono),['vencido','rojo','amarillo','verde','gris']);
  assert.equal(r.filas[1].habiles,1); // El 8 de diciembre es festivo.
  assert.equal(r.filas[0].habiles,0);
  assert.equal(r.filas[1].sinMovimiento,6);
  assert.equal(r.filas[1].fase.dias,6);
  assert.equal(r.total,5);
  assert.deepEqual(r.tipos,[['civil',5]]);
});
test('Resumen excluye reservados y fechas inválidas, cuenta novedades y audiencias de siete días', () => {
  const { calcularResumen } = require('../lib/resumen.ts');
  const p=proceso(1,undefined,'2026-08-01');
  p.novedades=[{id:'a',fecha:'2026-12-07',revisada:false,fuente:'SAMAI'}, {id:'b',fecha:'2026-12-07',revisada:false,fuente:'SAMAI',estadoPublicacion:'ya_no_publicada'}];
  p.resultado.actuaciones.push(...['2026-12-07','2026-12-13','2026-12-14','inválida'].map(fecha=>({fechaEvento:fecha,tipoEvento:'Audiencia'})));
  const r=calcularResumen([p,proceso(2,undefined,'2026-02-30'),{...proceso(3),resultado:{reservado:true}}], '2026-12-07');
  assert.equal(r.total,2);
  assert.equal(r.hoy,1);
  assert.equal(r.noRevisados,1);
  assert.equal(r.audiencias.length,2);
  assert.equal(r.filas.find(f=>f.proceso.radicado===p.radicado).sinMovimiento,0);
  assert.equal(r.filas.find(f=>f.proceso.radicado!==p.radicado).sinMovimiento,null);
  assert.equal(calcularResumen([proceso(1,undefined,'2026-08-01')],'2026-12-07').sin90,1);
  assert.equal(calcularResumen([], '2026-12-07').total,0);
});
test('Resumen presenta gráficos accesibles, prioridades y tiempos sin valores inválidos',()=>{
  const React=require('react');
  const {renderToStaticMarkup}=require('react-dom/server');
  const {PanelResumen}=require('../components/PanelResumen.tsx');
  const html=renderToStaticMarkup(React.createElement(PanelResumen,{procesos:[proceso(1,'2026-12-09')],hoy:'2026-12-07'}));
  for(const texto of ['Procesos por tipo','Procesos por fuente','Qué atender primero','Atienda este primero','Días hábiles','última actuación','fase actual','Próximas audiencias','Cálculo según datos registrados; confirme en el expediente'])assert.ok(html.includes(texto),texto);
  assert.equal((html.match(/<svg /g)||[]).length,1);
  assert.equal((html.match(/<desc /g)||[]).length,1);
  assert.ok((html.match(/<table/g)||[]).length>=2);
  assert.doesNotMatch(html,/NaN|undefined/);
});
test('Resumen no calcula un vencimiento con fecha imposible y conserva el inicio real de la fase',()=>{
  const {calcularResumen}=require('../lib/resumen.ts');
  const p=proceso(1,'2026-02-30');
  p.resultado.actuaciones.push({fecha:'2026-12-04',tipo:'Auto admite demanda'});
  const r=calcularResumen([p],'2026-12-07');
  assert.equal(r.filas[0].habiles,null);
  assert.equal(r.filas[0].fase.inicio,'2026-12-01');
  assert.equal(r.filas[0].fase.dias,6);
});
test('Resumen respeta la entidad, la dependencia y el despacho de la cuenta activa',()=>{
  const {alcanceResumen}=require('../lib/resumen.ts');
  const cuenta={id:'admin',rol:'entidad_admin',organizacionId:'entidad'};
  const entidad={id:'entidad',administrador:'admin',asignaciones:[{dependenciaId:'uno',proceso:proceso(1)},{dependenciaId:'dos',proceso:proceso(2)}]};
  assert.deepEqual(alcanceResumen([],cuenta,[entidad],'uno').map(p=>p.datos.alias),['Proceso 1']);
  assert.equal(alcanceResumen([],{...cuenta,id:'otro'},[entidad]).length,0);
  assert.equal(alcanceResumen([proceso(1)],{rol:'despacho_judicial',codigoDespacho:'000003103000'},[]).length,1); // FICTICIO
  assert.equal(alcanceResumen([proceso(1)],{rol:'despacho_judicial'},[]).length,0);
  assert.equal(alcanceResumen([proceso(1)],null,[]).length,0);
});
