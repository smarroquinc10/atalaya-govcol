import type { Metadata } from "next";
import Link from "next/link";
import { EVENTOS, proceso, type Evento } from "@/data/demo";
import { capitalizar, diaMes, fecha, formatoRadicado, hora } from "@/lib/formato";
import { BotonIcs, type EventoIcs } from "@/components/BotonIcs";
import { IconoAudiencia, IconoFallo, IconoReloj } from "@/components/Iconos";
import { Sello } from "@/components/Sello";

export const metadata: Metadata = { title: "Agenda" };

function aIcs(e: Evento): EventoIcs {
  const p = proceso(e.procesoId)!;
  return {
    id: e.id,
    titulo: `${e.titulo}. ${formatoRadicado(p.radicado)}`,
    descripcion: `${p.despacho} de ${p.ciudad}. Texto publicado por la fuente: ${e.textoFuente} Datos de demostración generados por Atalaya; verifica en el despacho.`,
    lugar: e.lugar,
    inicio: e.inicio,
    fin: e.fin,
    dia: e.venceSegunFuente,
  };
}

function Tarjeta({ e }: { e: Evento }) {
  const p = proceso(e.procesoId)!;
  const cuando = e.inicio ?? e.venceSegunFuente;
  const d = cuando ? diaMes(cuando) : null;
  const esAudiencia = e.tipo === "audiencia";
  return (
    <li className="grid grid-cols-[3.5rem_1fr] gap-3 sm:grid-cols-[4.5rem_1fr] sm:gap-5">
      <div className="pt-1 text-center">
        {d ? (
          <>
            <p className="cifras font-serif text-[2rem] leading-none text-tinta">{d.dia}</p>
            <p className="mt-1 text-sm text-pizarra">{d.mes}</p>
          </>
        ) : (
          <p className="text-sm leading-tight text-pizarra">Sin fecha publicada</p>
        )}
      </div>
      <article className="min-w-0 rounded-xl border border-linea bg-papel p-4 sm:p-5">
        <p className={`flex items-center gap-1.5 text-sm font-semibold ${esAudiencia ? "text-notarial" : "text-ambar"}`}>
          {esAudiencia ? <IconoAudiencia className="text-[16px]" /> : <IconoReloj className="text-[16px]" />}
          {esAudiencia ? "Audiencia" : "Término publicado"}
        </p>
        <h3 className="mt-1 text-[1.05rem] font-semibold leading-snug text-tinta">{e.titulo}</h3>
        {e.inicio ? (
          <p className="cifras mt-0.5 text-[0.95rem] text-tinta">
            {capitalizar(diaMes(e.inicio).semana)} {fecha(e.inicio)}, {hora(e.inicio)}
            {e.lugar ? <span className="block text-pizarra">{e.lugar}</span> : null}
          </p>
        ) : e.venceSegunFuente ? (
          <p className="cifras mt-0.5 text-[0.95rem] text-tinta">Vence el {fecha(e.venceSegunFuente)}, según la publicación del despacho.</p>
        ) : (
          <p className="mt-0.5 text-[0.95rem] text-pizarra">La fuente no publica la fecha de vencimiento. Atalaya no la calcula.</p>
        )}
        <p className="mt-2 text-sm text-pizarra">
          <Link href={`/proceso/${p.id}`} className="font-medium text-tinta underline">
            <span className="cifras">{formatoRadicado(p.radicado)}</span>
          </Link>{" "}
          {p.despacho} de {p.ciudad}
        </p>
        <blockquote className="mt-3 border-l-2 border-linea pl-3 font-serif leading-relaxed text-tinta/90">
          <span className="sr-only">Texto publicado por la fuente: </span>
          {e.textoFuente}
        </blockquote>
        <Sello procedencias={[e.procedencia]} />
      </article>
    </li>
  );
}

export default function Agenda() {
  const orden = (e: Evento) => e.inicio ?? (e.venceSegunFuente ? `${e.venceSegunFuente}T23:59` : "9999");
  const fechados = EVENTOS.filter((e) => e.inicio || e.venceSegunFuente).sort((a, b) => orden(a).localeCompare(orden(b)));
  const sinFecha = EVENTOS.filter((e) => !e.inicio && !e.venceSegunFuente);
  const ics = fechados.map(aIcs);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
      <div className="sticky top-0 z-10 -mx-4 bg-piedra/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6">
        <p role="note" className="flex items-start gap-2 rounded-lg border border-ambar/30 bg-ambar-claro px-4 py-3 text-[0.95rem] font-semibold text-ambar">
          <IconoFallo className="mt-0.5 shrink-0" />
          Atalaya no cuenta términos: verifica en el despacho.
        </p>
      </div>

      <header className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-[2.25rem] leading-tight tracking-tight text-tinta sm:text-[2.75rem]">Agenda</h1>
          <p className="mt-2 max-w-[34rem] text-lg leading-relaxed text-pizarra">
            Audiencias y términos tal como los publicó cada despacho.
          </p>
        </div>
        <div className="shrink-0">
          <BotonIcs eventos={ics} />
        </div>
      </header>
      <p className="mt-3 text-sm text-pizarra">
        El archivo .ics abre en Outlook, Google Calendar o el calendario del celular. Incluye {ics.length} eventos con fecha publicada; los términos sin fecha no se agregan.
      </p>

      <section aria-labelledby="proximos" className="mt-10">
        <h2 id="proximos" className="font-serif text-2xl tracking-tight text-tinta">
          Con fecha
        </h2>
        <ul className="mt-5 space-y-5">
          {fechados.map((e) => (
            <Tarjeta key={e.id} e={e} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="sin-fecha" className="mt-12">
        <h2 id="sin-fecha" className="font-serif text-2xl tracking-tight text-tinta">
          Términos sin fecha publicada
        </h2>
        <p className="mt-1 text-pizarra">Corren desde la notificación o la ejecutoria. Revisa el cómputo en el despacho.</p>
        <ul className="mt-5 space-y-5">
          {sinFecha.map((e) => (
            <Tarjeta key={e.id} e={e} />
          ))}
        </ul>
      </section>
    </div>
  );
}
