import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROCESOS, fuente, proceso } from "@/data/demo";
import { fechaHora, formatoRadicado } from "@/lib/formato";
import { ActuacionDetalle } from "@/components/Actuacion";
import { BotonCopiar } from "@/components/BotonCopiar";
import { IconoExterno, IconoFallo } from "@/components/Iconos";

export function generateStaticParams() {
  return PROCESOS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/proceso/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = proceso(id);
  return { title: p ? `Expediente ${formatoRadicado(p.radicado)}` : "Proceso no encontrado" };
}

export default async function Ficha({ params }: PageProps<"/proceso/[id]">) {
  const { id } = await params;
  const p = proceso(id);
  if (!p) notFound();

  const actuaciones = [...p.actuaciones].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const caida = p.sinConsultar ? fuente(p.sinConsultar) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pt-10">
      <Link href="/bandeja" className="inline-flex min-h-11 items-center text-[0.95rem] font-medium text-notarial underline">
        Volver a la bandeja
      </Link>

      <header className="mt-4">
        <p className="text-[0.95rem] text-pizarra">Radicado</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <p className="cifras font-serif text-[1.55rem] leading-tight tracking-wide text-tinta sm:text-[1.85rem]">{formatoRadicado(p.radicado)}</p>
          <BotonCopiar valor={p.radicado} etiqueta="Copiar radicado" />
        </div>
        <h1 className="mt-4 font-serif text-[1.9rem] leading-tight tracking-tight text-tinta sm:text-[2.3rem]">
          {p.demandante} <span className="italic text-pizarra">contra</span> {p.demandado}
        </h1>
        <p className="mt-2 text-sm text-pizarra">Partes ficticias de demostración.</p>

        <dl className="mt-6 grid gap-x-8 gap-y-4 rounded-xl border border-linea bg-papel p-4 sm:grid-cols-2 sm:p-5">
          <div>
            <dt className="text-sm text-pizarra">Despacho</dt>
            <dd className="font-medium text-tinta">
              {p.despacho} de {p.ciudad}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-pizarra">Clase de proceso</dt>
            <dd className="font-medium text-tinta">{p.clase}</dd>
          </div>
          <div>
            <dt className="text-sm text-pizarra">Especialidad</dt>
            <dd className="font-medium text-tinta">{p.especialidad}</dd>
          </div>
          <div>
            <dt className="text-sm text-pizarra">Fuentes que lo cubren</dt>
            <dd className="font-medium text-tinta">{p.fuentes.map((f) => fuente(f).nombre).join(", ")}</dd>
          </div>
        </dl>

        <a
          href={p.plataforma.url}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-md bg-notarial px-5 font-semibold text-white no-underline hover:bg-notarial-hondo"
        >
          Abrir expediente en {p.plataforma.nombre}
          <IconoExterno className="text-[17px]" />
          <span className="sr-only">(se abre en otra pestaña)</span>
        </a>
        <p className="mt-2 text-sm text-pizarra">Algunas plataformas piden iniciar sesión o solicitar acceso. Atalaya no lo hace por ti.</p>
      </header>

      {caida ? (
        <div role="note" className="mt-8 rounded-lg border border-lacre/25 bg-lacre-claro px-4 py-3">
          <p className="flex items-start gap-2 font-semibold text-tinta">
            <IconoFallo className="mt-0.5 shrink-0 text-lacre" />
            {caida.nombre} no respondió en la consulta de hoy
          </p>
          <p className="mt-1 pl-7 text-[0.95rem] text-tinta">
            Puede haber actuaciones nuevas. Lo que ves abajo es lo último conocido, consultado el <span className="cifras">{fechaHora(caida.ultimoExito)}</span>
          </p>
        </div>
      ) : null}

      <section aria-labelledby="expediente" className="mt-12">
        <h2 id="expediente" className="font-serif text-2xl tracking-tight text-tinta">
          Expediente
        </h2>
        <p className="mt-1 text-pizarra">Actuaciones en orden, de la primera a la más reciente. Cada una con su documento y su fuente.</p>
        <ol className="mt-6">
          {actuaciones.map((a, i) => (
            <li key={a.id} className="relative grid grid-cols-[2.25rem_1fr] gap-3 pb-8 sm:grid-cols-[2.75rem_1fr] sm:gap-4">
              {i < actuaciones.length - 1 ? (
                <span aria-hidden className="absolute bottom-0 left-[1.125rem] top-10 w-px bg-linea sm:left-[1.375rem]" />
              ) : null}
              <span
                aria-hidden
                className={`cifras relative grid size-9 place-items-center rounded-full border text-sm font-semibold sm:size-11 sm:text-base ${
                  a.novedad ? "border-notarial bg-notarial text-white" : "border-linea bg-papel text-tinta"
                }`}
              >
                {i + 1}
              </span>
              <div className={`min-w-0 rounded-xl border bg-papel p-4 sm:p-5 ${a.novedad ? "border-notarial/40" : "border-linea"}`}>
                <p className="sr-only">Actuación número {i + 1}.</p>
                {a.novedad ? <p className="mb-1.5 text-sm font-semibold text-notarial">Nueva en el informe de hoy</p> : null}
                <ActuacionDetalle a={a} nivel={3} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
