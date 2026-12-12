"use client";

import { useState, type ReactNode } from "react";
import { IconoCheck, IconoMarca } from "./Iconos";

/**
 * Actuación con marca "para revisar": el estado va junto al título (texto e ícono, sin forma de botón)
 * y la acción para despacharlo va en la fila de acciones. En la demostración la marca vive solo en esta pestaña.
 */
export function Revisable({
  titulo,
  cuerpo,
  documento,
  sello,
  revisable,
}: {
  titulo: ReactNode;
  cuerpo: ReactNode;
  documento: ReactNode;
  sello: ReactNode;
  revisable: boolean;
}) {
  const [revisada, setRevisada] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {titulo}
        {revisable ? (
          <p className={`flex items-center gap-1 text-[0.875rem] font-semibold ${revisada ? "text-notarial" : "text-ambar"}`}>
            {revisada ? <IconoCheck className="shrink-0 text-[15px]" /> : <IconoMarca className="shrink-0 text-[15px]" />}
            {revisada ? "Revisada" : "Para revisar"}
          </p>
        ) : null}
      </div>
      {cuerpo}
      {documento || revisable ? (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          {documento}
          {revisable ? (
            <button
              type="button"
              aria-pressed={revisada}
              onClick={() => setRevisada((v) => !v)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-tinta px-3.5 text-sm font-semibold text-white hover:bg-notarial-hondo"
            >
              <IconoCheck className="shrink-0 text-[16px]" />
              {revisada ? "Deshacer revisión" : "Marcar como revisada"}
            </button>
          ) : null}
        </div>
      ) : null}
      {sello}
    </div>
  );
}

/** Filtro de la bandeja: oculta, sin recargar, los procesos sin actuaciones para revisar. */
export function FiltroBandeja({ total, paraRevisar, children }: { total: number; paraRevisar: number; children: ReactNode }) {
  const [solo, setSolo] = useState(false);
  const opcion = (activo: boolean) =>
    `inline-flex min-h-11 items-center rounded-md px-3 text-[0.9rem] font-medium ${
      activo ? "bg-tinta text-white" : "text-tinta hover:bg-papel"
    }`;
  return (
    <div data-solo-revisar={solo ? "si" : "no"}>
      <div role="group" aria-label="Mostrar procesos" className="mt-3 inline-flex flex-wrap gap-1 rounded-lg bg-linea-suave p-1">
        <button type="button" aria-pressed={!solo} onClick={() => setSolo(false)} className={opcion(!solo)}>
          Todos ({total})
        </button>
        <button type="button" aria-pressed={solo} onClick={() => setSolo(true)} className={opcion(solo)}>
          Con algo para revisar ({paraRevisar})
        </button>
      </div>
      {children}
    </div>
  );
}
