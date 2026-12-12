// Ejecución manual y acotada: dos radicados de RADICADOS_FICTICIOS, sin leer archivos de entorno.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
const require = createRequire(import.meta.url);
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {compilerOptions: {module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, f);
if (!process.env.CROMA_API_KEY) {
  console.log('OMITIDA: CROMA_API_KEY no está presente.');
} else if (fs.existsSync('.atalaya/prueba-lote-vivo.json')) {
  console.log('OMITIDA: esta prueba ya se ejecutó; no se vuelve a consumir cupo.');
} else {
  fs.mkdirSync('.atalaya', {recursive:true});
  fs.writeFileSync('.atalaya/prueba-lote-vivo.json', JSON.stringify({iniciada:new Date().toISOString(),items:2}), {flag:'wx'});
  const { servicioConfigurado } = require('../lib/consulta-configurada.ts');
  const request = new Request('https://example.com/api/consulta/lote', {method:'POST',headers:{origin:'https://example.com','content-type':'application/json'},body:JSON.stringify({radicados:['00000000000020990000100','11001310301220259045600']})});
  try {
    const response = await servicioConfigurado().lote(request);
    const data = await response.json();
    const resumen = {http:response.status,items:(data.resultados ?? []).map((r,i)=>({indice:i,ok:r.ok,encontrado:r.encontrado ?? null})),mensaje:data.mensaje ?? null};
    fs.writeFileSync('.atalaya/prueba-lote-vivo.json',JSON.stringify(resumen));
    console.log(JSON.stringify(resumen));
    if (response.status !== 200 || !data.resultados?.every(r=>r.ok && r.encontrado === false)) process.exitCode=1;
  } catch { console.log('No se pudo completar la prueba en vivo. No se imprimieron respuesta original ni credenciales.'); process.exitCode=1; }
}
