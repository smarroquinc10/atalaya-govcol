import { CORRIDA, FUENTES, PROCESOS, fuente, resumenDelDia, type Actuacion, type Proceso } from "@/data/demo";
import { capitalizar, fechaHora24, fechaLarga, hora24 } from "@/lib/formato";
import { SelloRevisar } from "./SelloRevisar";
import { SIGLA } from "./siglas";

/*
  Tapa de la portada: seis líneas que se vuelven una.
  Seis filetes de 1 px, uno por fuente y en el orden real de la corrida de demo.ts, bajan de su
  sigla y convergen en una sola línea que entra al borde de una hoja. La hoja es la bandeja real
  (datos de demo.ts), no una captura. SAMAI no respondió: su línea va punteada y lo dice en texto.
  Movimiento: globals.css (.convergencia). Con movimiento reducido todo aparece en su sitio.
*/


// Escritorio: 480 × 236. Siglas escalonadas en altura; convergencia en (240, 200).
const ESCRITORIO = { ancho: 480, alto: 236, cx: 240, cy: 200 };
const ALTURAS = [26, 62, 14, 50, 20, 58];

// Celular: 320 × 130. Una fila de seis siglas alternadas en dos alturas; convergencia en (160, 108).
const CELULAR = { ancho: 320, alto: 130, cx: 160, cy: 108 };

function curva(x: number, y: number, cx: number, cy: number) {
  const medio = y + (cy - y) * 0.55;
  return `M${x} ${y} C${x} ${medio} ${cx} ${medio - 10} ${cx} ${cy}`;
}

function Figura({ celular = false }: { celular?: boolean }) {
  const g = celular ? CELULAR : ESCRITORIO;
  return (
    <svg
      viewBox={`0 0 ${g.ancho} ${g.alto}`}
      className="block h-auto w-full overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      {FUENTES.map((f, i) => {
        const fallo = f.estado === "fallo";
        let x: number;
        let y: number;
        if (celular) {
          x = 30 + i * 52;
          y = i % 2 === 0 ? 12 : 32;
        } else {
          x = 40 + i * 80;
          y = ALTURAS[i];
        }
        const inicioLinea = y + (celular ? 8 : 24);
        const d = curva(x, inicioLinea, g.cx, g.cy);
        const orden = { "--orden": i } as React.CSSProperties;
        return (
          <g key={f.id}>
            <g className="sigla-entra" style={orden}>
              <text
                x={x}
                y={y}
                textAnchor="middle"
                className="fill-noche-texto font-mono"
                fontSize={13}
                fontWeight={500}
                letterSpacing="0.04em"
              >
                {SIGLA[f.id]}
              </text>
              {celular ? null : (
                <text
                  x={x}
                  y={y + 16}
                  textAnchor="middle"
                  className={fallo ? "fill-noche-falla font-sans" : "fill-noche-texto-2 font-sans"}
                  fontSize={12}
                >
                  {fallo ? "no respondió" : hora24(f.ultimoIntento)}
                </text>
              )}
            </g>
            {fallo ? (
              // Línea punteada: lo que se ve de esta fuente es de la consulta anterior.
              <>
                <mask id={`revela-${f.id}-${celular ? "c" : "e"}`}>
                  <path d={d} pathLength={1} stroke="#fff" strokeWidth={4} fill="none" className="trazo-convergente" style={orden} />
                </mask>
                <path
                  d={d}
                  fill="none"
                  strokeWidth={1}
                  strokeDasharray="2 4"
                  className="stroke-noche-falla"
                  mask={`url(#revela-${f.id}-${celular ? "c" : "e"})`}
                />
              </>
            ) : (
              <path d={d} pathLength={1} fill="none" strokeWidth={1} className="trazo-convergente stroke-noche-trazo" style={orden} />
            )}
          </g>
        );
      })}
      {/* Las seis se vuelven una */}
      <path
        d={`M${g.cx} ${g.cy} V${g.alto}`}
        pathLength={1}
        fill="none"
        strokeWidth={2}
        className="trazo-convergente trazo-unico stroke-noche-texto"
      />
    </svg>
  );
}

function novedadesDeHoy(): { p: Proceso; a: Actuacion }[] {
  const lista = PROCESOS.flatMap((p) => p.actuaciones.filter((a) => a.novedad).map((a) => ({ p, a })));
  // Primero la que pide acción, como en la bandeja.
  return lista.sort((x, y) => Number(Boolean(y.a.paraRevisar)) - Number(Boolean(x.a.paraRevisar)));
}

/** Hoja de muestra: el resumen diario real de la demostración. */
function Hoja() {
  const r = resumenDelDia();
  const todas = novedadesDeHoy();
  const conRevisar = todas.find((n) => n.a.paraRevisar);
  const sinRevisar = todas.find((n) => !n.a.paraRevisar);
  const filas = [conRevisar, sinRevisar].filter(Boolean) as { p: Proceso; a: Actuacion }[];
  const fallida = FUENTES.find((f) => f.estado === "fallo");

  return (
    <article className="hoja-sube bg-hoja text-texto" aria-label="Muestra del resumen diario de la demostración">
      <header className="border-t-2 border-filete-fuerte px-5 pb-4 pt-5 sm:px-7">
        <p className="versalitas text-texto-2">Resumen diario</p>
        <p className="titular mt-1 text-titulo-2">{capitalizar(fechaLarga(CORRIDA.fecha))}</p>
        <p className="cifras mt-2 text-meta text-texto-2">
          Consulta ficticia terminada a las {hora24(CORRIDA.fin)}, hora de Colombia. {r.fuentesOk} de {r.fuentesTotal} fuentes con consulta automática {r.fuentesOk === 1 ? "respondió" : "respondieron"}. {r.actuaciones}{" "}
          novedades en {r.conNovedad} procesos.
        </p>
        {fallida ? (
          <p className="mt-2 flex items-start gap-2 text-meta text-falla-texto">
            <span aria-hidden="true" className="mt-1 size-2.5 shrink-0 bg-falla-grafico" />
            <span>
              {fallida.nombre} no respondió. Lo que ve de {fallida.nombre} es de la consulta del {fechaHora24(fallida.ultimoExito)}.
            </span>
          </p>
        ) : null}
      </header>
      <ol className="border-t border-filete-fuerte">
        {filas.map(({ p, a }) => (
          <li
            key={a.id}
            className="relative border-b border-filete px-5 py-5 sm:px-7"
          >
            {a.paraRevisar ? (
              // Barra de 4 px en el margen: se recorre el margen de un vistazo. Siempre con el sello de texto.
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-marca-ambar" />
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <p className="text-ui font-semibold text-texto">{a.tipo}</p>
              {a.paraRevisar ? <SelloRevisar /> : null}
            </div>
            <p className="mt-0.5 text-meta text-texto-2">
              {p.despacho}, {p.ciudad}
            </p>
            <p className="rotulo-voz mt-3">Texto del despacho</p>
            <blockquote className="mt-1 font-display text-titulo-3 font-normal text-texto">
              {a.original}<span className="llamada text-texto-titular">1</span>
            </blockquote>
            <p className="cifras mt-3 border-t border-dashed border-filete pt-2 text-meta text-texto-2">
              <span className="font-display font-semibold text-texto-titular">1</span>{" "}
              <span className="sigla text-texto">{SIGLA[a.procedencias[0].fuente]}</span> {fuente(a.procedencias[0].fuente).nombreCompleto}.
              Consultado {fechaHora24(a.procedencias[0].consultado)}.
            </p>
          </li>
        ))}
      </ol>
    </article>
  );
}

export function Convergencia() {
  return (
    <figure className="convergencia">
      <div className="hidden lg:block">
        <Figura />
      </div>
      <div className="lg:hidden">
        <Figura celular />
      </div>
      <figcaption className="sr-only">
        Atalaya reúne seis fuentes en una sola bandeja: {new Intl.ListFormat("es", { type: "conjunction" }).format(FUENTES.map((f) => f.nombre))}. En la consulta de demostración del{" "}
        {fechaLarga(CORRIDA.fecha)}, SAMAI no respondió.
      </figcaption>
      <Hoja />
    </figure>
  );
}
