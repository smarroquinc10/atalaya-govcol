import { FUENTES } from "@/data/demo";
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
        const fallo = false;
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
        Atalaya reúne seis fuentes en una sola bandeja: {new Intl.ListFormat("es", { type: "conjunction" }).format(FUENTES.map((f) => f.nombre))}.
      </figcaption>
    </figure>
  );
}
