import type { Metadata } from "next";
import Link from "next/link";
import { CORRIDA, FUENTES, PROCESOS, fuente, resumenDelDia } from "@/data/demo";
import { capitalizar, fechaHora, fechaLarga, formatoRadicado, hora, plural } from "@/lib/formato";
import { ActuacionDetalle } from "@/components/Actuacion";
import { IconoCheck, IconoExterno, IconoFallo, IconoNuevo } from "@/components/Iconos";
import { FiltroBandeja } from "@/components/Revision";

export const metadata: Metadata = { title: "Bandeja de hoy" };

export default function Bandeja() {
  const r = resumenDelDia();
  const conNovedad = PROCESOS.filter((x) => x.actuaciones.some((a) => a.novedad)).sort(
    (a, b) => Number(b.actuaciones.some((x) => x.paraRevisar)) - Number(a.actuaciones.some((x) => x.paraRevisar)),
  );
  const sinConsultar = PROCESOS.filter((x) => x.sinConsultar);
  const sinNovedad = PROCESOS.filter((x) => !x.sinConsultar && !x.actuaciones.some((a) => a.novedad));
  const caidas = FUENTES.filter((f) => f.estado === "fallo");

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
      <header className="aparece">
        <p className="cifras text-[0.95rem] text-pizarra">
          Informe del {fechaLarga(CORRIDA.fecha)}, a las {hora(CORRIDA.fecha)}
        </p>
        <h1 className="mt-1 font-serif text-[2.25rem] leading-tight tracking-tight text-tinta sm:text-[2.75rem]">
          Lo que pasó hoy en tus procesos
        </h1>
        <p className="mt-3 max-w-[38rem] text-lg leading-relaxed text-pizarra">
          {r.conNovedad} de tus {r.procesos} procesos tuvieron novedades. {capitalizar(plural(r.paraRevisar, "actuación está marcada", "actuaciones están marcadas"))} para revisar; puedes marcarlas como revisadas o ver solo esas.
        </p>

        <dl className="mt-6 grid grid-cols-2 overflow-hidden rounded-lg border border-linea bg-papel sm:grid-cols-4">
          {[
            ["Procesos nuevos", r.nuevos],
            ["Actuaciones", r.actuaciones],
            ["Audiencias", r.audiencias],
            ["Términos publicados", r.terminos],
          ].map(([k, v], i) => (
            <div
              key={k}
              className={`px-4 py-3 ${i % 2 === 1 ? "border-l border-linea-suave" : ""} ${i >= 2 ? "border-t border-linea-suave sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}
            >
              <dt className="text-sm text-pizarra">{k}</dt>
              <dd className="cifras mt-0.5 font-serif text-[1.9rem] leading-none text-tinta">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section
        aria-labelledby="estado-fuentes"
        className={`aparece-2 mt-4 rounded-lg border px-4 py-3 ${caidas.length ? "border-lacre/25 bg-lacre-claro" : "border-notarial/25 bg-notarial-claro"}`}
      >
        <h2 id="estado-fuentes" className="flex items-start gap-2 font-semibold text-tinta">
          {caidas.length ? <IconoFallo className="mt-0.5 shrink-0 text-lacre" /> : <IconoCheck className="mt-0.5 shrink-0 text-notarial" />}
          {r.fuentesOk} de {r.fuentesTotal} fuentes consultadas
        </h2>
        {caidas.map((f) => (
          <p key={f.id} className="mt-1 pl-7 text-[0.95rem] text-tinta">
            {f.nombre} no respondió: consúltalo directo.{" "}
            {f.url ? (
              <a href={f.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-lacre underline">
                Abrir {f.nombre}
                <IconoExterno className="text-[13px]" />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </a>
            ) : null}
          </p>
        ))}
        <p className="mt-1 pl-7 text-sm">
          <Link href="/fuentes" className="font-medium text-tinta underline">
            Ver el estado de cada fuente
          </Link>
        </p>
      </section>

      <section aria-labelledby="con-novedad" className="mt-12">
        <h2 id="con-novedad" className="font-serif text-2xl tracking-tight text-tinta">
          Con novedades
        </h2>
        <FiltroBandeja total={conNovedad.length} paraRevisar={conNovedad.filter((x) => x.actuaciones.some((a) => a.paraRevisar)).length}>
        <div className="mt-4 space-y-5">
          {conNovedad.map((p) => {
            const nuevas = p.actuaciones.filter((a) => a.novedad);
            return (
              <article
                key={p.id}
                aria-labelledby={`t-${p.id}`}
                data-revisar={nuevas.some((a) => a.paraRevisar) ? "si" : "no"}
                className="rounded-xl border border-linea bg-papel"
              >
                <header className="border-b border-linea-suave px-4 py-4 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="cifras text-sm font-medium tracking-wide text-pizarra">{formatoRadicado(p.radicado)}</p>
                    {p.nuevo ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-notarial-claro px-2.5 py-0.5 text-[0.8125rem] font-semibold text-notarial-hondo">
                        <IconoNuevo className="text-[14px]" />
                        Proceso nuevo
                      </span>
                    ) : null}
                  </div>
                  <h3 id={`t-${p.id}`} className="mt-1 text-[1.15rem] font-semibold leading-snug text-tinta">
                    {p.demandante} <span className="font-normal text-pizarra">contra</span> {p.demandado}
                  </h3>
                  <p className="mt-0.5 text-[0.95rem] text-pizarra">
                    {p.clase}. {p.despacho} de {p.ciudad}.
                  </p>
                </header>
                <ol className="divide-y divide-linea-suave" aria-label={`${plural(nuevas.length, "novedad", "novedades")} del proceso`}>
                  {nuevas.map((a) => (
                    <li key={a.id} className="px-4 py-4 sm:px-5">
                      <ActuacionDetalle a={a} nivel={4} />
                    </li>
                  ))}
                </ol>
                <footer className="flex items-center justify-between gap-3 border-t border-linea-suave px-4 py-2 sm:px-5">
                  <span className="text-sm text-pizarra">{plural(p.actuaciones.length, "actuación", "actuaciones")} en el expediente</span>
                  <Link
                    href={`/proceso/${p.id}`}
                    className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-semibold text-notarial underline hover:text-notarial-hondo"
                  >
                    Ver expediente<span className="sr-only"> de {formatoRadicado(p.radicado)}</span>
                  </Link>
                </footer>
              </article>
            );
          })}
        </div>
        </FiltroBandeja>
      </section>

      {sinConsultar.length ? (
        <section aria-labelledby="sin-consultar" className="mt-12">
          <h2 id="sin-consultar" className="font-serif text-2xl tracking-tight text-tinta">
            No se pudieron consultar hoy
          </h2>
          <p className="mt-1 text-pizarra">Esto no significa que no haya novedades. Revísalos directamente.</p>
          <ul className="mt-4 space-y-3">
            {sinConsultar.map((p) => {
              const f = fuente(p.sinConsultar!);
              return (
                <li key={p.id} className="rounded-xl border border-lacre/30 bg-papel px-4 py-4 sm:px-5">
                  <p className="flex items-center gap-2 text-[0.95rem] font-semibold text-lacre">
                    <IconoFallo className="shrink-0" />
                    {f.nombre} no respondió
                  </p>
                  <p className="cifras mt-2 text-[0.95rem] font-semibold tracking-wide text-tinta">{formatoRadicado(p.radicado)}</p>
                  <p className="mt-0.5 font-semibold text-tinta">
                    {p.demandante} <span className="font-normal text-pizarra">contra</span> {p.demandado}
                  </p>
                  <p className="text-[0.95rem] text-pizarra">
                    {p.despacho} de {p.ciudad}. Última consulta exitosa: <span className="cifras">{fechaHora(f.ultimoExito)}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                    {f.url ? (
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center gap-1 font-semibold text-notarial underline hover:text-notarial-hondo"
                      >
                        Consultar en {f.nombre}
                        <IconoExterno className="text-[14px]" />
                        <span className="sr-only">(se abre en otra pestaña)</span>
                      </a>
                    ) : null}
                    <Link href={`/proceso/${p.id}`} className="inline-flex min-h-11 items-center font-medium text-tinta underline">
                      Ver lo último conocido
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="sin-novedad" className="mt-12">
        <h2 id="sin-novedad" className="font-serif text-2xl tracking-tight text-tinta">
          Sin novedades
        </h2>
        <p className="mt-1 text-pizarra">Se consultaron todas sus fuentes y no hubo cambios.</p>
        <ul className="mt-4 divide-y divide-linea-suave rounded-xl border border-linea bg-papel">
          {sinNovedad.map((p) => (
            <li key={p.id}>
              <Link
                href={`/proceso/${p.id}`}
                className="flex min-h-14 flex-col justify-center gap-0.5 px-4 py-3 no-underline hover:bg-piedra/60 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <span className="text-tinta">
                  <span className="flex items-center gap-1.5 font-medium">
                    <IconoCheck className="shrink-0 text-notarial" aria-hidden />
                    {p.clase}
                  </span>
                  <span className="block text-sm text-pizarra">
                    {p.despacho} de {p.ciudad}
                  </span>
                </span>
                <span className="cifras text-sm text-pizarra">{formatoRadicado(p.radicado)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
