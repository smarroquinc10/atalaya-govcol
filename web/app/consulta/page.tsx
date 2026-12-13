import {catalogo} from '@/lib/catalogo';
import {ConsultaMultiple} from '@/components/ConsultaMultiple';
export default function Consulta(){return <div className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Consultar procesos</h1><p className="mt-3">Escriba o pegue uno o varios radicados. No necesita cuenta.</p><p className="my-3">Qué está viendo: la consulta pública de procesos, sin necesidad de cuenta. Escriba sus radicados o pruebe con un ejemplo del catálogo público.</p><ConsultaMultiple ejemplo={catalogo.casos[0]?.radicado??""}/></div>;}
