import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

test('descubrir el modo de consulta no abre una cola ausente ni genera un 503',async()=>{
 for(const disponible of [false,true]){
  let aperturas=0;const exports={};
  const dependencias=id=>id.endsWith('cola-configurada')?{
   colaDisponible:()=>disponible,
   colaConfigurada:()=>{aperturas++;throw Error('No debe abrir la base');},
  }:id==='node:crypto'?{createHash:()=>({update:()=>({digest:()=> 'sesion'})})}:{};
  const codigo=ts.transpileModule(fs.readFileSync('app/api/consulta/cola/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  vm.runInNewContext(codigo,{exports,require:dependencias,Response,URL});
  assert.equal((await exports.GET(new Request('http://localhost/api/consulta/cola?capacidades=1'))).status,401);
  const respuesta=await exports.GET(new Request('http://localhost/api/consulta/cola?capacidades=1',{headers:{'x-cola-token':'00000000-0000-4000-8000-000000000001'}}));
  assert.equal(respuesta.status,200);assert.deepEqual(await respuesta.json(),{disponible});
  assert.equal(aperturas,0);assert.equal(respuesta.headers.get('cache-control'),'no-store');
 }
});
