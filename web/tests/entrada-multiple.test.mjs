import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const r=i=>`0000000000002099${String(90001+i).padStart(5,'0')}00`;
test('separadores, duplicados y validación por renglón',()=>{
 const {leerEntrada}=require('../lib/consulta-multiple.ts');
 const filas=leerEntrada(`${r(0)}\t${r(1)}\n${r(2)},${r(3)};malo\n${r(0)}`);
 assert.equal(filas.filter(f=>f.estado==='valida').length,4);
 assert.equal(filas[4].estado,'error');assert.equal(filas[5].estado,'repetida');
});
test('tanda limitada a veinte, tres simultáneas y continuación sin repetir',async()=>{
 const {consultarTanda}=require('../lib/consulta-multiple.ts');
 let activos=0,maximo=0;const vistos=[];
 const consultar=async radicado=>{activos++;maximo=Math.max(maximo,activos);vistos.push(radicado);await new Promise(r=>setTimeout(r,2));activos--;return {ok:true,radicado};};
 const resultado=await consultarTanda(Array.from({length:23},(_,i)=>r(i)),consultar,()=>{});
 assert.equal(vistos.length,20);assert.equal(maximo,3);assert.equal(resultado.pendientes.length,3);
 await consultarTanda(resultado.pendientes,consultar,()=>{});assert.equal(new Set(vistos).size,23);
});
test('Excel sin plantilla ignora columnas privadas y rechaza números imprecisos',()=>{
 const XLSX=require('xlsx');const {leerExcelConsulta}=require('../lib/consulta-multiple.ts');
 const libro=XLSX.utils.book_new();XLSX.utils.book_append_sheet(libro,XLSX.utils.aoa_to_sheet([['radicado','responsable (correo)'],[r(0),'invalido'],[123,''],['mal','']]));
 const filas=leerExcelConsulta(XLSX.write(libro,{type:'array',bookType:'xlsx'}));
 assert.equal(filas[0].estado,'valida');assert.deepEqual(Object.keys(filas[0].datos),['radicado']);assert.equal(filas.filter(f=>f.estado==='error').length,2);
});

test('subir un Excel inicia la tanda válida y conserva el resto para continuar',async()=>{
 const XLSX=require('xlsx');const {leerExcelConsulta,consultarTanda}=require('../lib/consulta-multiple.ts');
 const libro=XLSX.utils.book_new();XLSX.utils.book_append_sheet(libro,XLSX.utils.aoa_to_sheet([['etiqueta','radicado'],...Array.from({length:23},(_,i)=>['',r(i)]),['','incorrecto']]));
 const filas=leerExcelConsulta(XLSX.write(libro,{type:'array',bookType:'xlsx'}));
 const llamados=[];const estados=[];
 const resto=await consultarTanda(filas.filter(f=>f.estado==='valida').map(f=>f.radicado),async radicado=>{llamados.push(radicado);return {ok:true,radicado};},(r,e)=>estados.push([r,e]));
 assert.equal(llamados.length,20);assert.equal(resto.pendientes.length,3);
 assert.equal(filas.filter(f=>f.estado==='error').length,1);
 assert.equal(estados.filter(([,e])=>e==='Consultado').length,20);
});

test('sin encabezado toma la primera columna válida y CSV conserva 23 dígitos',()=>{
 const XLSX=require('xlsx');const {leerExcelConsulta}=require('../lib/consulta-multiple.ts');
 const libro=XLSX.utils.book_new();XLSX.utils.book_append_sheet(libro,XLSX.utils.aoa_to_sheet([['etiqueta',r(0),r(1)],['otra',r(2),r(3)]]));
 assert.deepEqual(leerExcelConsulta(XLSX.write(libro,{type:'array',bookType:'xlsx'})).map(f=>f.radicado),[r(0),r(2)]);
 const bytes=new TextEncoder().encode('radicado\n'+r(0)+'\n'+r(1));
 assert.equal(leerExcelConsulta(bytes.buffer,true).filter(f=>f.estado==='valida').length,2);
});
