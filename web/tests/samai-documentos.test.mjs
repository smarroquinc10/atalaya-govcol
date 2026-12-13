import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
test('la ruta no sella documentos sin identidad confirmada por la página',async t=>{
 // Esta prueba verifica identidad; el cupo tiene pruebas propias y no debe consumir la base local.
 t.mock.method(require('../lib/consulta-configurada.ts'),'reservarCupoConfigurado',async()=>true);
 const sellos=require('../lib/sellos-servidor.ts');let llamados=0;
 const original=sellos.sellarColeccion;const fetchOriginal=globalThis.fetch;
 sellos.sellarColeccion=items=>{llamados++;return items;};
 const {POST}=require('../app/api/documentos-samai/route.ts');
 const radicado='00000000000020999000100'; // FICTICIO
 const otroRadicado='00000000000020999000200'; // FICTICIO
 const pagina='https://samai.consejodeestado.gov.co/PaginasTransversales/DocumentosExpediente.aspx';
 const listado='<p>Nivel de Acceso PUBLICO</p><a id="DocumentoLinkButton">Auto ficticio</a>';
 try {
  for(const cabecera of ['', `<span id="lblRadicado">${otroRadicado}</span>`, `<span id="lblRadicado">${radicado}0</span>`, `<span hidden id="lblRadicado">${radicado}</span>`, `<script>Radicado: ${radicado}</script>`]) {
   globalThis.fetch=async()=>new Response(cabecera+listado);
   const r=await POST(new Request('https://example.com/api/documentos-samai',{method:'POST',headers:{origin:'https://example.com'},body:JSON.stringify({url:pagina,radicado})}));
   assert.equal(r.status,502);assert.equal(llamados,0);
  }
  globalThis.fetch=async()=>new Response(`<span id="lblRadicado">${radicado}</span>`+listado);
  const r=await POST(new Request('https://example.com/api/documentos-samai',{method:'POST',headers:{origin:'https://example.com'},body:JSON.stringify({url:pagina,radicado})}));
  assert.equal(r.status,200);assert.equal(llamados,1);assert.equal((await r.json()).documentos.length,1);
 }finally{sellos.sellarColeccion=original;globalThis.fetch=fetchOriginal;}
});
test('el listado público conserva 85 nombres sin ejecutar postback',()=>{
 const {documentosSamai}=require('../lib/samai-documentos.ts');
 const html='<p>Cantidad Documentos: 85 para el Nivel de Acceso PUBLICO</p>'+Array.from({length:85},(_,i)=>`<div><a id="DocumentoProcesoRepeater_${i}_DocumentoLinkButton" href="javascript:__doPostBack()">Auto ficticio ${i}</a><span>2026-12-07</span></div>`).join('');
 const url='https://samai.consejodeestado.gov.co/PaginasTransversales/DocumentosExpediente.aspx';
 const r=documentosSamai(html,url);
 assert.equal(r.length,85);assert.equal(r[0].nombre,'Auto ficticio 0');assert.equal(r[0].url,url);
 assert.equal(r[0].fecha,'2026-12-07');
});
