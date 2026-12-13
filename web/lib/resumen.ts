import type { ProcesoLocal } from './cartera';
import type { Cuenta } from './cuentas';
import type { EstadoEntidad } from './entidades';
import { esAdministrador } from './entidades';
import { diaColombia, fechaValida } from './fechas';
import { sumarDias } from './festivos';
import { lineaTemporal, tipoDeProceso } from './fases';
import { plazoRegistrado } from './plazo-registrado';
import { tonoFecha } from './vistas-proceso';
import { compararPrioridad } from './mis-procesos';
import { normalizarFuente } from './fuentes';
import { diasHabiles } from './terminos';

export const NOTA_RESUMEN = 'Cálculo según datos registrados; confirme en el expediente';
export function fechaResumen(valor?: string | null): string | null {
  if (!valor || !fechaValida(valor.slice(0, 10)) || !Number.isFinite(Date.parse(valor))) return null;
  const dia = diaColombia(valor);
  return fechaValida(dia) ? dia : null;
}
const novedadesVigentes = (p: ProcesoLocal) => p.novedades.filter(n => n.estadoPublicacion !== 'ya_no_publicada');
function actosResumen(p: ProcesoLocal) {
  return [...(p.resultado?.actuaciones ?? []), ...novedadesVigentes(p)]
    .flatMap(a => { const fecha = fechaResumen(a.fecha); return fecha ? [{ ...a, fecha }] : []; });
}
function tipoResumen(p: ProcesoLocal, actos: ReturnType<typeof actosResumen>) {
  return tipoDeProceso(p.resultado?.clase, p.datos['tipo de proceso'] ?? p.resultado?.tipo ?? '', p.resultado?.despacho, actos).tipo;
}
function diasSinMovimiento(ultima: string | null | undefined, hoy: string) {
  return ultima && ultima <= hoy ? (Date.parse(hoy) - Date.parse(ultima)) / 86400000 : null;
}
function filaResumen(proceso: ProcesoLocal, hoy: string) {
  const actos = actosResumen(proceso).filter(a => a.fecha <= hoy);
  const tipo = tipoResumen(proceso, actos);
  const ultima = [...actos.map(a => a.fecha),fechaResumen(proceso.resultado?.ultimaActuacion)].filter((f):f is string=>!!f&&f<=hoy).sort().at(-1);
  const fin = fechaResumen(plazoRegistrado(proceso, hoy)?.fin) ?? undefined;
  return { proceso, tipo: tipo || 'Sin dato', tono: tonoFecha(fin, hoy), fin,
    habiles: fin ? diasHabiles(hoy, fin) : null,
    sinMovimiento: diasSinMovimiento(ultima, hoy),
    fase: lineaTemporal(tipo, actos, hoy).at(-1) ?? null,
  };
}
function fuentePrincipal(p: ProcesoLocal) {
  const fuente = p.resultado?.fuente || novedadesVigentes(p).at(-1)?.fuente || '';
  return normalizarFuente(fuente);
}
function contar(valores: string[]): [string, number][] {
  const grupos = new Map<string, number>();
  valores.forEach(v => grupos.set(v, (grupos.get(v) ?? 0) + 1));
  return [...grupos].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
}
function audienciasResumen(procesos: ProcesoLocal[], hoy: string) {
  const hasta = sumarDias(hoy, 7);
  const eventos = procesos.flatMap(p => [...(p.resultado?.actuaciones ?? []),...novedadesVigentes(p)].flatMap(a => {
    const fecha = fechaResumen(a.fechaEvento);
    if (!fecha || fecha < hoy || fecha >= hasta || !/audiencia/i.test(`${a.tipoEvento ?? ''} ${a.tipo ?? ''}`)) return [];
    return [{ radicado: p.radicado, fecha, inicio:a.fechaEvento!, titulo: a.tipoEvento || a.tipo || 'Audiencia' }];
  }));
  return [...new Map(eventos.map(e => [JSON.stringify(e), e])).values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}
export function calcularResumen(procesos: ProcesoLocal[], hoy: string) {
  if (!fechaValida(hoy)) throw Error('La fecha del resumen no es válida.');
  const reservados = new Set(procesos.filter(p=>p.resultado?.reservado).map(p=>p.radicado));
  const publicos = [...new Map(procesos.filter(p => !reservados.has(p.radicado)).map(p => [p.radicado, p])).values()];
  const filas = publicos.map(p => filaResumen(p, hoy)).sort((a,b)=>compararPrioridad(a.proceso,b.proceso,hoy));
  const novedades = publicos.flatMap(novedadesVigentes);
  const fuentes = new Map(contar(publicos.map(fuentePrincipal)));
  for (const nombre of ['CPNU', 'SAMAI', 'Publicaciones', 'Audiencias']) if (!fuentes.has(nombre)) fuentes.set(nombre, 0);
  return { reservados: reservados.size, total: filas.length, filas, tipos: contar(filas.map(f => f.tipo)), fuentes: [...fuentes],
    hoy: novedades.filter(n => fechaResumen(n.fecha) === hoy).length,
    noRevisados: publicos.filter(p => novedadesVigentes(p).some(n => !n.revisada)).length,
    sin30: filas.filter(f => f.sinMovimiento !== null && f.sinMovimiento > 30).length,
    sin90: filas.filter(f => f.sinMovimiento !== null && f.sinMovimiento > 90).length,
    audiencias: audienciasResumen(publicos, hoy),
  };
}
export type Resumen = ReturnType<typeof calcularResumen>;
export function alcanceResumen(procesos: ProcesoLocal[], cuenta: Cuenta | null, entidades: EstadoEntidad[], dependencia = '') {
  if (!cuenta) return [];
  if (cuenta.rol === 'entidad_admin') return entidades.filter(e => esAdministrador(e, cuenta)).flatMap(e => e.asignaciones.filter(a => !dependencia || a.dependenciaId === dependencia).map(a => a.proceso));
  if (cuenta.rol === 'despacho_judicial') return procesos.filter(p => !!cuenta.codigoDespacho && despachoVigente(p)===cuenta.codigoDespacho);
  return cuenta.rol === 'abogado' ? procesos : [];
}

export function despachoVigente(p:ProcesoLocal):string|null {
 const codigo=p.resultado?.codigoDespacho;
 if(codigo!==undefined)return /^\d{12}$/.test(codigo??'')?codigo!:null;
 const codigos=[...new Set((p.resultado?.actuaciones??[]).map(a=>a.codigoDespacho).filter((c):c is string=>!!c&&/^\d{12}$/.test(c)))];
 return codigos.length===1?codigos[0]:null;
}
