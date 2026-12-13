import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
async function politica(entorno){
 const exports={};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('next.config.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,process:{env:{NODE_ENV:entorno}}});
 const reglas=await exports.default.headers();
 return reglas.flatMap(r=>r.headers).find(h=>h.key==='Content-Security-Policy').value;
}
test('React puede depurar en desarrollo y producción conserva la prohibición de eval',async()=>{
 assert.match(await politica('development'),/script-src[^;]*'unsafe-eval'/);
 assert.doesNotMatch(await politica('production'),/'unsafe-eval'/);
});
