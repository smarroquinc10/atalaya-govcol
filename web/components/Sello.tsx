import { fuente, type Procedencia } from "@/data/demo";
import { fechaHora } from "@/lib/formato";
import { IconoCapas, IconoExterno } from "./Iconos";

/**
 * Sello de procedencia: toda actuación dice de dónde salió, cuándo se consultó
 * y lleva al original. Si dos fuentes coinciden, se dice.
 */
export function Sello({ procedencias }: { procedencias: Procedencia[] }) {
  const coinciden = procedencias.length > 1;
  return (
    <div className="mt-4 border-t border-dashed border-linea pt-2.5 text-[0.875rem] leading-snug text-pizarra">
      {coinciden ? (
        <p className="mb-1 flex items-center gap-1.5 font-medium text-notarial-hondo">
          <IconoCapas className="shrink-0 text-[15px]" />
          Misma actuación, {procedencias.length} fuentes
        </p>
      ) : (
        <p className="sr-only">Procedencia</p>
      )}
      <ul>
        {procedencias.map((p) => {
          const f = fuente(p.fuente);
          return (
            <li key={p.fuente} className="flex flex-wrap items-center gap-x-2">
              <span>
                <span className="sr-only">Fuente: </span>
                <span className="font-semibold text-tinta">{f.nombre}</span>
              </span>
              <span className="cifras">consultada el {fechaHora(p.consultado)}</span>
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-medium sm:min-h-8 text-notarial underline hover:text-notarial-hondo"
                >
                  Ver original<span className="sr-only"> en {f.nombre} (se abre en otra pestaña)</span>
                  <IconoExterno className="text-[13px]" />
                </a>
              ) : (
                <span>original en tu buzón de correo</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
