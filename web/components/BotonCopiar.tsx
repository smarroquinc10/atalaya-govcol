"use client";

import { useState } from "react";
import { soloDigitos } from "@/lib/formato";
import { IconoCheck, IconoCopiar } from "./Iconos";
import { partirRadicado } from "./Radicado";

/*
  Radicado de la ficha con «Copiar radicado» (plan-impacto 4.3, F1).
  Al copiar, los siete bloques se iluminan uno tras otro (40 ms cada uno) y se anuncia
  «Radicado copiado: 23 dígitos». Confirma lo que se copió, bloque por bloque.
  Con movimiento reducido, el resaltado es instantáneo.
*/
export function RadicadoCopiable({ valor }: { valor: string }) {
  const [copias, setCopias] = useState(0);
  const [mensaje, setMensaje] = useState("");
  const digitos = soloDigitos(valor);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(digitos);
      setCopias((n) => n + 1);
      setMensaje(`Radicado copiado: ${digitos.length} dígitos`);
      window.setTimeout(() => setMensaje(""), 4000);
    } catch {
      setMensaje("No se pudo copiar. Seleccione el radicado y cópielo con el teclado.");
    }
  }

  return (
    <div>
      <p className="radicado text-radicado text-texto-titular" data-copiado={copias > 0 ? "si" : "no"}>
        <span className="sr-only">Radicado </span>
        {partirRadicado(valor).map((b, i) => (
          <span key={`${copias}-${i}`} className="bloque-radicado" style={{ "--orden": i } as React.CSSProperties}>
            {b}
          </span>
        ))}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={copiar}
          className="inline-flex min-h-fila items-center gap-2 rounded-sello border border-control bg-hoja px-4 text-ui font-medium text-texto hover:bg-hoja-2"
        >
          {mensaje && copias > 0 ? <IconoCheck className="size-4 text-conforme-grafico" /> : <IconoCopiar className="size-4" />}
          Copiar radicado
        </button>
        <span aria-live="polite" className="cifras text-meta text-texto-2">
          {mensaje}
        </span>
      </div>
    </div>
  );
}
