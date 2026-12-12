import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require = createRequire(import.meta.url);
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const cargar = () => require('../lib/carga.ts');
const rad = '11001310301220259045600';
test('valida todas las filas, conserva errores y no duplica consultas', () => {
  const { validarFilas } = cargar();
  const filas = validarFilas([{radicado:rad}, {radicado:'11001-31-03-012-2025-90456-00'}, {radicado:''}, {radicado:rad+'x'}, {radicado:11001310301220259045600}]);
  assert.deepEqual(filas.map(f => f.estado), ['valida', 'repetida', 'vacia', 'error', 'error']);
});
test('rechaza fecha imposible, correo inválido, tipo desconocido y días negativos', () => {
  const { validarFilas } = cargar();
  for (const extra of [{'fecha de notificación':'2026-02-30'}, {'responsable (correo)':'incorrecto'}, {'tipo de proceso':'desconocido'}, {'días del término':'-1'}]) {
    assert.equal(validarFilas([{radicado:rad,...extra}])[0].estado, 'error');
  }
});
test('una cola de cientos de filas conserva las pendientes al consultar una tanda', () => {
  const { siguienteTanda } = cargar();
  const filas = Array.from({length:300}, (_,i) => ({ fila:i+1, estado:'valida', radicado:String(i) }));
  const hechas = new Set(filas.slice(0,12).map(f=>f.radicado));
  assert.equal(siguienteTanda(filas, hechas, 20).length,20);
  assert.equal(siguienteTanda(filas, hechas, 20)[0].fila,13);
  assert.equal(filas.length,300);
});
test('plantilla Excel conserva 23 dígitos como texto y metadatos al volver a importar', () => {
  const { plantilla, leerArchivo, crearLibro } = cargar();
  const XLSX = require('xlsx');
  const bytes = XLSX.write(crearLibro(plantilla()), {type:'buffer',bookType:'xlsx'});
  const filas = leerArchivo(bytes);
  assert.equal(filas[0].radicado, rad);
  assert.equal(filas[0].estado,'valida');
  assert.equal(filas[0].datos['responsable (correo)'],'abogada.ficticia@example.com');
});
test('CSV conserva ceros iniciales; Excel numérico no se acepta por pérdida de precisión', () => {
  const { leerArchivo } = cargar();
  const filas = leerArchivo(Buffer.from('radicado,alias\n00000000000020990000100,Ejemplo ficticio'), true);
  assert.equal(filas[0].radicado,'00000000000020990000100');
  assert.equal(filas[0].estado,'valida');
});
test('acepta XLS y fechas Excel formateadas sin convertir el radicado en número',()=>{
  const { leerArchivo }=cargar(); const XLSX=require('xlsx');
  const hoja=XLSX.utils.aoa_to_sheet([['radicado','fecha de notificación'],[rad,new Date(2026,11,11)]],{dateNF:'yyyy-mm-dd'});
  const libro=XLSX.utils.book_new();XLSX.utils.book_append_sheet(libro,hoja,'Procesos');
  for(const bookType of ['xls','xlsx']) {
    const filas=leerArchivo(XLSX.write(libro,{type:'buffer',bookType}));
    assert.equal(filas[0].estado,'valida');assert.equal(filas[0].datos['fecha de notificación'],'2026-12-11');
  }
});
