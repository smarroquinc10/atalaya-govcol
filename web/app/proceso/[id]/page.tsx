import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROCESOS, fuente, proceso } from "@/data/demo";
import { FichaPestanas } from "@/components/FichaPestanas";
import { FichaLocal } from "@/components/CarteraLocal";
import { fechaCorta, fechaHora24, formatoRadicado } from "@/lib/formato";
import { Discrepancia, EnlaceDocumento } from "@/components/Actuacion";
import { RadicadoCopiable } from "@/components/BotonCopiar";
import { FormaEstado } from "@/components/Estado";
import { IconoExterno } from "@/components/Iconos";
import { Llamadas, Sello, SelloAbreviado } from "@/components/Sello";
import { SelloRevisar } from "@/components/portada/SelloRevisar";
import { TiraFuentes } from "@/components/TiraFuentes";
import { LecturaFicha, LecturaContenedor } from "@/components/Revision";

/*
  Ficha de proceso. Modo: operar. Plan en docs/diseno/sistema/plan-impacto.md, 4.3, y DESIGN.md 8.3.
  F1 carátula: el radicado es el objeto tipográfico de la página · F2 expediente numerado como un índice
  de expediente bien llevado · F3 nota de términos, fija en el margen.
*/

export function generateStaticParams() {
  return PROCESOS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/proceso/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = proceso(id);
  return { title: id === "local" ? "Proceso de mi cartera" : p ? `${p.alias}, radicado ${formatoRadicado(p.radicado)}` : "Proceso no encontrado" };
}

function numero(n: number) {
  return String(n).padStart(3, "0");
}

export default function Ficha(props:PageProps<"/proceso/[id]">) {
  return <Suspense fallback={<p className="p-4 text-ui">Cargando el expediente…</p>}><ContenidoFicha {...props}/></Suspense>;
}
async function ContenidoFicha({ params }: PageProps<"/proceso/[id]">) {
  const { id } = await params;
  const p = proceso(id);
  if (id === "local") return <FichaLocal />;
  if (!p) notFound();

  // Orden cronológico para numerar (la primera actuación es 001); se muestra de la más reciente a la más antigua.
  const cronologico = [...p.actuaciones].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const numeradas = cronologico.map((a, i) => ({ a, n: i + 1 })).reverse();
  const caida = p.sinConsultar ? fuente(p.sinConsultar) : null;
  const datos: [string, string][] = [
    ["Alias", p.alias],
    ["Despacho", `${p.despacho} de ${p.ciudad}`],
    ["Clase de proceso", p.clase],
    ["Especialidad", p.especialidad],
    ["Plataforma del expediente", p.plataforma.nombre],
  ];

  return (
    <div>
      {/* F1 · Carátula */}
      <header className="border-b-2 border-filete-fuerte bg-hoja">
        <div className="mx-auto max-w-pagina px-4 pb-10 pt-4 sm:px-6 lg:px-8 lg:pb-12">
          <Link href="/bandeja" className="inline-flex min-h-fila items-center text-ui">
            Volver a la bandeja
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-8">
              <p className="text-ui font-medium text-texto-2">Radicado</p>
              <div className="mt-2">
                <RadicadoCopiable valor={p.radicado} />
              </div>
              <h1 className="titular mt-10 text-titulo-2 sm:text-titulo-1">
                {p.demandante} <em className="font-normal text-texto-2">contra</em> {p.demandado}
              </h1>
              <p className="mt-2 text-meta text-texto-2">Partes ficticias de demostración.</p>
            </div>

            <dl className="self-end border-t border-filete-fuerte lg:col-span-4">
              {datos.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 border-b border-filete py-2.5 lg:grid-cols-1">
                  <dt className="text-meta text-texto-2">{k}</dt>
                  <dd className="text-ui text-texto">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-10">
            <h2 className="mb-2 text-ui font-medium text-texto">Fuentes de este proceso</h2>
            <TiraFuentes modo="proceso" aplican={p.fuentes} caida={p.sinConsultar} etiqueta="Fuentes que cubren este proceso y su estado en la consulta del 11 de diciembre de 2026" />
          </div>

          {caida ? (
            <div role="note" className="banda-falla mt-6 grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2">
              <FormaEstado forma="fallo" className="mt-1.5" />
              <div className="text-ui">
                <p className="font-semibold">No pudimos consultar {caida.nombre}. No sabemos si hubo cambios en este proceso.</p>
                <p className="cifras mt-1 text-texto">
                  Lo que ve abajo es lo último conocido, consultado el {fechaHora24(caida.ultimoExito)}. Atalaya lo intentará de nuevo; mientras tanto, consulte directamente en {caida.nombre}.
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <a
              href={p.plataforma.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sello bg-noche-2 px-6 text-cuerpo font-semibold text-noche-texto no-underline hover:bg-noche"
            >
              Abrir portal oficial de {p.plataforma.nombre}
              <IconoExterno className="size-4" />
              <span className="sr-only">, fuente externa, se abre en otra pestaña</span>
            </a>
            <p className="max-w-lectura text-meta text-texto-2">
              Atalaya no guarda copia del expediente. El enlace lo lleva a la plataforma oficial donde reposa.
            </p>
          </div>
        </div>
      </header>

      <FichaPestanas proceso={p}>
      <div className="mx-auto grid max-w-pagina gap-12 px-4 pt-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14 lg:px-8">
        {/* F2 · Expediente numerado */}
        <section aria-labelledby="expediente" className="min-w-0">
          <h2 id="expediente" className="titular text-titulo-2">
            Actuaciones
          </h2>
          <p className="mt-1 text-ui text-texto-2">
            De la más reciente a la más antigua. El número es el orden de la actuación en el expediente.
          </p>

          <div className="mt-6 border border-filete bg-hoja">
            <div aria-hidden="true" className="hidden grid-cols-[3.5rem_8rem_minmax(0,1fr)] border-b border-filete-fuerte sm:grid">
              <span className="versalitas border-r border-filete px-3 py-2.5 text-texto-2">N.º</span>
              <span className="versalitas px-4 py-2.5 text-texto-2">Fecha de la actuación</span>
              <span className="versalitas py-2.5 pr-4 text-texto-2">Actuación</span>
            </div>

            {caida ? (
              <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] sm:grid-cols-[3.5rem_8rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="border-r border-dashed border-falla-grafico" />
                <p className="cifras col-span-1 px-4 py-4 text-ui text-falla-texto sm:col-span-2">
                  <span className="sigla">{caida.nombre}</span>: no se pudo consultar. Última consulta exitosa: {fechaHora24(caida.ultimoExito)}. Puede haber actuaciones posteriores que Atalaya aún no ve.
                </p>
              </div>
            ) : null}

            <ol reversed className="expediente">
              {numeradas.map(({ a, n }) => (
                <LecturaContenedor
                  key={a.id}
                  novedadId={a.novedad ? `${p.id}-${a.id}` : undefined}
                  id={`a-${a.id}`}
                  className="grid scroll-mt-6 grid-cols-[3.5rem_minmax(0,1fr)] border-t border-filete first:border-t-0 sm:grid-cols-[3.5rem_8rem_minmax(0,1fr)] target:bg-hoja-2"
                >
                  <span aria-hidden="true" className="border-r border-filete px-3 pt-5 font-mono text-ui font-medium text-texto-titular">
                    {numero(n)}
                  </span>
                  <p className="hidden px-4 pt-5 text-ui sm:block">
                    <time dateTime={a.fecha} className="cifras text-texto">
                      {fechaCorta(a.fecha)}
                    </time>
                  </p>
                  <div className="min-w-0 px-4 pb-6 pt-5 sm:pl-0">
                    <p className="sr-only">Actuación número {n}.</p>
                    <p className="text-meta text-texto-2 sm:hidden">
                      <time dateTime={a.fecha} className="cifras">
                        {fechaCorta(a.fecha)}
                      </time>
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <h3 className="text-cuerpo font-semibold text-texto">{a.tipo}</h3>
                      {a.novedad && a.paraRevisar ? <SelloRevisar /> : null}
                      {a.novedad ? <LecturaFicha id={`${p.id}-${a.id}`} ancla={`a-${a.id}`} /> : null}
                    </div>
                    <blockquote aria-label="Texto del despacho" className="texto-original mt-3 text-cuerpo text-texto">
                      {a.original}
                      <Llamadas n={a.procedencias.length} />
                    </blockquote>
                    <p className="mt-2 max-w-lectura text-ui text-texto-2">
                      <span className="rotulo-voz">Explicación en lenguaje claro: </span>
                      {a.claro}
                    </p>
                    <p className="mt-1 text-meta text-texto-2">Explicación redactada por un modelo de lenguaje. Puede contener errores. El texto original está al lado y es el que vale.</p>
                    <Discrepancia a={a} />
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <SelloAbreviado procedencias={a.procedencias} />
                      <EnlaceDocumento a={a} />
                    </div>
                    <details className="procedencia mt-3">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center text-meta text-enlace underline decoration-1 underline-offset-4">
                        Ver la procedencia completa
                      </summary>
                      <Sello procedencias={a.procedencias} />
                    </details>
                  </div>
                </LecturaContenedor>
              ))}
            </ol>
          </div>
          <p className="mt-3 text-meta text-texto-2">Explicación redactada por un modelo de lenguaje. Puede contener errores. El texto original está al lado y es el que vale.</p>
        </section>

        {/* F3 · Nota de términos, fija en el margen */}
        <aside aria-label="Notas sobre esta ficha">
          <div className="grid gap-6 lg:sticky lg:top-6">
            <div className="border-t border-filete-fuerte pt-3">
              <p className="versalitas text-texto-2">Nota</p>
              <p className="mt-2 text-ui text-texto">
                Atalaya no cuenta términos. Las fechas de esta ficha son las de las actuaciones y las de nuestras consultas; el cómputo de términos se hace sobre el expediente oficial.
              </p>
            </div>
            <div className="border-t border-filete pt-3">
              <p className="text-ui text-texto-2">
                Atalaya no sirve para radicar memoriales. Preséntelos por el canal que indique el despacho.
              </p>
            </div>
          </div>
        </aside>
      </div>
      </FichaPestanas>
    </div>
  );
}
