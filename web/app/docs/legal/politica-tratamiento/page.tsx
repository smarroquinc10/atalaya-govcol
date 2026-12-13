import { readFile } from "node:fs/promises";
import path from "node:path";
export default async function Politica() {
  'use cache';
  const texto=await readFile(path.join(process.cwd(),'content','legal','politica-tratamiento.md'),'utf8');
  return <article className="mx-auto max-w-lectura px-4 py-8"><h1 className="titular text-titulo-1">Política de tratamiento de datos</h1><p className="my-4 text-ui">Documento en revisión. Las cuentas de ejemplo no acreditan identidad.</p><pre className="whitespace-pre-wrap break-words font-sans text-ui">{texto}</pre></article>;
}
