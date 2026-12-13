import { metadataForRoute, jsonLdForRoute, serializeJsonLd } from "@/lib/seo";
export const metadata = metadataForRoute("/fuentes");
import { ReintentosFuente } from '@/components/ReintentosFuente';
import { CORRIDA, FUENTES, HISTORIAL, PROCESOS, type Fuente, type ResultadoManana } from "@/data/demo";
import { fechaCorta, fechaHora24, hora24, plural } from "@/lib/formato";
import { Estado, FormaEstado } from "@/components/Estado";
import { IconoExterno } from "@/components/Iconos";
import { SIGLA } from "@/components/portada/siglas";



/*
  Estado de las fuentes. Modo: operar, página pública. Plan en docs/diseno/sistema/plan-impacto.md, 4.5.
  Es el tablero de control resuelto como acta de consulta: E1 tapa nocturna (la única de una
  pantalla de trabajo, porque declara el estado del sistema) con la pista de la corrida · E2 registro
  de cada fuente con su historial de mañanas. Último intento y último éxito nunca se funden.
*/

const MINUTOS = 40; // 06:00 → 06:40
const inicio = new Date(CORRIDA.inicio).getTime();
const fraccion = (v: string) => Math.min(1, Math.max(0, (new Date(v).getTime() - inicio) / 60000 / MINUTOS));
const pct = (v: string) => `${(fraccion(v) * 100).toFixed(2)}%`;
const MARCAS = Array.from({ length: MINUTOS / 5 + 1 }, (_, i) => i * 5);

const PALABRA = ["Ninguna", "Una", "Dos", "Tres", "Cuatro", "Cinco", "Seis"];

function Pista() {
  return (
    <figure className="pista pista-animada mt-10" aria-labelledby="pista-titulo">
      <figcaption id="pista-titulo" className="flex flex-wrap items-baseline justify-between gap-2 text-ui text-noche-texto">
        <span className="font-medium">Línea de tiempo de la consulta</span>
        <span className="cifras text-meta text-noche-texto-2">Cada trazo va de las 06:00 a la hora del último intento de esa fuente</span>
      </figcaption>
      <div className="relative mt-4 [--col:4.25rem] sm:[--col:5.5rem]">
        {/* Retícula vertical cada 5 minutos */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-(--col)">
          {MARCAS.map((m) => (
            <span key={m} className="absolute inset-y-0 w-px bg-noche-filete" style={{ left: `${(m / MINUTOS) * 100}%` }} />
          ))}
        </div>
        <ol aria-label="Hora del último intento de cada fuente" className="relative">
          {FUENTES.filter(f => !f.sinAutomatica).map((f) => {
            const falla = f.estado === "fallo";
            const fin = f.ultimoIntento;
            return (
              <li
                key={f.id}
                className="grid h-11 grid-cols-[var(--col)_minmax(0,1fr)] items-center border-b border-noche-filete first:border-t"
                style={{ "--frac": fraccion(fin) } as React.CSSProperties}
              >
                <span className="sigla text-noche-texto">{SIGLA[f.id]}</span>
                <span className="relative block h-full">
                  <span
                    aria-hidden="true"
                    className={`trazo-pista absolute left-0 top-1/2 h-0.5 -translate-y-1/2 ${falla ? "bg-noche-falla" : "bg-noche-texto"}`}
                    style={{ width: pct(fin) }}
                  />
                  {falla && f.intentos
                    ? f.intentos.slice(0, -1).map((t) => (
                        <span key={t} aria-hidden="true" className="marca-pista absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-noche-falla" style={{ left: pct(t) }} />
                      ))
                    : null}
                  <span className="marca-pista absolute top-1/2 flex -translate-y-1/2 items-center gap-2" style={{ left: `calc(${pct(fin)} - 0.375rem)` }}>
                    <FormaEstado
                      forma={f.estado}
                      className="size-3"
                      color={falla ? "text-noche-falla" : "text-noche-texto"}
                      chulo="#1b2a49"
                    />
                    <span className={`cifras font-mono text-meta ${falla ? "text-noche-falla" : "text-noche-texto-2"}`}>
                      {hora24(fin)}
                      <span className="sr-only">{falla ? `, no respondió tras ${f.intentos?.length ?? 1} intentos` : ", respondió"}</span>
                      {falla ? <span aria-hidden="true"> · {f.intentos?.length ?? 1} intentos</span> : null}
                    </span>
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        {/* Eje */}
        <div aria-hidden="true" className="relative ml-(--col) h-6">
          {MARCAS.map((m, i) => (
            <span
              key={m}
              className={`cifras absolute top-1.5 font-mono text-micro text-noche-texto-2 ${i === 0 ? "" : i === MARCAS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"} ${i % 2 ? "hidden sm:block" : ""}`}
              style={{ left: `${(m / MINUTOS) * 100}%` }}
            >
              06:{String(m).padStart(2, "0")}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

const GLIFO: Record<ResultadoManana, string> = {
  con: "Con información",
  sin: "Sin información",
  fallo: "No se pudo consultar",
};

function Glifo({ r }: { r: ResultadoManana }) {
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true" focusable="false">
      {r === "con" ? (
        <rect x="0.5" y="0.5" width="11" height="11" className="fill-texto-titular" />
      ) : r === "sin" ? (
        <rect x="1" y="1" width="10" height="10" fill="none" className="stroke-control" strokeWidth="1.25" />
      ) : (
        <path d="M1.5 1.5 10.5 10.5M10.5 1.5 1.5 10.5" className="stroke-falla-grafico" strokeWidth="1.75" />
      )}
    </svg>
  );
}

function Historial({ f }: { f: Fuente }) {
  const dias = HISTORIAL[f.id];
  return (
    <div>
      <p className="text-meta text-texto-2">Historial de {dias.length} consultas ficticias</p>
      <ol className="mt-1.5 flex gap-1.5" aria-label={`Historial de consultas de ${f.nombre}, datos ficticios de demostración`}>
        {dias.map((d) => (
          <li key={d.fecha} className="flex flex-col items-center gap-1">
            <Glifo r={d.resultado} />
            <span className="sr-only">
              {fechaCorta(d.fecha)}: {GLIFO[d.resultado]}
            </span>
          </li>
        ))}
      </ol>
      <p aria-hidden="true" className="cifras mt-1 text-micro text-texto-2">
        {fechaCorta(dias[0].fecha)} a {fechaCorta(dias[dias.length - 1].fecha)}
      </p>
    </div>
  );
}

export default function Fuentes() {
  const ok = FUENTES.filter((f) => !f.sinAutomatica && f.estado !== "fallo");
  const caidas = FUENTES.filter((f) => f.estado === "fallo");
  const ultimo = FUENTES.map((f) => f.ultimoIntento).sort().at(-1)!;

  return (
    <div><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(jsonLdForRoute("/fuentes"))}} />
      {/* E1 · Tapa del acta */}
      <header className="sobre-noche bg-noche-2 text-noche-texto">
        <div className="mx-auto max-w-pagina px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-16">
          <div className="flex flex-col gap-1 border-b border-noche-filete pb-3 sm:flex-row sm:items-baseline sm:justify-between">
            <h1 className="text-ui font-medium text-noche-texto">Estado de las fuentes</h1>
            <p className="cifras font-mono text-meta text-noche-texto-2">
              Acta de consulta · {fechaCorta(CORRIDA.fecha)}, {hora24(CORRIDA.inicio)} a {hora24(CORRIDA.fin)} (hora de Colombia)
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
            <p className="text-tapa font-semibold text-noche-texto lg:col-span-8">
              {caidas.length === 0
                ? `Las fuentes consultadas respondieron a las ${hora24(ultimo)} en este ejemplo ficticio.`
                : `${PALABRA[ok.length]} de las fuentes consultadas ${ok.length === 1 ? "respondió" : "respondieron"} en este ejemplo ficticio.`}
            </p>
            {caidas.length ? (
              <div className="lg:col-span-4 lg:self-end">
                {caidas.map((f) => (
                  <p key={f.id} className="cifras text-titulo-3 text-noche-texto-2">
                    <span className="font-semibold text-noche-falla">{f.nombre} no respondió</span>; los datos de {f.nombre} corresponden a la consulta del {fechaHora24(f.ultimoExito)}.
                  </p>
                ))}
              </div>
            ) : null}
          </div>

          <Pista />

          <p className="mt-8 max-w-lectura text-ui text-noche-texto-2">
            Cuando se muestra Sin novedades, la fuente respondió y no se detectaron cambios. Si no respondió, se informa por separado.
          </p>
        </div>
      </header>

      {/* E2 · Registro de cada fuente */}
      <section aria-labelledby="registro" className="mx-auto max-w-pagina px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="registro" className="titular text-titulo-2">
              Las seis fuentes, una por una
            </h2>
            <p className="mt-1 max-w-lectura text-ui text-texto-2">Modo demostración · Historial ficticio de consultas. Para revisar sus consultas, abra Estado de las fuentes en el pie de página.</p>
          </div>
          <ul aria-label="Convenciones del historial" className="flex flex-wrap gap-x-5 gap-y-1 text-meta text-texto-2">
            {(["con", "sin", "fallo"] as ResultadoManana[]).map((r) => (
              <li key={r} className="flex items-center gap-1.5">
                <Glifo r={r} />
                {GLIFO[r]}
              </li>
            ))}
          </ul>
        </div>

        <ol className="mt-6 border-t-2 border-filete-fuerte">
          {FUENTES.map((f) => {
            const falla = f.estado === "fallo";
            const procesos = PROCESOS.filter((p) => p.fuentes.includes(f.id)).length;
            return (
              <li
                key={f.id}
                id={`f-${f.id}`}
                className={`grid scroll-mt-6 gap-x-8 gap-y-5 border-b border-filete px-0 py-6 target:bg-hoja-2 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_auto] ${falla ? "border-b-falla-grafico" : ""}`}
              >
                <div>
                  <h3 className="flex items-baseline gap-3">
                    <span className="sigla text-cuerpo text-texto-titular">{SIGLA[f.id]}</span>
                    {f.nombre !== SIGLA[f.id] ? <span className="text-ui font-medium text-texto">{f.nombre}</span> : null}
                  </h3>
                  <p className="mt-1 text-meta text-texto-2">{f.nombreCompleto}</p>
                  <div className="mt-3">
                    {f.sinAutomatica ? <span className="text-ui text-neutro-texto">○ Sin consulta automática</span> : <Estado estado={f.estado} texto={falla ? "No respondió" : "Respondió"} />}
                    {falla && <ReintentosFuente />}
                  </div>
                </div>

                <div className="min-w-0">
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                    <div>
                      <dt className="text-meta text-texto-2">Último intento</dt>
                      <dd className="cifras text-ui text-texto">{f.sinAutomatica ? "Sin consulta automática" : fechaHora24(f.ultimoIntento)}</dd>
                    </div>
                    <div>
                      <dt className="text-meta text-texto-2">Última consulta exitosa</dt>
                      <dd className={`cifras text-ui ${falla ? "font-semibold text-falla-texto" : "text-texto"}`}>{f.sinAutomatica ? "Sin consulta automática" : fechaHora24(f.ultimoExito)}</dd>
                    </div>
                    <div>
                      <dt className="text-meta text-texto-2">{falla ? "Procesos sin consultar" : "Procesos que cubre"}</dt>
                      <dd className="cifras text-ui text-texto">{plural(procesos, "proceso", "procesos")}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 max-w-lectura text-ui text-texto">{f.aporta}</p>
                  <p className="mt-1 max-w-lectura text-ui text-texto-2">
                    <span className="font-medium text-texto">Límite conocido.</span> {f.limite}
                  </p>
                  <p className="mt-1 max-w-lectura text-meta text-texto-2">{f.detalle}</p>
                </div>

                <div className="flex flex-col gap-4 lg:items-end">
                  {!f.sinAutomatica ? <Historial f={f} /> : null}
                  {f.url ? (
                    <a href={f.url} target="_blank" rel="noreferrer" className="inline-flex min-h-fila items-center gap-1.5 text-ui font-medium">
                      Consultar en {f.nombre}
                      <IconoExterno className="size-3.5" />
                      <span className="sr-only">, fuente externa, se abre en otra pestaña</span>
                    </a>
                  ) : (
                    <p className="text-meta text-texto-2">Sin enlace público: el original está en su buzón.</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
