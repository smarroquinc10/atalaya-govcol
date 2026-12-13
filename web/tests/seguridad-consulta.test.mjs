import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import ts from 'typescript';
const require = createRequire(import.meta.url);
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);

test('la IP impuesta por la plataforma y el último salto resisten prefijos falsificados', () => {
 const { ipCliente } = require('../lib/seguridad-consulta.ts');
 const cabeceras = new Headers({'x-real-ip':'192.0.2.9','x-forwarded-for':'198.51.100.4, 192.0.2.9'});
 assert.equal(ipCliente(cabeceras), '192.0.2.9');
 cabeceras.set('x-forwarded-for','203.0.113.8, 192.0.2.9');
 assert.equal(ipCliente(cabeceras), '192.0.2.9');
 cabeceras.delete('x-real-ip');
 assert.equal(ipCliente(cabeceras), '192.0.2.9');
});

test('rechaza cuerpo anunciado y flujo excesivos antes de reservar cupo', async () => {
 const { crearServicioConsulta } = require('../lib/consulta-servidor.ts');
 let reservas=0;
 const s=crearServicioConsulta({clave:'ficticia',limiteLote:20,limiteDia:20,limiteIp:20},{reservar:async()=>{reservas++;return true;},fetch:async()=>{throw Error('No debe consultar');}});
 for (const headers of [{'content-length':'8193'},{}]) {
  const r=new Request('https://example.com/api/consulta/lote',{method:'POST',headers:{origin:'https://example.com',...headers},body:' '.repeat(8193)});
  assert.equal((await s.lote(r)).status,413);
 }
 assert.equal(reservas,0);
 const r=new Request('https://example.com/api/consulta/lote',{method:'POST',headers:{origin:'https://example.com','content-length':'9000'},body:'{}'});
 r.body.getReader=()=>{throw Error('No debe comenzar a leer');};
 assert.equal((await s.lote(r)).status,413);
});

test('los anexos solo aceptan hosts oficiales y HTTPS sin credenciales', () => {
 const { oficial } = require('../lib/seguridad-consulta.ts');
 assert.equal(oficial('https://samai.consejodeestado.gov.co/documento'), 'https://samai.consejodeestado.gov.co/documento');
 for (const url of ['https://ramajudicial.gov.co.ejemplo.com/a','https://ejemplo.com/a','http://samai.consejodeestado.gov.co/a','https://usuario'+'@'+'samai.consejodeestado.gov.co/a']) assert.equal(oficial(url),null);
});
