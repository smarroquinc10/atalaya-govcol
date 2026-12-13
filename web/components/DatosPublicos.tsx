import type { ResultadoConsulta } from "@/lib/cartera";
export function DatosPublicos({res}:{res:ResultadoConsulta}) {
  if(res.reservado) return <p className="text-ui">Reservado en la fuente oficial</p>;
  return <section className="my-4" aria-label="Datos públicos del proceso"><p className="text-ui">{res.fuente?.includes('SAMAI')?'Etapa registrada en SAMAI':'Etapa publicada'}: {res.etapa??'Sin dato en la fuente'}</p><h3 className="text-ui font-semibold">Partes publicadas por la fuente</h3>{res.partes?.length?<ul>{res.partes.map((p,i)=><li key={i} className="text-ui">{p.rol??'Rol sin publicar'}: {p.nombre??'Sin dato en la fuente'}</li>)}</ul>:<p className="text-meta">Sin dato en la fuente</p>}</section>;
}
