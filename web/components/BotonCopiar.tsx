"use client";

import { useState } from "react";
import { IconoCheck, IconoCopiar } from "./Iconos";

export function BotonCopiar({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-linea bg-papel px-3 text-sm font-medium text-tinta hover:border-pizarra"
    >
      {copiado ? <IconoCheck className="text-notarial" /> : <IconoCopiar />}
      <span aria-live="polite">{copiado ? "Copiado" : etiqueta}</span>
    </button>
  );
}
