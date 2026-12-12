import type { EstadoFuente } from "@/data/demo";

/*
  Indicador de estado de fuente (DESIGN.md 8.4). La forma dice el estado aunque no se vea el color:
  círculo con chulo = consultada; triángulo = con fallas; cuadrado lleno = no respondió;
  anillo hueco con guion = no aplica. Mide 10 px y va centrada con la primera línea del texto.
*/
export type Forma = EstadoFuente | "no-aplica";

const TEXTO: Record<Forma, string> = {
  consultada: "Respondió",
  parcial: "Con fallas",
  fallo: "No respondió",
  "no-aplica": "No cubre este proceso",
};

const COLOR: Record<Forma, string> = {
  consultada: "text-conforme-grafico",
  parcial: "text-falla-grafico",
  fallo: "text-falla-grafico",
  "no-aplica": "text-neutro-grafico",
};

export function FormaEstado({ forma, className = "", color, chulo = "#fff" }: { forma: Forma; className?: string; color?: string; chulo?: string }) {
  return (
    <svg viewBox="0 0 10 10" className={`size-2.5 shrink-0 ${color ?? COLOR[forma]} ${className}`} aria-hidden="true" focusable="false">
      {forma === "consultada" ? (
        <>
          <circle cx="5" cy="5" r="5" fill="currentColor" />
          <path d="M2.8 5.2 4.3 6.6 7.3 3.6" fill="none" stroke={chulo} strokeWidth="1.3" />
        </>
      ) : forma === "parcial" ? (
        <path d="M5 0.6 9.6 9.4H0.4Z" fill="currentColor" />
      ) : forma === "fallo" ? (
        <rect x="0.5" y="0.5" width="9" height="9" fill="currentColor" />
      ) : (
        <>
          <circle cx="5" cy="5" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M3 5h4" stroke="currentColor" strokeWidth="1.3" />
        </>
      )}
    </svg>
  );
}

export function Estado({ estado, texto }: { estado: Forma; texto?: string }) {
  const tinta = estado === "fallo" || estado === "parcial" ? "text-falla-texto" : estado === "no-aplica" ? "text-neutro-texto" : "text-conforme-texto";
  return (
    <span className={`inline-flex items-center gap-2 text-ui font-medium ${tinta}`}>
      <FormaEstado forma={estado} />
      {texto ?? TEXTO[estado]}
    </span>
  );
}
