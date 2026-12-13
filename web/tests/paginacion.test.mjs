import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);

test('67 actuaciones en dos páginas; el fallo conserva 40 y señala consulta parcial',async()=>{
 const {completarPaginas}=require('../lib/paginacion-consulta.ts');
 const actions=Array.from({length:67},(_,i)=>({id:i,action_type:'Auto ficticio'}));
 const primera={found:true,total:67,total_pages:2,actions:actions.slice(0,40)};
 let pagina;
 const completa=await completarPaginas(primera,async n=>{pagina=n;return {...primera,actions:actions.slice(40)};});
 assert.equal(pagina,2);assert.equal(completa.actions.length,67);assert.equal(completa.parcial,false);
 const parcial=await completarPaginas(primera,async()=>{throw Error('Fallo simulado');});
 assert.equal(parcial.actions.length,40);assert.equal(parcial.parcial,true);
 const cpnu=await completarPaginas({...primera,total_pages:undefined,pagination:{total_pages:2,total:67}},async()=>({...primera,actions:actions.slice(40)}));
 assert.equal(cpnu.actions.length,67);
});

test('una página de otro expediente no se incorpora al historial',async()=>{
 const {completarPaginas}=require('../lib/paginacion-consulta.ts');
 const rad='11001310301220259045600';
 const r=await completarPaginas({found:true,registration_number:rad,total:2,total_pages:2,actions:[{id:1}]},async()=>({found:true,registration_number:'05001310500420249011200',actions:[{id:2}]}),rad);
 assert.equal(r.actions.length,1);assert.equal(r.parcial,true);
});
