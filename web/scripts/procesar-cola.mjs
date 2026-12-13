// Trabajador de un servidor con disco persistente. No se ejecuta durante build.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {colaConfigurada,ejecutarCola}=require('../lib/cola-configurada.ts');
const cola=colaConfigurada();let detenida=false;
process.on('SIGINT',()=>{detenida=true;});process.on('SIGTERM',()=>{detenida=true;});
try {while(!detenida){for(const id of cola.lotes())await ejecutarCola(id);if(process.argv.includes('--una-vez'))break;await new Promise(r=>setTimeout(r,5000));}}finally{cola.cerrar();}
