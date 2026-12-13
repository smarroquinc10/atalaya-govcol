"use client";
import { useCartera } from './CarteraLocal';
export function AgendaLectura() {
  const {procesos}=useCartera();
  const fechas=procesos.flatMap(p=>(p.resultado?.actuaciones??[]).filter(a=>a.inicioTermino).map(a=>({radicado:p.radicado,fecha:a.inicioTermino,tipo:a.tipo})));
  return <div className="mx-auto max-w-lectura px-4 py-8"><h1 className="titular text-titulo-1">Agenda · Solo lectura</h1><p className="my-3">Fechas publicadas en los procesos de su cartera.</p>{!fechas.length?<p>No hay próximas fechas informadas.</p>:<ul>{fechas.map((f,i)=><li className="border-b border-filete py-3" key={i}>{f.fecha} · {f.tipo}<p className="break-all font-mono text-meta">{f.radicado}</p></li>)}</ul>}</div>;
}
