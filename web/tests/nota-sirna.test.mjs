import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const Module=require('node:module');
const resolver=Module._resolveFilename;
Module._resolveFilename=function(id,...args){return resolver.call(this,id.startsWith('@/')?path.resolve(id.slice(2)):id,...args);};
for(const ext of ['.ts','.tsx']) require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,f);
const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');

test('semáforo de ficha: tres luces, radicado real y días por confirmar sin inventar un cómputo',()=>{
 const {SemaforoProceso}=require('../components/SemaforoPlazo.tsx');
 const html=renderToStaticMarkup(React.createElement(SemaforoProceso,{proceso:{radicado:'17001310300520200000100',datos:{alias:'Proceso consultado'},novedades:[]},hoy:'2026-12-13'})); // FICTICIO
 assert.match(html,/Días por confirmar/);
 assert.match(html,/Proceso consultado/);
 assert.equal((html.match(/class="plazo-luz /g)??[]).length,3);
 assert.doesNotMatch(html,/data-encendida="true"/);
 assert.match(html,/Sin confirmar/);
 assert.match(html,/confirme el término en el expediente/);
});
test('nota profesional: dos bloques en orden, sin afirmar verificaciones pendientes',()=>{
 const {NotaSirna}=require('../components/NotaSirna.tsx');
 const html=renderToStaticMarkup(React.createElement(NotaSirna,{abogado:{nombre:'Abogado de prueba'}}));
 assert.ok(html.indexOf('Verificación en SIRNA')>=0);
 assert.ok(html.indexOf('Verificación en SIRNA')<html.indexOf('Correo electrónico del abogado verificado'));
 assert.match(html,/popover="auto"/);assert.match(html,/No verificado/);assert.match(html,/Aún no se ha verificado/);
 assert.doesNotMatch(html,/Inscrito y vigente/);
});

test('la nota muestra las verificaciones con fecha y hora de Colombia',()=>{
 const {NotaSirna}=require('../components/NotaSirna.tsx');
 const html=renderToStaticMarkup(React.createElement(NotaSirna,{abogado:{nombre:'Abogado de prueba',fecha:'2026-12-13T01:20:44Z',correoConfirmado:true,fechaCorreo:'2026-12-13T01:20:44Z'}}));
 assert.match(html,/12 de diciembre de 2026/);assert.doesNotMatch(html,/2026-12-13T/);
});
