import { fuente, type Procedencia } from "@/data/demo";
import { fechaHora24 } from "@/lib/formato";
import { SIGLA } from "./portada/siglas";
import { IconoExterno } from "./Iconos";

/*
  Sello de procedencia (DESIGN.md 8.1): la firma visual de Atalaya. Es la cita de cada dato, al pie del
  contenido que respalda, tras un filete punteado. Una fuente por línea, en rejilla:
    1   SAMAI    Consultado 11 dic. 2026, 06:12    Ver actuación original (fuente externa)
  El número es el mismo de la llamada en voladita del texto del despacho. Por debajo de 640 px cada
  fuente ocupa dos líneas: número y sigla arriba; fecha y enlace abajo.
*/

function verbo(p: Procedencia) {
  return p.fuente === "correo" ? "Recibido" : "Consultado";
}

export function Sello({ procedencias, id }: { procedencias: Procedencia[]; id?: string }) {
  const varias = procedencias.length > 1;
  return (
    <div id={id} className="sello mt-5 border-t border-dashed border-filete pt-3">
      <p className={varias ? "text-meta font-medium text-texto" : "sr-only"}>
        {varias ? `Misma actuación en ${procedencias.length} fuentes` : "Procedencia"}
      </p>
      <ol className={`grid gap-y-1.5 ${varias ? "mt-2" : ""}`}>
        {procedencias.map((p, i) => {
          const f = fuente(p.fuente);
          return (
            <li
              key={p.fuente}
              className="grid grid-cols-[1.25rem_minmax(0,1fr)] items-baseline gap-x-2 text-meta sm:grid-cols-[1.25rem_4.75rem_13rem_minmax(0,1fr)]"
            >
              <span aria-hidden="true" className="cifras font-display font-semibold text-texto-titular">
                {i + 1}
              </span>
              <span className="sigla text-texto-titular">
                <span className="sr-only">Fuente: </span>
                {SIGLA[p.fuente]}
              </span>
              <span className="cifras col-start-2 text-texto-2 sm:col-start-auto">
                Modo demostración · {verbo(p).toLowerCase()} el {fechaHora24(p.consultado)} (simulado)
              </span>
              <span className="col-start-2 sm:col-start-auto">
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex min-h-fila items-center gap-1 text-enlace">
                    Verificar en la fuente oficial
                    <IconoExterno className="size-3 shrink-0" />
                    <span className="sr-only"> en {f.nombre}, se abre en otra pestaña</span>
                  </a>
                ) : (
                  <span className="text-texto-2">Original en su buzón de correo</span>
                )}
                {p.url ? <span className="ml-1 text-texto-2">(fuente externa)</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Sello abreviado para el expediente: siglas con su llamada (SGDE¹ · CPNU²). */
export function SelloAbreviado({ procedencias }: { procedencias: Procedencia[] }) {
  return (
    <p className="text-meta text-texto-2">
      <span className="sr-only">Fuentes: </span>
      {procedencias.map((p, i) => (
        <span key={p.fuente}>
          {i > 0 ? <span aria-hidden="true"> · </span> : null}
          <span className="sigla text-texto-titular">{SIGLA[p.fuente]}</span>
          <span aria-hidden="true" className="llamada text-texto-titular">
            {i + 1}
          </span>
          {i < procedencias.length - 1 ? <span className="sr-only">,</span> : null}
        </span>
      ))}
    </p>
  );
}

/** Llamadas en voladita al final del texto del despacho: una por fuente que lo respalda. */
export function Llamadas({ n }: { n: number }) {
  return (
    <span aria-hidden="true" className="llamada whitespace-nowrap text-texto-titular">
      {Array.from({ length: n }, (_, i) => i + 1).join(",")}
    </span>
  );
}
