import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {createRequire} from 'node:module';
import {renderToStaticMarkup} from 'react-dom/server';
import React from 'react';
const require=createRequire(import.meta.url);
function load(file,deps={}) {const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date,Intl,require:id=>deps[id]??(id.endsWith('.css')?{}:require(id))});return exports;}
const e={id:'prueba',radicado:'00000310300020269000100',fecha:'2026-12-02',titulo:'Fijación de estado',fuente:'Rama Judicial vía Croma',consultado:'2026-12-13T15:09:00Z',href:'/proceso/00000310300020269000100',esVencimiento:true}; // FICTICIO
const {AgendaConsolidada}=load('components/AgendaConsolidada.tsx',{
 '@/lib/terminos':{SEMAFORO:{vencido:{forma:'■',texto:'Vencido'}}},'./SemaforoPlazo':{SemaforoPlazo:()=>React.createElement('span',null,'■ Vencido')},
 '@/lib/formato':load('lib/formato.ts'),'next/link':{default:({children,...props})=>React.createElement('a',props,children)},
 '@/lib/resumen':{despachoVigente:()=>null},'@/lib/cartera':{},'@/lib/integrar-audiencias':{},'./CarteraLocal':{useCartera:()=>({procesos:[{radicado:e.radicado,resultado:{despacho:'Juzgado de prueba — FICTICIO'}}]})},
 './SesionCuenta':{useCuenta:()=>null},'@/lib/fechas':{hoyBogota:()=> '2026-12-02'},
 '@/lib/vistas-proceso':{eventosProcesos:()=>[e],urgenciaFecha:()=>({tono:'vencido',color:'rojo',forma:'■',texto:'Pasada o hoy'})},
 './AudienciasConsulta':{AudienciasConsulta:()=>null},
});
const css=fs.readFileSync('components/agenda.css','utf8');
console.log(JSON.stringify(`<html lang="es"><style>:root{--hoja:white;--texto:#0e192e;--texto-2:#565e72;--texto-titular:#1b2a49;--filete:#cfd5df;--font-mono:Consolas,monospace;--font-sans:Arial}*{box-sizing:border-box}body{margin:0;font:1rem Arial;background:#f5f6f8}button,input,select{font:inherit}.agenda{padding:1rem;max-width:75rem;margin:auto}a{color:#1b2a49}${css}</style><main>${renderToStaticMarkup(React.createElement(AgendaConsolidada))}</main></html>`));
