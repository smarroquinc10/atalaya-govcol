import { metadataForRoute, jsonLdForRoute, serializeJsonLd } from "@/lib/seo";
export const metadata = metadataForRoute("/");
import Link from "next/link";
import { Convergencia } from "@/components/portada/Convergencia";
import { SelloRevisar } from "@/components/portada/SelloRevisar";
import { SIGLA } from "@/components/portada/siglas";
import { MarcaGovcol } from "@/components/marca/Marca";
import { PROCESOS, fuente } from "@/data/demo";
import { fechaHora24 } from "@/lib/formato";

/*
  Portada. Modo: persuadir. Plan en docs/diseno/sistema/plan-impacto.md, 4.1.
  S1 tapa nocturna con el producto vivo · S2 cifras del reto con su fuente · S3 anatomía de la
  procedencia · S4 lo que Atalaya no hace · S5 cierre con la marca completa.
  Cifras: SOLO las cuatro del planteamiento oficial del reto. No agregar otras.
*/

const CIFRAS = [
  { prefijo: null, cifra: "6234", unidad: null, texto: "despachos judiciales hay en el país." },
  {
    prefijo: "Más de",
    cifra: "4800",
    unidad: null,
    texto: "despachos tienen implementado el Sistema de Gestión de Documentos Electrónicos (SGDE).",
  },
  { prefijo: "Más de", cifra: "700", unidad: null, texto: "despachos pertenecen a la jurisdicción de lo contencioso administrativo." },
  {
    prefijo: "Más de",
    cifra: "4,9",
    unidad: "millones",
    texto: "de procesos se gestionan en SAMAI, el sistema de lo contencioso administrativo.",
  },
];

const LEYENDA = [
  { n: "1", texto: "El texto del despacho, tal como lo publicó." },
  { n: "2", texto: "La explicación en lenguaje claro, aparte y rotulada." },
  { n: "3", texto: "De qué fuente salió y cuándo se consultó." },
  { n: "4", texto: "El enlace al original, en la plataforma oficial." },
];

function Numero({ n }: { n: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-grid size-6 shrink-0 place-items-center rounded-sello border border-filete-fuerte font-mono text-meta font-medium text-texto-titular"
    >
      {n}
    </span>
  );
}

function BotonBandeja({ sobreNoche = false }: { sobreNoche?: boolean }) {
  return (
    <Link
      href="/bandeja"
      className={`inline-flex min-h-12 items-center rounded-sello px-6 text-cuerpo font-semibold no-underline ${
        sobreNoche ? "bg-hoja text-texto-titular hover:bg-hoja-2" : "bg-noche-2 text-noche-texto hover:bg-noche"
      }`}
    >
      Ver la bandeja de demostración
    </Link>
  );
}

export default function Portada() {
  // Ítem real de la demostración para la anatomía del sello.
  const proc = PROCESOS.find((p) => p.actuaciones.some((a) => a.novedad && a.procedencias.length > 1 && a.paraRevisar)) ?? PROCESOS[0];
  const act = proc.actuaciones.find((a) => a.novedad && a.procedencias.length > 1 && a.paraRevisar) ?? proc.actuaciones[0];
  const proc0 = act.procedencias[0];
  const fuente0 = fuente(proc0.fuente);

  return (
    <div className="portada"><Link className="enlace-tactil" href="/registrar#varios">Cargar varios procesos (Excel o CSV)</Link><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(jsonLdForRoute("/"))}} />
      {/* S1 · Tapa */}
      <section aria-labelledby="titulo-tapa" className="sobre-noche overflow-hidden bg-noche text-noche-texto">
        <div className="mx-auto grid max-w-pagina gap-10 px-4 pt-12 sm:px-6 lg:min-h-[calc(100svh-10rem)] lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-16">
          <div className="lg:col-span-6 lg:self-start lg:pb-16 lg:pt-14">
            <h1 id="titulo-tapa" className="text-tapa font-semibold text-noche-texto">
              <span className="block">Seis fuentes.</span> <span className="block">Una sola bandeja.</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-titulo-3 text-noche-texto-2">
              Atalaya reúne las fuentes judiciales y muestra las actuaciones con su procedencia. Puede consultar procesos en vivo
              y guardar su cartera en este navegador. El resumen de ejemplo usa datos ficticios; no hay acceso a su buzón ni vigilancia automática.
            </p>
            <form action="/consulta" method="get" role="search" aria-label="Consultar un proceso por número de radicación" className="mt-8 max-w-[34rem]">
              <label htmlFor="radicado-portada" className="block text-ui font-semibold text-noche-texto">Número de radicación (23 dígitos)</label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input id="radicado-portada" name="radicado" inputMode="numeric" autoComplete="off" required minLength={23} maxLength={30} placeholder="Ej.: 00000000000020990000100" className="min-h-12 w-full rounded border border-noche-texto-2 bg-white px-3 text-cuerpo text-black" />
                <button type="submit" className="min-h-12 shrink-0 rounded bg-white px-5 text-cuerpo font-semibold text-black">Consultar</button>
              </div>
              <p className="mt-2 text-ui text-noche-texto-2">Consulte en CPNU o SAMAI con su cuenta. <a href="/ingresar" className="underline text-noche-texto">Ingresar a mi cuenta</a></p>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
              <BotonBandeja sobreNoche />
              <a href="#procedencia" className="inline-flex min-h-11 items-center text-cuerpo text-noche-texto">
                Cómo se cita cada dato
              </a>
            </div>
            <p className="mt-6 max-w-[34rem] text-ui text-noche-texto-2">
              Ejemplos con datos ficticios. El cálculo de términos requiere que usted confirme la notificación y la norma aplicable. Atalaya no es un canal de notificación. Las notificaciones válidas son las que hace el despacho por los medios que señala la ley.
            </p>
          </div>
          <div className="-mx-4 sm:mx-0 lg:col-span-6 lg:self-end">
            <div className="mx-auto max-w-[30rem] px-4 sm:px-0 lg:mr-0">
              <Convergencia />
            </div>
          </div>
        </div>
      </section>

      {/* S2 · Escala del problema, con las cuatro cifras reales del reto */}
      <section aria-labelledby="titulo-escala" className="bg-lienzo">
        <div className="mx-auto grid max-w-pagina gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-24">
          <div className="lg:col-span-4">
            <h2 id="titulo-escala" className="titular text-titulo-1">
              Lo que hoy cuesta seguir un proceso
            </h2>
            <p className="mt-5 max-w-[26rem] text-cuerpo text-texto-2">
              Hoy un abogado revisa estas plataformas una por una, proceso por proceso. Atalaya reúne las consultas que usted solicita. No reemplaza la revisión en las plataformas oficiales.
            </p>
          </div>
          <div className="lg:col-span-8">
            <dl className="border-t-2 border-filete-fuerte">
              {CIFRAS.map((c) => (
                <div
                  key={c.cifra}
                  className="grid gap-x-8 gap-y-2 border-b border-filete py-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:items-end"
                >
                  <dt className="cifras text-texto-titular">
                    {c.prefijo ? <span className="block text-ui text-texto-2">{c.prefijo}</span> : null}
                    <span className="text-cifra font-semibold">
                      {c.cifra}
                      {c.unidad ? null : <sup className="llamada llamada-cifra" aria-label="Fuente 1">¹</sup>}
                    </span>
                    {c.unidad ? (
                      <span className="ml-2 text-titulo-3 font-semibold">
                        {" "}{c.unidad}
                        <sup className="llamada llamada-cifra" aria-label="Fuente 1">¹</sup>
                      </span>
                    ) : null}
                  </dt>
                  <dd className="max-w-[30rem] text-cuerpo text-texto sm:pb-1.5">{c.texto}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 flex gap-2 text-meta text-texto-2">
              <span className="font-display font-semibold text-texto-titular">1</span>
              <span>Fuente: planteamiento oficial del reto de la Rama Judicial, GovCol 2026.</span>
            </p>
          </div>
        </div>
      </section>

      {/* S3 · Anatomía de la procedencia */}
      <section id="procedencia" aria-labelledby="titulo-procedencia" className="scroll-mt-4 border-y border-filete bg-hoja">
        <div className="anatomia mx-auto grid max-w-pagina gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-24">
          <div className="lg:col-span-12">
            <h2 id="titulo-procedencia" className="titular max-w-[22ch] text-titulo-1">
              Cada dato dice de dónde salió
            </h2>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t-2 border-filete-fuerte pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-titulo-3 font-semibold text-texto">{act.tipo}</p>
                {act.paraRevisar ? <SelloRevisar /> : null}
              </div>
              <p className="mt-1 text-meta text-texto-2">
                {proc.despacho}, {proc.ciudad}
              </p>

              <div data-parte="1" className="parte mt-6 grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4">
                <Numero n="1" />
                <div>
                  <p className="rotulo-voz">Texto del despacho</p>
                  <blockquote className="mt-1 font-display text-titulo-2 font-normal text-texto">
                    {act.original}<span className="llamada text-texto-titular">1</span>
                  </blockquote>
                </div>
              </div>

              <div data-parte="2" className="parte mt-6 grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4">
                <Numero n="2" />
                <div>
                  <p className="rotulo-voz">Explicación en lenguaje claro</p>
                  <p className="mt-1 text-cuerpo text-texto">{act.claro}</p>
                  <p className="mt-2 text-meta text-texto-2">Explicación redactada por un modelo de lenguaje. Puede contener errores. El texto original se muestra junto a la explicación y es el que prevalece.</p>
                </div>
              </div>

              <div className="mt-6 border-t border-dashed border-filete pt-4">
                <div data-parte="3" className="parte grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4">
                  <Numero n="3" />
                  <p className="cifras text-ui text-texto-2">
                    <span className="font-display font-semibold text-texto-titular">1</span> <span className="sigla text-texto">{SIGLA[proc0.fuente]}</span>{" "}
                    {fuente0.nombreCompleto}. Consultado el {fechaHora24(proc0.consultado)}, hora de Colombia.
                    {act.procedencias.length > 1 ? ` La misma actuación aparece en ${act.procedencias.length} fuentes y se muestra una sola vez.` : ""}
                  </p>
                </div>
                <div data-parte="4" className="parte mt-3 grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4">
                  <Numero n="4" />
                  {proc0.url ? (
                    <a href={proc0.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-ui font-medium">
                      Abrir portal oficial de {fuente0.nombre} (fuente externa)
                    </a>
                  ) : (
                    <p className="text-ui text-texto-2">El original está en su buzón de correo.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <h3 className="versalitas text-texto-2">Cómo leerlo</h3>
            <ol className="mt-3 border-t border-filete-fuerte">
              {LEYENDA.map((l) => (
                <li key={l.n} data-ley={l.n} className="flex gap-4 border-b border-filete py-4">
                  <Numero n={l.n} />
                  <span className="text-cuerpo text-texto">{l.texto}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-ui text-texto-2">
              Cada dato lleva su fuente y la hora de consulta, y el enlace al original cuando la fuente lo tiene.
            </p>
          </div>
        </div>
      </section>

      {/* S5 · Cierre */}
      <section aria-labelledby="titulo-cierre" className="sobre-noche bg-noche-2 text-noche-texto">
        <div className="mx-auto grid max-w-pagina gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-end lg:gap-8 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <MarcaGovcol tono="negativo" className="block h-auto w-full max-w-120" />
          </div>
          <div className="lg:col-span-6">
            <h2 id="titulo-cierre" className="text-titulo-1 font-medium text-noche-texto text-balance">
              Atalaya reúne en una sola bandeja lo que publican las fuentes judiciales y dice de dónde salió cada dato.
            </h2>
            <div className="mt-8">
              <BotonBandeja sobreNoche />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
