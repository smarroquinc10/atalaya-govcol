import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('la solicitud prepara el correo del abogado sin enviar ni afirmar verificación',()=>{
 const {prepararSolicitud}=require('../lib/solicitud-acceso.ts');
 const datos={nombre:'Persona ficticia',tarjeta:'FICTICIA-1',radicado:'00000000000020999000100',destino:'despacho@example.com',participacion:'Apoderado de la parte demandante',confirmado:true};
 const r=prepararSolicitud(datos,true);
 assert.match(r.enlace,/^mailto:despacho@example.com\?subject=/);
 assert.match(decodeURIComponent(r.enlace),/00000000000020999000100/);
 assert.match(r.cuerpo,/correo registrado en SIRNA/);
 assert.doesNotMatch(r.cuerpo,/identidad verificada|acceso concedido/i);
 for(const cambio of [{confirmado:false},{destino:'persona@example.org'},{nombre:'Persona\nBcc: otra'},{radicado:'123'},{tarjeta:''}])assert.throws(()=>prepararSolicitud({...datos,...cambio},true));
 assert.throws(()=>prepararSolicitud(datos,false));
});
