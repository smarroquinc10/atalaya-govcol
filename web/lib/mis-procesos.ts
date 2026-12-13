import { diaColombia } from './fechas';
import { SEMAFORO } from './terminos';
import type { ProcesoLocal, ResultadoConsulta } from './cartera';
import {tonoFecha} from './vistas-proceso';
import { normalizarBusqueda, coincideBusqueda } from './radicado';
import { fechaLarga } from './formato';
import { plazoRegistrado } from './plazo-registrado';

// Ventana visual existente: cinco días calendario; no calcula términos legales.
export const PLAZOS = [
  { id: 'vencidos', nombre: 'Vencidos', forma: '■', color: 'rojo' },
  { id: 'por_vencerse', nombre: 'Vence pronto o Atención', forma: '◆', color: 'ambar' },
  { id: 'al_dia', nombre: 'A tiempo', forma: '●', color: 'verde' },
  { id: 'sin_dato', nombre: 'Sin confirmar', forma: '—', color: 'gris' },
] as const;
export type Plazo = typeof PLAZOS[number]['id'];
const FRASES: Record<string, [string, string]> = {
  'fijacion estado': ['El despacho publicó una notificación por estado.', 'Abra el estado y revise la decisión y sus fechas.'],
  'fijacion en estado': ['El despacho publicó una notificación por estado.', 'Abra el estado y revise la decisión y sus fechas.'],
  'recibe memoriales online': ['El despacho recibió un escrito por internet.', 'Revise qué escrito se recibió y quién lo presentó.'],
  'auto fija fecha de audiencia': ['El despacho señaló una fecha para la audiencia.', 'Abra el auto y confirme la fecha, la hora y cómo asistir.'],
  'auto admite demanda': ['El despacho admitió la demanda para darle trámite.', 'Lea el auto y revise lo que ordena el despacho.'],
  'traslado': ['Se publicó un traslado para que las partes conozcan o respondan un escrito.', 'Revise el escrito y confirme si debe responder y en qué plazo.'],
  'sentencia': ['El despacho publicó una sentencia.', 'Lea la decisión y confirme su notificación y los plazos aplicables.'],
  'al despacho': ['El expediente pasó al despacho para su revisión.', 'Revise la última actuación y consulte si se publicó una decisión.'],
};
export function lecturaActuacion(literal: string) {
  const frase = FRASES[normalizarBusqueda(literal).trim().replace(/\s+/g, ' ')];
  return frase
    ? { claro: frase[0], accion: frase[1], aviso: 'Ayuda de lectura. Puede no coincidir.' }
    : { claro: literal, accion: 'Revise el texto del despacho en el portal oficial.', aviso: 'Sin lectura en claro. Use el texto del despacho.' };
}
export function ultimaActuacion(p: ProcesoLocal) {
  const actos = p.resultado?.actuaciones?.length ? p.resultado.actuaciones : p.novedades;
  return [...actos].sort((a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''))[0];
}
export function plazoProceso(p: ProcesoLocal, hoy: string) {
  // Usa el último vencimiento publicado. No transforma audiencias ni inicios en vencimientos.
  const plazo = plazoRegistrado(p,hoy);
  const fin = plazo?.fin;
  if (!fin) return { ...PLAZOS[3], tono: tonoFecha(null,hoy), texto: 'Sin dato de plazo. Confirme en el portal oficial.' };
  const dias = (Date.parse(diaColombia(fin)) - Date.parse(hoy)) / 86400000;
  const indice = dias < 0 ? 0 : dias <= 5 ? 1 : 2;
  if(plazo?.calculado)return {...PLAZOS[indice],tono:tonoFecha(fin,hoy),texto:`${fechaLarga(fin)}. Cálculo según datos registrados; confirme el término en el expediente`};
  const texto = SEMAFORO[tonoFecha(fin,hoy)].texto + ' según la fecha publicada';
  return { ...PLAZOS[indice], tono: tonoFecha(diaColombia(fin),hoy), texto: `${texto}: ${fechaLarga(fin)}. Confirme en el portal oficial.` };
}
export function contarPlazos(procesos: ProcesoLocal[], hoy: string) {
  const cuenta = { vencidos: 0, por_vencerse: 0, al_dia: 0, sin_dato: 0 };
  for (const p of procesos) cuenta[plazoProceso(p, hoy).id]++;
  return cuenta;
}
export function compararPrioridad(a:ProcesoLocal,b:ProcesoLocal,hoy:string) {
 const fin=(p:ProcesoLocal)=>plazoRegistrado(p,hoy)?.fin??'';
 const pendiente=(p:ProcesoLocal)=>Number(p.novedades.some(n=>!n.revisada&&n.estadoPublicacion!=='ya_no_publicada'));
 return SEMAFORO[tonoFecha(fin(a),hoy)].orden-SEMAFORO[tonoFecha(fin(b),hoy)].orden
  || fin(a).localeCompare(fin(b)) || pendiente(b)-pendiente(a) || a.radicado.localeCompare(b.radicado);
}
export function filtrarPorPlazo(procesos: ProcesoLocal[], plazo: Plazo | '', buscar: string, hoy: string) {
  const consulta = normalizarBusqueda(buscar).trim();
  return procesos.filter(p => {
    const texto = [p.radicado, p.datos.alias, p.resultado?.despacho, ...Object.values(p.datos), ...(p.resultado?.partes ?? []).map(a => a.nombre), ...p.novedades.map(n => `${n.tipo} ${n.anotacion ?? ''}`), ...(p.resultado?.actuaciones ?? []).map(a => `${a.tipo ?? ''} ${a.anotacion ?? ''}`)].join(' ');
    return (!plazo || plazoProceso(p, hoy).id === plazo) && coincideBusqueda(consulta, [texto]);
  }).sort((a, b) => compararPrioridad(a,b,hoy));
}
export function fuentesConsultadas(procesos: ProcesoLocal[]) {
  const fuentes = new Map<string, NonNullable<ProcesoLocal['resultado']>>();
  for (const { resultado: r } of procesos) {
    if (!r?.fuente || !r.consultado || !Number.isFinite(Date.parse(r.consultado))) continue;
    const anterior = fuentes.get(r.fuente);
    if (!anterior || Date.parse(r.consultado) > Date.parse(anterior.consultado!)) fuentes.set(r.fuente, r);
  }
  return [...fuentes.entries()];
}

export function conservarConsulta(anterior: ResultadoConsulta | undefined, nueva: ResultadoConsulta, intento: string): ResultadoConsulta {
  if (nueva.ok || nueva.reservado) return nueva;
  if (!anterior) return {...nueva,ultimoIntento:nueva.ultimoIntento??intento};
  return { ...anterior, ok: false, parcial: true, mensaje: nueva.mensaje, ultimoIntento: nueva.ultimoIntento ?? intento };
}

export function requiereAvisoConsulta(r?:ResultadoConsulta):boolean {
  return !!r && !r.ok && !!r.ultimoIntento;
}

/** Una ayuda solo se muestra si el texto publicado confirma un tipo conocido. */
export function explicaActuacion(tipo:string,anotacion?:string|null){
 const normal=(s:string)=>normalizarBusqueda(s).trim().replace(/\s+/g,' ');
 const clave=normal(tipo);
 return !!anotacion&&!!FRASES[clave]&&normal(anotacion).includes(clave);
}
