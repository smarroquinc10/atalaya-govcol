import {beforeEach} from 'node:test';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
// Sin aislamiento, los adaptadores de TypeScript y los navegadores simulados
// son globales. Restablezca las fronteras antes de cada prueba.
beforeEach(()=>{
 delete globalThis.window;delete globalThis.localStorage;
 for(const extension of ['.ts','.tsx'])require.extensions[extension]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
});
