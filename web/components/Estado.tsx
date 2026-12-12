import type { EstadoFuente } from "@/data/demo";
import { IconoCheck, IconoFallo, IconoInfo } from "./Iconos";

const ESTADOS: Record<EstadoFuente, { texto: string; clase: string; Icono: typeof IconoCheck }> = {
  consultada: { texto: "Consultada", clase: "bg-notarial-claro text-notarial-hondo", Icono: IconoCheck },
  fallo: { texto: "No respondió", clase: "bg-lacre-claro text-lacre", Icono: IconoFallo },
  parcial: { texto: "Consulta parcial", clase: "bg-ambar-claro text-ambar", Icono: IconoInfo },
};

export function Estado({ estado }: { estado: EstadoFuente }) {
  const e = ESTADOS[estado];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold ${e.clase}`}>
      <e.Icono className="text-[15px]" />
      {e.texto}
    </span>
  );
}
