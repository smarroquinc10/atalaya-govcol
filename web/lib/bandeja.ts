import type { ProcesoLocal } from './cartera';

export interface FiltrosBandeja { hoy: boolean; noRevisados: boolean; especialidad: string; fuente: string }
export const SIN_FILTROS: FiltrosBandeja = { hoy: false, noRevisados: false, especialidad: '', fuente: '' };
export const tipoProceso = (p: ProcesoLocal) => p.datos['tipo de proceso'] || p.resultado?.tipo || 'Sin dato';
export const fuentesProceso = (p: ProcesoLocal) => [...new Set([p.resultado?.fuente, ...p.novedades.map(n => n.fuente)].filter((f): f is string => Boolean(f)))];
export const pendientesProceso = (p: ProcesoLocal) => p.novedades.filter(n => !n.revisada).length;

// La fecha del acto no es la fecha de consulta: releer un historial no lo convierte en novedad de hoy.
export function tieneActuacionHoy(p: ProcesoLocal, hoy: string) {
  return p.novedades.some(n => diaActuacion(n.fecha) === hoy && n.estadoPublicacion !== 'ya_no_publicada');
}
function diaActuacion(fecha: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return fecha;
  if (!Number.isFinite(Date.parse(fecha))) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(fecha));
}
export function filtrarBandeja(procesos: ProcesoLocal[], filtros: FiltrosBandeja, hoy: string) {
  return procesos.filter(p => !p.resultado?.reservado)
    .filter(p => !filtros.hoy || tieneActuacionHoy(p, hoy))
    .filter(p => !filtros.noRevisados || pendientesProceso(p) > 0)
    .filter(p => !filtros.especialidad || tipoProceso(p) === filtros.especialidad)
    .filter(p => !filtros.fuente || fuentesProceso(p).includes(filtros.fuente));
}
function contar(valores: string[]): [string, number][] {
  const grupos = new Map<string, number>();
  valores.forEach(v => grupos.set(v, (grupos.get(v) ?? 0) + 1));
  return [...grupos].sort(([a], [b]) => a.localeCompare(b, 'es'));
}
export function resumenBandeja(procesos: ProcesoLocal[], hoy: string) {
  const publicos = procesos.filter(p => !p.resultado?.reservado);
  return {
    hoy: publicos.filter(p => tieneActuacionHoy(p, hoy)).length,
    pendientes: publicos.reduce((n, p) => n + pendientesProceso(p), 0),
    consultados: publicos.filter(p => p.resultado?.ok && !p.resultado.parcial).length,
    tipos: contar(publicos.map(tipoProceso)),
    fuentes: contar(publicos.flatMap(p => fuentesProceso(p).length ? fuentesProceso(p) : ['Sin consulta'])),
  };
}
