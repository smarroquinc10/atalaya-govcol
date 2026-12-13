import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const fases=require('../lib/fases.ts');
test('la línea conserva todos los nodos legales, colores del fotograma y evidencia literal',()=>{
 require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
 const React=require('react'); const {renderToStaticMarkup}=require('react-dom/server');
 const {LineaFases}=require('../components/LineaFases.tsx');
 const html=renderToStaticMarkup(React.createElement(LineaFases,{tipo:'civil',hoy:'2026-12-13',actuaciones:[{fecha:'2026-12-01',tipo:'Auto admite demanda',anotacion:'Se admite la demanda.'}]}));
 assert.equal((html.match(/data-nodo-fase=/g)??[]).length,fases.NORMATIVA.civil.length);
 assert.equal((html.match(/aria-current="step"/g)??[]).length,1);
 for(const color of ['#1f3a5f','#2f5fc4','#e3e7ee']) assert.ok(html.includes(color));
 assert.ok(html.includes('Se admite la demanda.')); assert.ok(html.includes('diciembre de 2026'));
 assert.ok(html.includes(fases.AVISO_FASE));
 const vacio=renderToStaticMarkup(React.createElement(LineaFases,{tipo:'civil',hoy:'2026-12-13',actuaciones:[]}));
 assert.ok(vacio.includes('Fase por confirmar')); assert.ok(!vacio.includes('aria-current="step"'));
});
test('una etapa desconocida no oculta la última señal real',()=>{
 assert.equal(fases.estimarFase('civil',[{fecha:'2026-12-01',tipo:'Auto admite demanda'},{fecha:'2026-12-02',tipo:'Constancia secretarial'}],'Sin clasificar'),'admisión');
});
test('el plazo de una fase pasada no se atribuye a la actual',()=>{
 assert.equal(fases.plazoFaseActual('civil',[
  {fecha:'2026-12-01',tipo:'Presentación de la demanda',finTermino:'2026-12-11'},
  {fecha:'2026-12-10',tipo:'Auto admite demanda'},
 ],'2026-12-13'),undefined);
});
test('infiere la clase antes que la especialidad del despacho',()=>{
 assert.equal(fases.inferirTipoProceso('Ejecutivo singular','Juzgado Civil'),'ejecutivo');
 assert.equal(fases.inferirTipoProceso('Acción de tutela','Juzgado Penal'),'tutela');
 assert.equal(fases.inferirTipoProceso('', 'Tribunal Administrativo'),'contencioso');
 assert.equal(fases.inferirTipoProceso('', 'Juzgado Laboral'),'laboral');
 assert.equal(fases.inferirTipoProceso('', 'Juzgado de Familia'),'familia');
 assert.equal(fases.inferirTipoProceso('Ley 906', 'Juzgado Penal'),'penal');
 assert.equal(fases.inferirTipoProceso('', 'Despacho sin especialidad'),null);
});
test('reglas de cada tipo procesal con anotación y fecha',()=>{
 for(const [tipo,texto,fase] of [
  ['civil','Fija audiencia art. 372 CGP','audiencia inicial'],
  ['familia','Audiencia artículo 373 CGP','audiencia de instrucción y juzgamiento'],
  ['contencioso','Traslado para alegatos de conclusión','alegatos'],
  ['laboral','Audiencia de trámite y juzgamiento','audiencia de trámite y juzgamiento'],
  ['tutela','Sentencia de segunda instancia','segunda instancia'],
  ['penal','Audiencia de formulación de acusación','acusación'],
  ['ejecutivo','Diligencia de remate','remate'],
 ]) assert.equal(fases.estimarFase(tipo,[{fecha:'2026-12-01',tipo:'Actuación',anotacion:texto}]),fase,texto);
});
test('el catálogo real conserva la incertidumbre y reconoce sus señales verificables',()=>{
 const {casos}=require('../data/casos-reales.json');
 const esperado={'17001310300520260030100':'admisión','17001310300520200012700':'ejecución'};
 for(const c of casos){const r=c.resultado;const tipo=fases.inferirTipoProceso(r?.tipo,r?.despacho)??'';
  assert.equal(fases.estimarFase(tipo,r?.actuaciones??[]),esperado[c.radicado]??null,c.radicado);
 }
});
