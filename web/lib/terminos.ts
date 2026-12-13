import { fechaCivil, festivos, sumarDias, VERSION_FESTIVOS } from './festivos';
export const VERSION_REGLAS = `${VERSION_FESTIVOS}/vacancia-20dic-10ene-v1/PCSJA26-12615-v1`;
export const NOTA_TERMINOS = 'Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.';
export interface Suspension { desde: string; hasta: string; nota: string }
export interface Reglas { tipo?: 'habiles' | 'calendario'; vacancia?: boolean; suspensiones?: Suspension[]; acuerdo2026?: boolean }
export interface EntradaTermino extends Reglas { notificacion: string; dias: number }
export interface Termino extends EntradaTermino { id: string; radicado: string; alias: string; despacho: string; actuacion: string; norma: string; confirmado: boolean; version: string; ejemplo?: boolean }
export interface DiaCalculo { fecha: string; cuenta: boolean; motivo: string; acumulado: number }
export type EstadoTermino = 'verde' | 'amarillo' | 'rojo' | 'vencido' | 'gris';
export const SEMAFORO: Record<EstadoTermino, { texto: string; forma: string; orden: number }> = {
  verde: { texto: 'A tiempo', forma: '●', orden: 3 }, amarillo: { texto: 'Atención', forma: '◆', orden: 2 },
  rojo: { texto: 'Vence pronto', forma: '▲', orden: 1 }, vencido: { texto: 'Vencido', forma: '■', orden: 0 }, gris: { texto: 'Sin confirmar', forma: '○', orden: 4 },
};
/** Escala visual del video; la unidad de días la determina cada vista. */
export function tonoDias(dias: number): EstadoTermino {
  if (!Number.isFinite(dias)) return 'gris';
  return dias < 0 ? 'vencido' : dias <= 2 ? 'rojo' : dias <= 5 ? 'amarillo' : 'verde';
}
export function validarReglas(r: Reglas): void {
  for (const v of [r.vacancia, r.acuerdo2026]) if (v !== undefined && typeof v !== 'boolean') throw new Error('Las opciones de vacancia y acuerdo deben ser sí o no.');
  if (r.suspensiones !== undefined && !Array.isArray(r.suspensiones)) throw new Error('Las suspensiones deben ser una lista.');
  if (r.tipo && !['habiles','calendario'].includes(r.tipo)) throw new Error('Seleccione días hábiles o calendario.');
  for (const s of r.suspensiones ?? []) {
    if (!s || typeof s.nota !== 'string') throw new Error('Registre la nota de la suspensión.');
    fechaCivil(s.desde); fechaCivil(s.hasta);
    if (s.hasta < s.desde || !s.nota.trim()) throw new Error('Revise el rango y la nota de la suspensión.');
  }
}
export function exclusion(fecha: string, r: Reglas = {}): string {
  const d = fechaCivil(fecha);
  const propia = (r.suspensiones ?? []).filter(s => s.desde <= fecha && fecha <= s.hasta).map(s => s.nota);
  if (propia.length) return `Suspensión registrada: ${propia.join('; ')}`;
  // Los días calendario no se convierten silenciosamente en hábiles (por ejemplo, tutela).
  if (r.tipo === 'calendario') return '';
  if (r.acuerdo2026 !== false && fecha >= '2026-11-13' && fecha <= '2026-11-17') return 'Suspensión registrada: PCSJA26-12615 (13–17 nov. 2026)';
  const md = fecha.slice(5);
  if (r.vacancia !== false && (md >= '12-20' || md <= '01-10')) return 'Vacancia judicial: 20 de diciembre a 10 de enero (regla v1)';
  const motivos = [festivos(d.getUTCFullYear())[fecha], [0,6].includes(d.getUTCDay()) ? 'Fin de semana' : ''].filter(Boolean);
  return motivos.join('; ');
}
export function calcular(e: EntradaTermino): { vencimiento: string; detalle: DiaCalculo[]; version: string } {
  fechaCivil(e.notificacion); validarReglas(e);
  if (!Number.isInteger(e.dias) || e.dias < 1 || e.dias > 3660) throw new Error('El término debe tener entre 1 y 3660 días.');
  let fecha = e.notificacion, acumulado = 0; const detalle: DiaCalculo[] = [];
  while (acumulado < e.dias) {
    if (detalle.length >= 20000) throw new Error('Las suspensiones impiden completar el cálculo dentro del límite admitido.');
    fecha = sumarDias(fecha, 1); const motivo = exclusion(fecha, e); const cuenta = !motivo;
    if (cuenta) acumulado++;
    detalle.push({ fecha, cuenta, motivo: motivo || `Día ${acumulado} de ${e.dias}`, acumulado });
  }
  return { vencimiento: fecha, detalle, version: VERSION_REGLAS };
}
export function diasHabiles(hoy: string, fin: string, r: Reglas = {}): number {
  fechaCivil(hoy); fechaCivil(fin); let n = 0;
  for (let d = sumarDias(hoy,1); d <= fin; d = sumarDias(d,1)) if (!exclusion(d, {...r,tipo:'habiles'})) n++;
  return n;
}
export function estado(fin: string, hoy: string, confirmado = true, r: Reglas = {}): EstadoTermino {
  if (!confirmado) return 'gris';
  if (fin < hoy) return 'vencido';
  const n = diasHabiles(hoy, fin, r);
  return n <= 1 ? 'rojo' : n <= 5 ? 'amarillo' : 'verde';
}
export function antesHabiles(fin: string, n: number, r: Reglas = {}): string {
  let d = fin, contados = 0;
  while (contados < n) { d = sumarDias(d,-1); if (!exclusion(d,{...r,tipo:'habiles'})) contados++; }
  return d;
}
export function parsearTerminos(texto: string): Termino[] {
  const datos: unknown = JSON.parse(texto);
  if (!Array.isArray(datos)) throw new Error('No se pudieron leer sus términos guardados.');
  return datos.map((v: Termino) => {
    if (!v || ![v.id,v.alias,v.despacho,v.actuacion,v.norma].every(x => typeof x === 'string' && x.trim()) || !/^\d{23}$/.test(v.radicado) || typeof v.confirmado !== 'boolean' || v.version !== VERSION_REGLAS) throw new Error('Datos o versión de términos incompatibles; conserve su copia y revise las reglas.');
    calcular(v); return v;
  });
}
