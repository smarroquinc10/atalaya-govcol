import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,f);
const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');
test('nota profesional: dos bloques en orden, sin afirmar verificaciones pendientes',()=>{
 const {NotaSirna}=require('../components/NotaSirna.tsx');
 const html=renderToStaticMarkup(React.createElement(NotaSirna,{abogado:{nombre:'Abogado de prueba'}}));
 assert.ok(html.indexOf('Verificación en SIRNA')>=0);
 assert.ok(html.indexOf('Verificación en SIRNA')<html.indexOf('Correo electrónico del abogado verificado'));
 assert.match(html,/popover="auto"/);assert.match(html,/No verificado/);assert.match(html,/Aún no se ha verificado/);
 assert.doesNotMatch(html,/Inscrito y vigente/);
});
