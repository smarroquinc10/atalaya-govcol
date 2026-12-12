import { readFile } from "node:fs/promises";
import path from "node:path";
export default async function Politica() {
  'use cache';
  const texto=await readFile(path.join(process.cwd(),'..','docs','legal','politica-tratamiento.md'),'utf8');
  return <article className="mx-auto max-w-lectura px-4 py-8"><h1 className="titular text-titulo-1">Política de tratamiento de datos</h1><p className="my-4 text-ui">Documento en revisión. La demostración utiliza datos ficticios.</p><pre className="whitespace-pre-wrap break-words font-sans text-ui">{texto}</pre></article>;
}
