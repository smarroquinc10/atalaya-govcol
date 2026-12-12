import { COMPACTA, HORIZONTAL } from "./trazos";

/*
  Marca de Atalaya en línea (SVG), a partir de la lámina de la diseñadora.
  - tono "claro": azul noche #1B2A49 sobre fondo claro; descriptor en pizarra #565E72.
  - tono "negativo": blanco sobre azul noche; descriptor en #B4BAC7 (7,32:1).
  El ámbar #F2B704 vive solo en el arco del reloj, en los dos tonos.
  Tamaños mínimos (DESIGN.md 11.2): completa con descriptor 320 px de ancho, compacta 120 px,
  símbolo solo 32 px.
*/

type Tono = "claro" | "negativo";

const TINTA: Record<Tono, string> = { claro: "#1B2A49", negativo: "#FFFFFF" };
const DESCRIPTOR: Record<Tono, string> = { claro: "#565E72", negativo: "#B4BAC7" };
const AMBAR = "#F2B704";

type Geometria = typeof HORIZONTAL | typeof COMPACTA;

function Ojo({ g, tinta }: { g: Geometria; tinta: string }) {
  return (
    <g fill="none">
      <path d={g.parpado} stroke={tinta} strokeWidth={g.trazo} strokeLinejoin="round" />
      <circle cx={g.iris.cx} cy={g.iris.cy} r={g.iris.r} stroke={tinta} strokeWidth={g.trazo} />
      <path d={g.arco} stroke={AMBAR} strokeWidth={g.trazoFino} strokeLinecap="butt" />
      <path d={g.manecillas} stroke={tinta} strokeWidth={g.trazoFino} strokeLinecap="butt" strokeLinejoin="round" />
    </g>
  );
}

interface Props {
  tono?: Tono;
  className?: string;
  /** Si la marca está dentro de un enlace que ya la nombra, se oculta al lector de pantalla. */
  decorativa?: boolean;
}

/** Marca completa con el descriptor «GOVCOL». Mínimo 320 px de ancho. */
export function MarcaGovcol({ tono = "claro", className, decorativa }: Props) {
  const g = HORIZONTAL;
  return (
    <svg
      viewBox={`0 0 ${g.ancho} ${g.alto}`}
      className={className}
      role={decorativa ? undefined : "img"}
      aria-label={decorativa ? undefined : "Atalaya GovCol"}
      aria-hidden={decorativa ? true : undefined}
      focusable="false"
    >
      <Ojo g={g} tinta={TINTA[tono]} />
      <path d={g.logotipo} fill={TINTA[tono]} />
      <path d={g.descriptor} fill={DESCRIPTOR[tono]} />
    </svg>
  );
}

/** Marca compacta, sin descriptor: encabezado de la aplicación. Mínimo 120 px de ancho. */
export function MarcaCompacta({ tono = "claro", className, decorativa }: Props) {
  const g = COMPACTA;
  return (
    <svg
      viewBox={`0 0 ${g.ancho} ${g.alto}`}
      className={className}
      role={decorativa ? undefined : "img"}
      aria-label={decorativa ? undefined : "Atalaya"}
      aria-hidden={decorativa ? true : undefined}
      focusable="false"
    >
      <Ojo g={g} tinta={TINTA[tono]} />
      <path d={g.logotipo} fill={TINTA[tono]} />
    </svg>
  );
}

/** Símbolo solo (ojo con reloj). Mínimo 32 px de ancho. */
export function Simbolo({ tono = "claro", className, decorativa = true }: Props) {
  const g = HORIZONTAL;
  return (
    <svg
      viewBox="0 0 187.54 103.28"
      className={className}
      role={decorativa ? undefined : "img"}
      aria-label={decorativa ? undefined : "Atalaya"}
      aria-hidden={decorativa ? true : undefined}
      focusable="false"
    >
      <Ojo g={g} tinta={TINTA[tono]} />
    </svg>
  );
}
