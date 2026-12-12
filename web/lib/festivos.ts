import { fechaValida } from './fechas';

export const VERSION_FESTIVOS = 'CO-L51-1983-v1';
export function fechaCivil(s: string): Date {
  if (!fechaValida(s)) throw new Error('Escriba una fecha válida.');
  return new Date(`${s}T12:00:00Z`);
}
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export function sumarDias(s: string, n: number): string {
  const d = fechaCivil(s); d.setUTCDate(d.getUTCDate() + n); return iso(d);
}
/** Cómputo gregoriano de Meeus/Jones/Butcher, sin tablas anuales. */
export function pascua(anio: number): string {
  if (!Number.isInteger(anio) || anio < 1583 || anio > 9998) throw new Error('Año fuera del calendario gregoriano admitido (1583–9998).');
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return `${anio}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String(n % 31 + 1).padStart(2, '0')}`;
}
function lunes(s: string): string { return sumarDias(s, (8 - fechaCivil(s).getUTCDay()) % 7); }
export function festivos(anio: number): Record<string, string> {
  const p = pascua(anio); const r: Record<string, string> = {};
  const agregar = (s: string, nombre: string) => { r[s] = r[s] ? `${r[s]}; ${nombre}` : nombre; };
  for (const [md, nombre] of [['01-01','Año Nuevo'],['05-01','Día del Trabajo'],['07-20','Independencia'],['08-07','Batalla de Boyacá'],['12-08','Inmaculada Concepción'],['12-25','Navidad']]) agregar(`${anio}-${md}`, nombre);
  for (const [md, nombre] of [['01-06','Reyes Magos'],['03-19','San José'],['06-29','San Pedro y San Pablo'],['08-15','Asunción'],['10-12','12 de octubre'],['11-01','Todos los Santos'],['11-11','Independencia de Cartagena']]) agregar(lunes(`${anio}-${md}`), `${nombre} (Ley 51 de 1983)`);
  for (const [n, nombre] of [[-3,'Jueves Santo'],[-2,'Viernes Santo']] as const) agregar(sumarDias(p,n), nombre);
  for (const [n, nombre] of [[39,'Ascensión'],[60,'Corpus Christi'],[68,'Sagrado Corazón']] as const) agregar(lunes(sumarDias(p,n)), `${nombre} (Ley 51 de 1983)`);
  return r;
}
