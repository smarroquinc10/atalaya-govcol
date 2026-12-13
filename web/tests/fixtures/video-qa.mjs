// Renderizado local: no inicia Next ni carga archivos de entorno.
import fs from 'node:fs';
import path from 'node:path';
import Module, { createRequire } from 'node:module';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const resolver = Module._resolveFilename;
Module._resolveFilename = function (id, ...args) {
  return resolver.call(this, id.startsWith('@/') ? path.resolve(id.slice(2)) : id, ...args);
};
for (const ext of ['.ts', '.tsx']) Module._extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText, f);
const React = require('react');
const { renderToStaticMarkup: render } = require('react-dom/server');
const { PresentacionVideo } = require('../../components/video/PresentacionVideo.tsx');
const { TarjetaProfesional } = require('../../components/TableroProfesional.tsx');
const { procesosVideo } = require('../../lib/video.ts');
const css = fs.readFileSync('app/video.css', 'utf8');
const presentacion = render(React.createElement(PresentacionVideo, { completa: true }));
const p = { ...procesosVideo()[0], datos: { 'tipo de proceso': 'civil' }, novedades: [] };
const tarjeta = render(React.createElement(TarjetaProfesional, { p, hoy: '2026-12-13' }));
process.stdout.write(JSON.stringify({ presentacion: `<style>*{box-sizing:border-box}body{margin:0}${css}</style>${presentacion}`, tarjeta }));
