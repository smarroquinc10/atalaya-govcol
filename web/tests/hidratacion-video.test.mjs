import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Module, {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const resolver=Module._resolveFilename;
Module._resolveFilename=function(id,...args){return resolver.call(this,id.startsWith('@/')?path.resolve(id.slice(2)):id,...args);};
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const {PresentacionVideo}=require('../components/video/PresentacionVideo.tsx');
test('los controles no aceptan clics antes de que React pueda responder',()=>{
 const html=renderToStaticMarkup(React.createElement(PresentacionVideo));
 assert.match(html,/<button disabled="" aria-pressed="false">Ver todas las escenas<\/button>/);
 assert.match(html,/Ver todas las escenas/);
 assert.equal((html.match(/data-escena=/g)||[]).length,17);
});
