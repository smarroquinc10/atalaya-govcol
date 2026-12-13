import { fechaHora } from "@/lib/formato";
import { urlSegura } from "@/lib/cartera";
export function ProcedenciaConsulta({ fuente, consultado, enlace, demostracion = false }: { demostracion?: boolean; fuente?: string; consultado?: string; enlace?: string | null }) {
  const fecha = consultado && Number.isFinite(Date.parse(consultado)) ? fechaHora(consultado) : null;
  if (demostracion || enlace === "https://example.com/expediente") return <p className="my-3 text-meta">Modo demostración · Datos ficticios. No corresponden a una consulta oficial.</p>;
  return <div className="my-3 border-t border-dashed border-filete pt-2 text-meta"><p>Fuente: {fuente || "sin identificar"}. {fecha ? `Consultado en fuente oficial el ${fecha}.` : "Fecha de consulta no disponible."}</p>{fuente?.includes("vía") && <p>Consulta mediante intermediario. La fecha corresponde a la respuesta recibida por Atalaya; no acredita la actualización del expediente.</p>}{urlSegura(enlace) && <a className="enlace-tactil" href={enlace} target="_blank" rel="noreferrer">Verificar en la fuente oficial<span className="sr-only"> (otra pestaña)</span></a>}</div>;
}
