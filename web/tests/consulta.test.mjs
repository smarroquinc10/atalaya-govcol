import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
import ts from 'typescript';

function cargar(respuesta, limite = '20') {
  require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
  let total=0; const ips=new Map();
  const dependencias=id=>id.includes('consulta-configurada')?{reservarCupoConfigurado:async(ip,n)=>{if(total+n>Number(limite)||(ips.get(ip)??0)+n>3)return false;total+=n;ips.set(ip,(ips.get(ip)??0)+n);return true;}}:require(id.replace('../../../lib/','../lib/')+'.ts');
  const llamadas = [];
  const modulo = { exports: {} };
  const codigo = ts.transpileModule(fs.readFileSync('app/api/consulta/route.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(codigo, {
    exports: modulo.exports, module: modulo, Response, Request, URL, AbortSignal, console, require:dependencias,
    process: { env: { CROMA_API_KEY: 'credencial-ficticia', ATALAYA_LIMITE_DIA: limite, ATALAYA_LIMITE_IP: '3' } },
    fetch: async (url, opciones) => {
      llamadas.push({ url, opciones });
      return typeof respuesta === "function" ? respuesta(url,opciones) : Response.json({ data: respuesta });
    },
  });
  return { post: modulo.exports.POST, llamadas };
}

function solicitud(radicado, ip = 'ficticia', origen = 'https://example.org') {
  return new Request('https://example.org/api/consulta', {
    method: 'POST', headers: { origin: origen, host: 'example.org', 'x-forwarded-for': ip },
    body: JSON.stringify({ radicado }),
  });
}

test('repetir una consulta pública reciente conserva fecha y no vuelve a consumir la fuente',async()=>{
 const {post,llamadas}=cargar({found:true,primary_case:{court:'Juzgado de prueba'},actions:[]});
 const rad='17001310300520260010500';
 const a=await post(solicitud(rad));const b=await post(solicitud(rad));
 assert.equal(a.status,200);assert.equal(b.status,200);
 assert.equal(llamadas.length,1);
 assert.equal((await a.json()).consultado,(await b.json()).consultado);
});

test('SAMAI conserva partes públicas según la decisión del operador', async () => {
  const { post, llamadas } = cargar({
    found: true, process: { plaintiff: 'Persona Ficticia', clase: 'Clase ficticia' },
    parties: [{ name: 'Persona Ficticia' }],
    details: { court: 'Despacho ficticio', documents_url: 'https://samai.consejodeestado.gov.co/exp' },
    total: 5, actions: [{ sequence: 7, action_type: 'Auto ficticio',
      action_date: '2099-01-02', registered_at: '2099-01-03', attachments: 2 }],
  });
  const r = await post(solicitud('76001333300720259007800'));
  const d = await r.json();
  assert.equal(llamadas[0].url, 'https://api.croma.run/co/samai/actions/v1');
  assert.equal(d.fuente, 'SAMAI vía Croma');
  assert.equal(d.totalActuaciones, 5);
  assert.equal(d.enlace, 'https://samai.consejodeestado.gov.co/exp');
  assert.equal(d.actuaciones[0].registrada, '2099-01-03');
  assert.equal(d.actuaciones[0].conDocumentos, true);
  assert.equal(d.partes[0].nombre, 'Persona Ficticia');
  assert.equal(JSON.parse(llamadas[0].opciones.body).per_page, 200);
  assert.equal(r.headers.get('cache-control'), 'no-store');
});

test('expediente reservado no expone metadatos ni partes', async () => {
  const {post}=cargar({found:true,process:{is_private:true},details:{court:'Despacho reservado'},parties:[{name:'Parte reservada'}],actions:[]});
  const d=await(await post(solicitud('76001333300720259007800'))).json();
  assert.equal(d.reservado,true);
  for(const campo of ['despacho','radicado','partes','totalActuaciones','enlace']) assert.equal(d[campo],undefined);
});

test('CPNU conserva ruta y fuente; found falso no inventa actuaciones', async () => {
  const { post, llamadas } = cargar({ found: false });
  const d = await (await post(solicitud('00000000000020990000100'))).json();
  assert.equal(d.fuente, 'Rama Judicial vía Croma');
  assert.equal(d.encontrado, false);
  assert.match(llamadas[0].url, /rama-judicial/);
});

test('la ruta pública consulta Civil en Rama y nunca invoca SAMAI', async () => {
  const { post, llamadas } = cargar({ found: false });
  assert.equal((await post(solicitud('11001.31.03.012.2025.90456.00'))).status, 200);
  assert.equal(llamadas.length, 2);
  assert.match(llamadas[1].url,/consultaprocesos/);
  assert.match(llamadas[0].url, /rama-judicial/);
  assert.ok(llamadas.every(l => !l.url.includes('samai')));
});

test('mantiene mismo origen y límites por IP y diarios', async () => {
  const { post, llamadas } = cargar({ found: false }, '4');
  const rad = '76001333300720259007800';
  assert.equal((await post(solicitud(rad, 'a', 'https://example.com'))).status, 403);
  for (let i = 0; i < 3; i++) assert.equal((await post(solicitud(rad, 'a'))).status, 200);
  assert.equal((await post(solicitud(rad, 'a'))).status, 429);
  assert.equal((await post(solicitud(rad, 'b'))).status, 200);
  assert.equal((await post(solicitud(rad, 'c'))).status, 429);
  assert.equal(llamadas.length, 4);
});

test('una respuesta incompleta nunca se anuncia encontrada', async () => {
  const { post } = cargar({ found: true, actions: [null] });
  assert.equal((await post(solicitud('76001333300720259007800'))).status, 502);
});


test('el respaldo público CPNU conserva y recorre todas sus páginas',async()=>{
 const {post,llamadas}=cargar(url=>{
  if(url.includes('api.croma.run'))return Response.json({data:{found:false}});
  if(url.includes('NumeroRadicacion'))return Response.json({procesos:[{idProceso:1,despacho:'Despacho ficticio'}]});
  if(url.includes('/Detalle/'))return Response.json({despacho:'Despacho ficticio'});
  if(url.includes('/Sujetos/'))return Response.json({sujetos:[]});
  const pagina=new URL(url).searchParams.get('pagina');
  return Response.json({paginacion:{cantidadPaginas:2,cantidadRegistros:2},actuaciones:[{idRegActuacion:Number(pagina),actuacion:'Auto ficticio',fechaActuacion:'2026-12-01'}]});
 });
 const r=await(await post(solicitud('11001310301220259045600'))).json();
 assert.equal(r.actuaciones.length,2);assert.equal(r.parcial,false);
 assert.ok(llamadas.some(x=>x.url.includes('/Actuaciones/1?pagina=2')));
 assert.equal(r.fuente,'Consulta de Procesos de la Rama Judicial');
});
