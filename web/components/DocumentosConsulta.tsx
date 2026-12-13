import {esFuenteSamai} from '@/lib/fuentes';
import { fechaHora as fechaVisible } from "@/lib/formato";
import { ProcedenciaConsulta } from "./ProcedenciaConsulta";
import { PORTAL_CPNU, urlSegura, type ActuacionConsulta, type Anexo } from "@/lib/cartera";
import { esEstado, despachoDocumental } from "@/lib/documentos-ficha";
import { enlacePublicaciones } from "@/lib/publicaciones";
import { PublicacionesConsulta } from './PublicacionesConsulta';
import { ListadoSamai } from './ListadoSamai';
import { SelloCaptura } from './SelloCaptura';

export function DocumentosConsulta({ a, radicado, despacho, fuente = "", consultado }: { a: ActuacionConsulta; radicado: string; despacho?: string | null; fuente?: string; consultado?: string }) {
  const samai = esFuenteSamai(a.fuente??fuente);
  return <div className="mt-2 text-ui break-words">
    <SelloCaptura sello={a.sello} />
    {a.decisiones?.length ? <div><p>Decisiones vinculadas por fecha y despacho; verifique el estado:</p><ul>{a.decisiones.map((d,i)=><li key={d.idExterno??i}>{fechaVisible(d.fecha)} · {d.tipo}</li>)}</ul></div> : null}
    <p>{a.documentos ? `${a.documentos} documentos` : a.conDocumentos ? "Tiene documento" : "La fuente no indica documentos para esta actuación."}</p>
    {a.conDocumentos && !samai ? <a className="inline-flex min-h-fila items-center" href={PORTAL_CPNU} target="_blank" rel="noreferrer">Ver el auto en la Consulta de Procesos<span className="sr-only"> (otra pestaña)</span></a> : null}
    <Adjuntos anexos={a.anexos ?? []} fecha={a.fecha} samai={samai} fuente={a.fuente??fuente} consultado={consultado} />
    {samai ? <DocumentosSamai a={a} /> : null}
    {samai && urlSegura(a.documentosUrl) ? <ListadoSamai url={a.documentosUrl} radicado={radicado} /> : null}
    <BusquedaEstado a={a} radicado={radicado} despacho={despacho} />
    {!samai && esEstado(a) && a.fecha ? <PublicacionesConsulta radicado={radicado} fecha={a.fecha} codigoDespacho={a.codigoDespacho} fechaPublicada={a.fechaEvento} /> : null}
  </div>;
}
function Adjuntos({ anexos, fecha, samai, fuente, consultado }: { anexos: Anexo[]; fecha: string | null; samai: boolean; fuente: string; consultado?: string }) {
  return <>{anexos.filter(x => urlSegura(x.url)).map((anexo, i) => <div key={`${anexo.url}-${i}`}><a className="inline-flex min-h-fila items-center" href={anexo.url} target="_blank" rel="noreferrer">{samai ? "Ver auto (PDF)" : "Ver anexo (PDF)"}: {anexo.nombre} · {fechaVisible(anexo.fecha ?? fecha)}<span className="sr-only"> (otra pestaña)</span></a>{anexo.lectura === "No se pudo leer" ? <span className="block">Anexo disponible en la fuente oficial</span> : null}<ProcedenciaConsulta fuente={fuente} consultado={consultado} enlace={anexo.url} /></div>)}</>;
}
function DocumentosSamai({ a }: { a: ActuacionConsulta }) {
  if (!a.conDocumentos || a.anexos?.length) return null;
  return <p>Anexo disponible en la fuente oficial. {urlSegura(a.documentosUrl) ? <a className="inline-flex min-h-fila items-center" href={a.documentosUrl} target="_blank" rel="noreferrer">Ver documentos en SAMAI (otra pestaña)</a> : null}</p>;
}
function BusquedaEstado({ a, radicado, despacho }: { a: ActuacionConsulta; radicado: string; despacho?: string | null }) {
  return <>
    <p className="mt-1 text-meta text-texto-2">Radicado: <span className="break-all">{radicado}</span>. Despacho: {despacho ?? "Código vigente no informado"}. Fecha de la actuación: {fechaVisible(a.fecha)}.</p>
    <a className="inline-flex min-h-fila items-center" href={enlacePublicaciones(despachoDocumental(a.codigoDespacho), a.fecha)} target="_blank" rel="noreferrer">Buscar publicaciones en el portal oficial<span className="sr-only"> (otra pestaña)</span></a>
    <p className="text-meta text-texto-2">Revise el despacho vigente, la categoría de publicación, la fecha y sus anexos en el portal oficial.</p>
  </>;
}
