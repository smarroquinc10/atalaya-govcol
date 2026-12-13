import { normaFase } from "./fases";
import { CORRIDA, type Evento, type Proceso } from "../data/demo";

export function datosProceso(p: Proceso, eventos: Evento[] = []) {
  const orden = [...p.actuaciones].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const inicio = p.fechaInicio ?? orden.find(a => a.categoria === "demanda")?.fecha;
  const ultima = orden.at(-1);
  const meses = inicio ? Math.max(0, (Number(CORRIDA.fecha.slice(0, 4)) - Number(inicio.slice(0, 4))) * 12 + Number(CORRIDA.fecha.slice(5, 7)) - Number(inicio.slice(5, 7))) : null;
  const audiencia = eventos.find(e => e.procesoId === p.id && e.tipo === "audiencia" && e.inicio && e.inicio >= CORRIDA.fecha);
  const termino = eventos.find(e => e.procesoId === p.id && e.tipo === "termino" && e.venceSegunFuente && e.venceSegunFuente >= CORRIDA.fecha.slice(0, 10));
  const tipo = p.especialidad.startsWith("Civil") ? "civil" : p.especialidad.startsWith("Contencioso") ? "contencioso" : p.especialidad.startsWith("Constitucional") ? "tutela" : p.especialidad.toLowerCase();
  return { inicio, ultima, meses, audiencia, termino, norma: normaFase(tipo,p.faseDemo ?? null), fase: p.faseDemo ?? "Sin fase informada", inactivo: Boolean(ultima && Date.parse(CORRIDA.fecha) - Date.parse(ultima.fecha) > 90 * 86400000) };
}

export function novedadesHoy(procesos: Proceso[], fecha: string) {
  return procesos.flatMap(p => p.actuaciones.filter(a => a.novedad && a.procedencias.some(f => f.consultado.slice(0, 10) === fecha.slice(0, 10))).map(a => ({ p, a })));
}

export function especialidad(p: Proceso) {
  if (p.especialidad.startsWith("Civil")) return "Civil";
  if (p.especialidad.startsWith("Constitucional")) return "Tutela";
  return p.especialidad;
}
