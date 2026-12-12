import type { Actuacion as TActuacion } from "@/data/demo";
import { fecha } from "@/lib/formato";
import { IconoDocumento } from "./Iconos";
import { Revisable } from "./Revision";
import { Sello } from "./Sello";

export function ActuacionDetalle({ a, nivel = 3 }: { a: TActuacion; nivel?: 3 | 4 }) {
  const Titulo = nivel === 3 ? "h3" : "h4";
  return (
    <Revisable
      revisable={Boolean(a.paraRevisar)}
      titulo={<Titulo className="text-[1.05rem] font-semibold leading-snug text-tinta">{a.tipo}</Titulo>}
      cuerpo={
        <>
          <p className="mt-0.5 text-[0.95rem] text-pizarra">
            <span className="cifras">Actuación del {fecha(a.fecha)}.</span> {a.claro}
          </p>
          <blockquote className="mt-3 border-l-2 border-linea pl-3 font-serif text-[1.02rem] leading-relaxed text-tinta/90">
            <span className="sr-only">Texto publicado por la fuente: </span>
            {a.original}
          </blockquote>
        </>
      }
      documento={
        a.documento ? (
          <a
            href={a.documento.url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 max-w-full items-center gap-2 rounded-md border border-notarial/35 bg-notarial-claro px-3.5 text-sm font-semibold text-notarial-hondo no-underline hover:border-notarial sm:inline-flex"
          >
            <IconoDocumento className="shrink-0 text-[17px]" />
            <span className="shrink-0 whitespace-nowrap">Abrir documento</span>
            <span className="cifras min-w-0 truncate font-normal text-notarial-hondo/80">{a.documento.nombre}</span>
            <span className="sr-only">(se abre en otra pestaña)</span>
          </a>
        ) : null
      }
      sello={<Sello procedencias={a.procedencias} />}
    />
  );
}
