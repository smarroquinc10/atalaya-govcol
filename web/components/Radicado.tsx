import { soloDigitos } from "@/lib/formato";

/** Siete bloques del radicado de 23 dígitos: 5, 2, 2, 3, 4, 5 y 2. */
export const BLOQUES = [5, 2, 2, 3, 4, 5, 2] as const;

export function partirRadicado(r: string): string[] {
  const d = soloDigitos(r);
  const partes: string[] = [];
  let i = 0;
  for (const n of BLOQUES) {
    partes.push(d.slice(i, i + n));
    i += n;
  }
  return partes;
}

/**
 * Radicado completo como objeto tipográfico: siete bloques separados por hueco, no por espacios,
 * así al copiar salen los 23 dígitos seguidos. Solo se parte entre bloques (WCAG 1.4.10).
 */
export function Radicado({ valor, className = "" }: { valor: string; className?: string }) {
  return (
    <span className={`radicado ${className}`}>
      <span className="sr-only">Radicado </span>
      {partirRadicado(valor).map((b, i) => (
        <span key={i}>{b}</span>
      ))}
    </span>
  );
}
