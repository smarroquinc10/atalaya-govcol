import Link from "next/link";
import { FUENTES, type FuenteId } from "@/data/demo";
import { hora24 } from "@/lib/formato";
import { SIGLA } from "./portada/siglas";
import { FormaEstado, type Forma } from "./Estado";

/*
  Tira de fuentes: el motivo de seis líneas que se vuelven una a escala media (plan-impacto 1.1).
  Seis celdas en el orden real de la corrida (CORREO 06:02 → SIUGJ 06:31). Cada celda dice su estado
  con forma y texto, nunca solo con color, y enlaza a su registro en /fuentes.
  Modos:
  - corrida: estado de la mañana y hora del último intento (bandeja).
  - proceso: qué fuentes cubren un proceso y cuál falló (ficha).
  - registro: qué fuentes consultaría Atalaya para un radicado nuevo (registrar).
  La coreografía (globals.css, .tira-fuentes) llena las celdas una vez, 80 ms cada una.
*/

type Modo =
  | { modo: "corrida" }
  | { modo: "proceso"; aplican: FuenteId[]; caida?: FuenteId }
  | { modo: "registro"; aplican: FuenteId[] };

function forma(id: FuenteId, m: Modo): Forma {
  const f = FUENTES.find((x) => x.id === id)!;
  if (f.sinAutomatica) return "no-aplica";
  if (m.modo === "corrida") return f.estado;
  if (!m.aplican.includes(id)) return "no-aplica";
  if (m.modo === "proceso" && m.caida === id) return "fallo";
  return "consultada";
}

function linea(id: FuenteId, fm: Forma, m: Modo): string {
  const f = FUENTES.find((x) => x.id === id)!;
  if (f.sinAutomatica) return "Sin consulta automática";
  if (m.modo === "registro") return fm === "no-aplica" ? "No aplica" : "Se consultará";
  if (fm === "no-aplica") return "No aplica";
  if (fm === "fallo") return "No respondió";
  return `Respondió ${hora24(f.ultimoIntento)}`;
}

export function TiraFuentes({ etiqueta, animada = false, ...m }: Modo & { etiqueta: string; animada?: boolean }) {
  return (
    <ul aria-label={etiqueta} className={`tira-fuentes grid grid-cols-3 border-l border-t border-filete bg-hoja sm:grid-cols-6 ${animada ? "tira-animada" : ""}`}>
      {FUENTES.map((f, i) => {
        const fm = forma(f.id, m as Modo);
        const falla = fm === "fallo";
        const apagada = fm === "no-aplica";
        const contenido = (
          <>
            <span className={`sigla ${apagada ? "text-texto-2" : "text-texto-titular"}`}>
              {SIGLA[f.id]}
              <span className="sr-only">, {f.nombreCompleto}:</span>
            </span>
            <span className={`mt-1 flex items-center gap-1.5 text-meta cifras ${falla ? "font-medium text-falla-texto" : "text-texto-2"}`}>
              <FormaEstado forma={fm} />
              {linea(f.id, fm, m as Modo)}
            </span>
          </>
        );
        const clase = `tira-celda flex min-h-fila flex-col justify-center border-b border-r border-filete px-3 py-2.5 ${falla ? "bg-falla-tinte" : ""}`;
        return (
          <li key={f.id} style={{ "--orden": i } as React.CSSProperties} className="flex">
            {m.modo === "registro" ? (
              <div className={`${clase} w-full`}>{contenido}</div>
            ) : (
              <Link href={`/fuentes#f-${f.id}`} className={`${clase} w-full no-underline hover:bg-hoja-2 ${falla ? "hover:bg-falla-tinte" : ""}`}>
                {contenido}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
