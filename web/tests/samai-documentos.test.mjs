import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('el listado público conserva 85 nombres sin ejecutar postback',()=>{
 const {documentosSamai}=require('../lib/samai-documentos.ts');
 const html='<p>Cantidad Documentos: 85 para el Nivel de Acceso PUBLICO</p>'+Array.from({length:85},(_,i)=>`<div><a id="DocumentoProcesoRepeater_${i}_DocumentoLinkButton" href="javascript:__doPostBack()">Auto ficticio ${i}</a><span>2026-12-07</span></div>`).join('');
 const url='https://samai.consejodeestado.gov.co/PaginasTransversales/DocumentosExpediente.aspx';
 const r=documentosSamai(html,url);
 assert.equal(r.length,85);assert.equal(r[0].nombre,'Auto ficticio 0');assert.equal(r[0].url,url);
 assert.equal(r[0].fecha,'2026-12-07');
});
