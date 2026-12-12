import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require = createRequire(import.meta.url);
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('entidades administrativas enrutan sin depender de la especialidad',()=>{
 const {fuenteRadicado}=require('../lib/radicado.ts');
 for(const entidad of ['03','23','33']) for(const especialidad of ['03','01','99']) assert.equal(fuenteRadicado(`00000${entidad}${especialidad}00020990000100`),'SAMAI');
 assert.equal(fuenteRadicado('00000310300020990000100'),'Rama Judicial'); // FICTICIO
});
test('las preferencias inválidas no alteran los tamaños permitidos',()=>{
 const {normalizarPreferencias,cambiarEscala}=require('../lib/accesibilidad.ts');
 assert.deepEqual(normalizarPreferencias({contraste:true,escala:150}),{contraste:true,escala:150});
 assert.deepEqual(normalizarPreferencias({contraste:'sí',escala:999}),{contraste:false,escala:100});
 assert.equal(cambiarEscala(150,1),150); assert.equal(cambiarEscala(100,-1),87.5);
});
test('el estado distingue consulta fallida, resultado vacío y ausencia de registro',()=>{
 const {resumirFuente}=require('../lib/estado-fuentes.ts');
 const eventos=[{fuente:'CPNU',fecha:'2026-12-12T12:00:00Z',ok:true},{fuente:'CPNU',fecha:'2026-12-12T13:00:00Z',ok:false}];
 assert.equal(resumirFuente('CPNU',eventos).ultimoExito,'2026-12-12T12:00:00Z');
 assert.equal(resumirFuente('CPNU',eventos).estado,'No se pudo consultar');
 assert.equal(resumirFuente('SAMAI',eventos).estado,'Sin consultas registradas');
});
test('la cartera presenta un solo modo y conserva los ejemplos por separado',()=>{
 const {procesosDelModo}=require('../lib/modo.ts');
 const demo={radicado:'ejemplo',resultado:{demostracion:true}};
 const real={radicado:'consulta',resultado:{ok:true}};
 assert.deepEqual(procesosDelModo([demo,real]),[real]);
 assert.deepEqual(procesosDelModo([demo]),[demo]);
});
