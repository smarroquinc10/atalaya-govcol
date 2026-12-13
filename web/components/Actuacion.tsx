import { fechaHora as fechaVisible } from "@/lib/formato";
import Link from "next/link";
import type { ReactNode } from "react";
import { fuente, type Actuacion as TActuacion } from "@/data/demo";
import { fechaCorta } from "@/lib/formato";
import { SIGLA } from "./portada/siglas";
import { SelloRevisar } from "./portada/SelloRevisar";
import { IconoDocumento } from "./Iconos";
import { Llamadas, Sello } from "./Sello";

/*
  Piezas de una actuación (DESIGN.md 8.2 y 8.3). Dos voces que nunca se mezclan:
  - el despacho habla en serif, transcrito con comillas inglesas y sangría, sin barra lateral;
  - Atalaya habla en sans, aparte y rotulado, con la advertencia AL-08.
*/

export function TextoDespacho({ a, grande = false }: { a: TActuacion; grande?: boolean }) {
  return (
    <div className="mt-4">
      <p className="rotulo-voz">Texto del despacho</p>
      <blockquote aria-label="Texto del despacho" className={`texto-original mt-1.5 text-texto ${grande ? "text-cuerpo sm:text-titulo-3" : "text-cuerpo"}`}>
        {a.original}
        <Llamadas n={a.procedencias.length} />
      </blockquote>
    </div>
  );
}

export function Explicacion({ a }: { a: TActuacion }) {
  return (
    <div className="mt-4 max-w-lectura">
      <p className="rotulo-voz">Explicación en lenguaje claro</p>
      <p className="mt-1 text-ui text-texto">{a.claro}</p>
      <p className="mt-1 text-meta text-texto-2">Explicación redactada por un modelo de lenguaje. Puede contener errores. El texto original se muestra junto a la explicación y es el que prevalece.</p>
    </div>
  );
}

/** ≠ Las fuentes no coinciden (AL-09): neutra, sin color de falla. */
export function Discrepancia({ a }: { a: TActuacion }) {
  if (!a.discrepancia) return null;
  return (
    <div role="note" className="mt-4 grid max-w-lectura grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 border-y border-filete py-3">
      <span aria-hidden="true" className="font-mono text-titulo-3 text-texto-titular">
        ≠
      </span>
      <div className="text-ui text-texto">
        <p className="font-semibold">Las fuentes no coinciden en la {a.discrepancia.campo}</p>
        <p className="mt-1 cifras">
          {a.discrepancia.versiones.map((v, i) => (
            <span key={v.fuente}>
              {i > 0 ? " " : ""}Según <span className="sigla">{SIGLA[v.fuente]}</span>: {v.valor}.
            </span>
          ))}{" "}
          <span className="text-texto-2">Atalaya muestra ambas versiones y no decide cuál es la correcta.</span>
        </p>
      </div>
    </div>
  );
}

export function EnlaceDocumento({ a }: { a: TActuacion }) {
  if (a.anexos) return <ul>{a.anexos.map((anexo, i) => <li key={`${anexo.url}-${i}`} className="text-ui"><a href={anexo.url} target="_blank" rel="noreferrer" className="inline-flex min-h-fila items-center">Ver anexo (PDF): {anexo.nombre} · {fechaVisible(anexo.fecha ?? a.fecha)} (ejemplo ficticio, otra pestaña)</a><Sello procedencias={a.procedencias} />{anexo.lectura === "No se pudo leer" ? <p className="text-meta text-texto-2">Anexo disponible en la fuente oficial</p> : null}</li>)}</ul>;
  if (!a.documento) return null;
  const origen = a.procedencias.find((p) => p.url === a.documento!.url) ?? a.procedencias[0];
  const f = fuente(origen.fuente);
  return (
    <a
      href={a.documento.url}
      target="_blank"
      rel="noreferrer"
      className="relative inline-flex min-h-fila max-w-full items-center gap-2 rounded-sello border border-noche-2 bg-noche-2 px-4 py-2 text-ui font-medium text-noche-texto no-underline hover:bg-noche"
    >
      <IconoDocumento className="size-4 shrink-0" />
      <span>{a.documento.url.includes("/documents/") || /\.pdf(?:[?#]|$)/i.test(a.documento.url) ? "Ver documento en la fuente" : `Abrir portal oficial de ${f.nombre}`}</span>
      <span className="sr-only">: {a.documento.nombre}, fuente externa, se abre en otra pestaña</span>
    </a>
  );
}

/**
 * Novedad completa de la bandeja (DESIGN.md 8.2). La fila entera no es un enlace: el título lleva a la
 * ficha y Ver actuación original lleva a la fuente. acciones recibe el botón Marcar como vista.
 */
export function NovedadContenido({ a, procesoId, acciones, estadoVista }: { a: TActuacion; procesoId: string; acciones?: ReactNode; estadoVista?: ReactNode }) {
  return (
    <>
      {/* Margen: punto de novedad y, si hay que actuar, la barra ámbar de 4 px. */}
      <div aria-hidden="true" className="relative">
        {a.paraRevisar ? <span className="absolute inset-y-0 left-0 w-1 bg-marca-ambar" /> : null}
        <span className="punto-novedad absolute left-3 top-2 size-2 rounded-full border border-novedad bg-novedad sm:left-4" /> {/* plantilla-ok: punto de estado */}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h4 className="titulo-novedad text-titulo-3 font-semibold text-texto">
              <Link href={`/proceso/${procesoId}#a-${a.id}`} className="text-current no-underline hover:underline">
                {a.tipo}
              </Link>
            </h4>
            {a.paraRevisar ? <SelloRevisar /> : null}
            {estadoVista}
          </div>
          <p className="cifras text-meta text-texto-2">
            Fecha de la actuación: <time dateTime={a.fecha}>{fechaCorta(a.fecha)}</time>
          </p>
        </div>
        {a.paraRevisar ? (
          <p className="mt-1 text-meta text-texto-2">Este tipo de actuación suele exigir una acción. Verifique la notificación y, si corresponde, registre el término para calcularlo.</p>
        ) : null}
        <TextoDespacho a={a} grande />
        <Discrepancia a={a} />
        <Explicacion a={a} />
        {a.documento || a.anexos || acciones ? (
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <EnlaceDocumento a={a} />
            {acciones}
          </div>
        ) : null}
        <Sello procedencias={a.procedencias} />
      </div>
    </>
  );
}
