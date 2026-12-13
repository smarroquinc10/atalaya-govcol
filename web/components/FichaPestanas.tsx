"use client";
import type { ReactNode } from "react";
import { PestanasExpediente } from "./PestanasExpediente";
import { EnlacesExpediente, LineaFuente } from "./Planeador";
import { EstadosPublicados } from "./EstadosPublicados";
import {FasesProceso} from "./FasesProceso";
import { type Evento, type Proceso } from "@/data/demo";
import {hoyBogota} from '@/lib/fechas';
import { fechaCorta } from "@/lib/formato";
import { EnlaceDocumento } from "./Actuacion";
export function FichaPestanas({ proceso: p, children, eventos = [] }: { proceso: Proceso; children: ReactNode; eventos?: Evento[] }) {
  return <PestanasExpediente>{[children,
<div key="1" className="mx-auto max-w-pagina p-4"><h2 className="titular text-titulo-2">Datos del proceso</h2><dl>{[["Radicado", p.radicado], ["Despacho", p.despacho], ["Especialidad", p.especialidad], ["Clase", p.clase], ["Demandante", p.demandante], ["Demandado", p.demandado]].map(([k,v]) => <div key={k} className="border-b border-filete py-3"><dt className="text-meta">{k}</dt><dd>{v}</dd></div>)}</dl></div>,
<div key="2" className="mx-auto max-w-pagina p-4"><h2 className="titular text-titulo-2">Documentos y anexos</h2><p className="text-ui">Un toque abre el documento o el portal oficial cuando no hay enlace directo disponible.</p><ul>{p.actuaciones.filter(a => a.documento || a.anexos?.length).map(a => <li className="border-b border-filete py-4" key={a.id}><h3 className="font-semibold">{a.tipo} · {fechaCorta(a.fecha)}</h3><EnlaceDocumento a={a} /></li>)}</ul><EstadosPublicados proceso={p} /><EnlacesExpediente procesoId={p.id} ejemplo /></div>,
<div key="3" className="mx-auto max-w-pagina p-4"><FasesProceso tipo={p.especialidad.toLowerCase().startsWith("contencioso")?"contencioso":p.especialidad.toLowerCase()} actuaciones={p.actuaciones.map(a=>({...a,anotacion:a.original}))} etapa={p.faseDemo} hoy={hoyBogota()}/><LineaActuaciones proceso={p} /><LineaFuente fechas={eventos.filter(e => e.procesoId === p.id).flatMap(e => [{ fecha: e.inicio ?? e.desdeSegunFuente, nombre: e.titulo }, { fecha: e.venceSegunFuente, nombre: "Fin del término publicado" }]).filter((v): v is { fecha: string; nombre: string } => Boolean(v.fecha))} /></div>
  ]}</PestanasExpediente>;
}
export function LineaActuaciones({ proceso: p }: { proceso: Proceso }) {
  return <LineaFechas actuaciones={p.actuaciones} />;
}
export function LineaFechas({ actuaciones }: { actuaciones: { id: string; fecha: string; tipo: string }[] }) {
  const orden = [...actuaciones].filter(a => Number.isFinite(Date.parse(a.fecha))).sort((a,b) => a.fecha.localeCompare(b.fecha));
  const inicio = Date.parse(orden[0]?.fecha ?? ""); const fin = Date.parse(orden.at(-1)?.fecha ?? "");
  return <section><h2 className="titular text-titulo-2">Línea temporal del proceso</h2><p className="text-ui">Fechas registradas, a escala. Las fases estimadas y sus referencias normativas se presentan por separado; confírmelas en el expediente.</p><svg viewBox="0 0 600 70" className="linea-actuaciones" role="img" aria-label="Distribución temporal de las actuaciones; fechas y enlaces en la lista siguiente"><line x1="16" x2="584" y1="30" y2="30" stroke="currentColor" />{orden.map((a,i) => <circle key={a.id} cx={16 + (fin === inicio ? 0 : (Date.parse(a.fecha) - inicio) / (fin - inicio)) * 568} cy="30" r={i === orden.length - 1 ? 7 : 4} fill={i === orden.length - 1 ? "currentColor" : "var(--color-hoja)"} stroke="currentColor"><title>{`${fechaCorta(a.fecha)}: ${a.tipo}`}</title></circle>)}</svg><ol>{orden.map(a => <li key={a.id}><a href={`#a-${a.id}`} className="enlace-tactil">{fechaCorta(a.fecha)} · {a.tipo}</a></li>)}</ol></section>;
}
