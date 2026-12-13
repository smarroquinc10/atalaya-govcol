import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('audiencias usa API pública, recorre páginas y filtra 30 días sin afirmar ausencia general',async()=>{
 const {consultarAudiencias}=require('../lib/audiencias-servidor.ts');let llamadas=0;
 const r=await consultarAudiencias('despacho','170013333004','2026-12-12','2027-01-11',async(url,op)=>{const b=JSON.parse(op.body);assert.equal(b.courtId,'170013333004');llamadas++;return Response.json({operationSuccess:true,objectResponse:{totalPageOut:2,totalRow:2,schedules:[{agendamientoID:b.pageIndex,fechaRealizacion:b.pageIndex===1?'2026-12-15T08:00:00':'2027-02-01T08:00:00'}]}});});
 assert.equal(llamadas,2);assert.equal(r.agendamientos.length,1);assert.ok(r.consultado);
 const vacio=await consultarAudiencias('despacho','170013333004','2026-12-12','2027-01-11',async()=>Response.json({operationSuccess:true,objectResponse:{totalPageOut:0,totalRow:0,schedules:[]}}));
 assert.match(vacio.mensaje,/Sin audiencias agendadas en el Sistema de Audiencias para esta búsqueda/);
});

test('reprogramar o cancelar aumenta la secuencia y conserva la hora de Bogotá',()=>{
 const {versionAudiencia,inicioBogota}=require('../lib/audiencias.ts');
 const inicial={agendamientoID:'ficticia',fechaRealizacion:'2026-12-14T08:00:00',estado:'Programada'};
 const a=versionAudiencia(inicial);const b=versionAudiencia({...inicial,estado:'Cancelada'},a);
 assert.equal(b.secuencia,1);assert.equal(b.reprogramada,false);
 assert.equal(versionAudiencia({...inicial,fechaRealizacion:'2026-12-15T08:00:00'},a).reprogramada,true);
 assert.equal(inicioBogota(inicial.fechaRealizacion),'2026-12-14T08:00:00-05:00');
});
