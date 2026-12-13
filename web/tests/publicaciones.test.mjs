import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);

test('filtro de estados usa el día siguiente y el despacho vigente',()=>{
 const {enlacePublicaciones}=require('../lib/publicaciones.ts');
 const u=new URL(enlacePublicaciones('170013103005','2026-12-01'));
 assert.ok([...u.searchParams.values()].includes('2026-12-02'));
 assert.ok([...u.searchParams.values()].includes('filterStructures'));
});
test('normaliza número, conserva todos los PDF sin coincidencia y distingue incorporación',async()=>{
 const {coincideDocumento,consultarPublicaciones}=require('../lib/publicaciones-servidor.ts');
 const rad='11001310301220259045600';
 for(const n of ['2025-90456','90456-2025','2025 90456','12.2025-90456','2025.90456']) assert.equal(coincideDocumento(n,rad),true);
 assert.equal(coincideDocumento('2025-190456',rad),false);
 const listado='<table><tr><td>Estado No. 145</td><td>Fecha de Publicación: 2026-12-01</td><td><a href="/web/publicaciones-procesales/inicio?articleId=123">Ver detalle</a></td></tr></table>';
 const detalle='<h2>Estado No. 145 de 02 de diciembre de 2026</h2><table id="tabla-docs"><tr><td><a href="/c/document_library/get_file?uuid=ficticio">Auto sin número.pdf</a></td><td>2026-12-03</td></tr></table>';
 const resultado=await consultarPublicaciones('170013103005','2026-12-01',rad,async url=>url.includes('articleId=')?detalle:listado);
 assert.equal(resultado.estados[0].documentos.length,1);
 assert.equal(resultado.estados[0].coincidencias.length,0);
 assert.equal(resultado.estados[0].documentos[0].fecha,'2026-12-03');
 assert.equal(resultado.estados[0].fechaEstado,'2026-12-02');
 assert.match(resultado.estados[0].nota,/No encontramos/);
});

test('un estado enlaza las dos decisiones de la fecha y despacho que notifica',()=>{
 const {emparejarEstados}=require('../lib/publicaciones.ts');
 const a=(id,tipo,fecha,codigoDespacho='170013103005')=>({idExterno:id,tipo,fecha,codigoDespacho,orden:1,conDocumentos:false});
 const r=emparejarEstados([a('estado','Fijacion estado','2026-12-01'),a('uno','Auto de trámite','2026-11-30'),a('dos','Auto resuelve','2026-11-30'),a('ajeno','Auto','2026-11-30','170014003008')]);
 assert.deepEqual(r[0].decisiones.map(d=>d.idExterno),['uno','dos']);
});

test('un detalle inaccesible conserva el estado y permite leer el siguiente',async()=>{
 const {consultarPublicaciones}=require('../lib/publicaciones-servidor.ts');
 const listado='<table><tr><td><a href="?articleId=1">Estado No. 1</a></td></tr><tr><td><a href="?articleId=2">Estado No. 2</a></td></tr></table>';
 const r=await consultarPublicaciones('170013103005','2026-12-01','11001310301220259045600',async u=>{if(u.includes('articleId=1'))throw Error('No disponible');return u.includes('articleId=2')?'<table id="tabla-docs"><tr><td><a href="/documento.pdf">Documento.pdf</a></td></tr></table>':listado;});
 assert.equal(r.estados.length,2);assert.equal(r.estados[0].lectura,'no_se_pudo_leer');assert.equal(r.estados[1].documentos.length,1);
 assert.match(r.estados[0].nota,/No se pudo leer/);
});
