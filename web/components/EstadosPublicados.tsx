import { fechaHora as fechaVisible } from "@/lib/formato";
import { Sello } from "./Sello";
import type { Proceso } from "@/data/demo";
import { enlacePublicaciones } from "@/lib/publicaciones";
import { EnlaceDocumento } from "./Actuacion";
import { LecturaContenedor, LecturaFicha } from "./Revision";

export function EstadosPublicados({ proceso }: { proceso: Proceso }) {
  const estados = proceso.actuaciones.filter(a => a.lecturaEstado);
  if (!estados.length) return null;
  return <section className="mt-6 border-t border-filete pt-4"><h3 className="text-cuerpo font-semibold">Estados publicados por su despacho desde su última revisión</h3><p className="text-meta text-texto-2">Ejemplos ficticios de estados pendientes de revisión. Atalaya no lee automáticamente este portal por sus condiciones de uso.</p><ul>{estados.map(a => <LecturaContenedor key={a.id} novedadId={`${proceso.id}-${a.id}`} className="border-b border-filete py-3"><p className="text-ui font-semibold">{fechaVisible(a.fecha)} · {a.lecturaEstado}</p><LecturaFicha id={`${proceso.id}-${a.id}`} ancla={`a-${a.id}`} />{a.lecturaEstado === "Menciona su proceso" ? <p className="texto-original text-ui">{a.original}</p> : null}{a.lecturaEstado === "No se pudo leer el documento" ? <p className="text-ui">No sabemos si este estado menciona su proceso. Anexo disponible en la fuente oficial.</p> : null}<EnlaceDocumento a={a} /><Sello procedencias={a.procedencias} /><a className="flex min-h-fila items-center text-ui" href={enlacePublicaciones(proceso.radicado.slice(0, 12), a.fecha)} target="_blank" rel="noreferrer">Abrir estado en el micrositio oficial, por despacho y fecha (otra pestaña)</a></LecturaContenedor>)}</ul></section>;
}
