import type { Metadata } from "next";
import { CORRIDA, FUENTES, resumenDelDia } from "@/data/demo";
import { fechaHora, fechaLarga, hora } from "@/lib/formato";
import { Estado } from "@/components/Estado";
import { IconoExterno } from "@/components/Iconos";

export const metadata: Metadata = { title: "Estado de las fuentes" };

export default function Fuentes() {
  const r = resumenDelDia();
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
      <header>
        <h1 className="font-serif text-[2.25rem] leading-tight tracking-tight text-tinta sm:text-[2.75rem]">Estado de las fuentes</h1>
        <p className="mt-2 max-w-[36rem] text-lg leading-relaxed text-pizarra">
          Se consultaron {r.fuentesOk} de {r.fuentesTotal} fuentes el {fechaLarga(CORRIDA.fecha)}, entre las {hora(CORRIDA.inicio)} y las {hora(CORRIDA.fin)}
        </p>
        <p className="mt-3 max-w-[36rem] text-[0.95rem] text-pizarra">
          Si una fuente no responde, sus procesos no aparecen como «sin novedades»: aparecen como «no se pudo consultar», con el enlace para revisarlos directamente.
        </p>
      </header>

      <ul className="mt-10 space-y-4">
        {FUENTES.map((f) => (
          <li key={f.id}>
            <article
              aria-labelledby={`f-${f.id}`}
              className={`rounded-xl border bg-papel p-4 sm:p-5 ${f.estado === "fallo" ? "border-lacre/40" : "border-linea"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 id={`f-${f.id}`} className="text-xl font-semibold text-tinta">
                    {f.nombre}
                  </h2>
                  <p className="text-sm text-pizarra">{f.nombreCompleto}</p>
                </div>
                <Estado estado={f.estado} />
              </div>

              <dl className="mt-4 grid gap-x-8 gap-y-3 text-[0.95rem] sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-pizarra">Qué aporta</dt>
                  <dd className="text-tinta">{f.aporta}</dd>
                </div>
                <div>
                  <dt className="text-sm text-pizarra">Límite conocido</dt>
                  <dd className="text-tinta">{f.limite}</dd>
                </div>
                <div>
                  <dt className="text-sm text-pizarra">Último intento</dt>
                  <dd className="cifras text-tinta">{fechaHora(f.ultimoIntento)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-pizarra">Último éxito</dt>
                  <dd className={`cifras ${f.estado === "fallo" ? "font-semibold text-lacre" : "text-tinta"}`}>{fechaHora(f.ultimoExito)}</dd>
                </div>
              </dl>

              <p className="mt-4 border-t border-linea-suave pt-3 text-[0.95rem] text-pizarra">{f.detalle}</p>
              {f.url ? (
                <a
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-1 font-semibold text-notarial underline hover:text-notarial-hondo"
                >
                  Ir a {f.nombre}
                  <IconoExterno className="text-[14px]" />
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </a>
              ) : null}
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
