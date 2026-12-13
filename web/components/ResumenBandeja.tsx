import Link from 'next/link';
import {SemaforoPlazo, SemaforoProceso} from './SemaforoPlazo';
import type { ProcesoLocal } from '@/lib/cartera';
import { fuentesProceso, resumenBandeja, SIN_FILTROS, tipoProceso, type FiltrosBandeja } from '@/lib/bandeja';
import { filtrarPorPlazo, plazoProceso } from '@/lib/mis-procesos';
import { formatoRadicado } from '@/lib/formato';

export function FiltrosDeBandeja({ procesos, filtros, cambiar }: { procesos: ProcesoLocal[]; filtros: FiltrosBandeja; cambiar: (f: FiltrosBandeja) => void }) {
  return <div className="my-4 flex flex-wrap items-end gap-3" role="group" aria-label="Filtros de bandeja">
    <button className="boton-filtro" aria-pressed={filtros.hoy} onClick={() => cambiar({ ...filtros, hoy: !filtros.hoy })}>Hoy</button>
    <button className="boton-filtro" aria-pressed={filtros.noRevisados} onClick={() => cambiar({ ...filtros, noRevisados: !filtros.noRevisados })}>No revisados</button>
    <label>Especialidad<select className="enlace-tactil block max-w-full border border-control bg-hoja" value={filtros.especialidad} onChange={e => cambiar({ ...filtros, especialidad: e.target.value })}><option value="">Todas</option>{[...new Set(procesos.map(tipoProceso))].sort().map(t => <option key={t}>{t}</option>)}</select></label>
    <label>Fuente<select className="enlace-tactil block max-w-full border border-control bg-hoja" value={filtros.fuente} onChange={e => cambiar({ ...filtros, fuente: e.target.value })}><option value="">Todas</option>{[...new Set(procesos.flatMap(fuentesProceso))].sort().map(f => <option key={f}>{f}</option>)}</select></label>
    {Object.values(filtros).some(Boolean) && <button className="enlace-tactil" onClick={() => cambiar(SIN_FILTROS)}>Quitar filtros de bandeja</button>}
  </div>;
}
export function ResumenDelDia({ procesos, hoy }: { procesos: ProcesoLocal[]; hoy: string }) {
  const resumen = resumenBandeja(procesos, hoy);
  return <section className="my-4 border-l-4 border-filete-fuerte bg-hoja p-4" aria-label="Resumen de hoy">
    <h2 className="titular text-titulo-3">Hoy</h2>
    <p>{resumen.hoy} procesos con actuaciones fechadas hoy · {resumen.pendientes} actuaciones para revisar.</p>
    <p className="text-meta">{resumen.consultados} de {procesos.length} procesos con consulta completa. Pulse Actualizar para consultar de nuevo; no hay una revisión automática cada mañana.</p>
  </section>;
}
export function EstadisticasBandeja({ procesos, hoy }: { procesos: ProcesoLocal[]; hoy: string }) {
  const resumen = resumenBandeja(procesos, hoy);
  const prioridad = filtrarPorPlazo(procesos, '', '', hoy).slice(0, 4);
  return <section className="estadisticas-bandeja my-8 grid grid-cols-1 gap-6 lg:grid-cols-2" aria-label="Resumen de la cartera">
    {prioridad[0] && <div className="lg:col-span-2"><SemaforoProceso proceso={prioridad[0]} hoy={hoy} /></div>}
    <div><Distribucion titulo="Procesos por tipo" filas={resumen.tipos} /><Distribucion titulo="Procesos por fuente" filas={resumen.fuentes} /><p className="text-meta">Un proceso puede aparecer en más de una fuente.</p></div>
    <div><h2 className="titular text-titulo-2">Qué atender primero</h2><p className="my-3 text-meta">Orden de revisión: fechas publicadas pasadas, fechas dentro de cinco días calendario y actuaciones sin revisar. Los colores son referencia; confirme los términos en el expediente.</p><ol>{prioridad.map(p => <li key={p.radicado} className="border-b border-filete py-3"><Link className="enlace-tactil break-words" href={'/proceso/' + p.radicado}>{p.datos.alias || formatoRadicado(p.radicado)}</Link><SemaforoPlazo tono={plazoProceso(p,hoy).tono} compacto detalle={plazoProceso(p,hoy).texto} /></li>)}</ol>{!prioridad.length && <p>Registre procesos para ver su orden de revisión.</p>}</div>
  </section>;
}
function Distribucion({ titulo, filas }: { titulo: string; filas: [string, number][] }) {
  return <section className="mb-6"><h2 className="titular text-titulo-2">{titulo}</h2>{filas.length ? <dl>{filas.map(([nombre, cantidad]) => <div className="flex justify-between gap-4 border-b border-filete py-2" key={nombre}><dt>{nombre}</dt><dd className="cifras font-semibold">{cantidad}</dd></div>)}</dl> : <p>Aún no hay procesos registrados.</p>}</section>;
}
