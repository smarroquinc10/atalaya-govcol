import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('NFC, claves ordenadas, cadena y consulta pública del sello',()=>{
 const {canonico,crearRegistroSellos}=require('../lib/sellos-servidor.ts');
 assert.equal(canonico({b:'cafe\u0301',a:'  Auto\n de trámite '}),canonico({a:'Auto de trámite',b:'café'}));
 const r=crearRegistroSellos(':memory:');
 const primero=r.capturar('proceso-ficticio',{tipo:'Auto'},'CPNU','https://consultaprocesos.ramajudicial.gov.co/','2026-12-12T12:00:00Z');
 const segundo=r.capturar('proceso-ficticio',{tipo:'Sentencia'},'CPNU','https://consultaprocesos.ramajudicial.gov.co/','2026-12-12T12:01:00Z');
 assert.equal(segundo.anterior,primero.huella);
 assert.equal(r.buscar(primero.huella).capturado,'2026-12-12T12:00:00Z');
 assert.equal(r.buscar('0'.repeat(64)),null);r.cerrar();
});

test('los anexos y las audiencias tienen sellos separados en la misma cadena',()=>{
 const {sellarColeccion,crearRegistroSellos}=require('../lib/sellos-servidor.ts');
 const r=crearRegistroSellos(':memory:');
 const datos=sellarColeccion([{tipo:'anexo',nombre:'Auto ficticio.pdf'},{tipo:'audiencia',fecha:'2026-12-12'}],()=>({proceso:'proceso-ficticio',fuente:'Fuente pública',url:'https://ramajudicial.gov.co/'}),r);
 assert.equal(datos[1].sello.anterior,datos[0].sello.huella);assert.match(datos[0].sello.contenido,/Auto ficticio/);r.cerrar();
});
