'use client';
import { useId, useState } from 'react';
import { useCuenta } from './SesionCuenta';
import { useCartera } from './CarteraLocal';
import { useEntidades } from './Entidad';
import { PanelResumen } from './PanelResumen';
import { esAdministrador, type EstadoEntidad } from '@/lib/entidades';
import { alcanceResumen, calcularResumen } from '@/lib/resumen';
import { hoyBogota } from '@/lib/fechas';

function TablaDependencias({ entidad, hoy, dependencia }: { entidad: EstadoEntidad; hoy: string; dependencia: string }) {
  return <div className="resumen-tabla" role="region" aria-label="Resumen por dependencia" tabIndex={0}><table><caption>Resumen por dependencia</caption><thead><tr>{['Dependencia', 'Procesos', 'Vencidos', 'Por vencer', 'Sin movimiento > 30 días', 'Sin movimiento > 90 días'].map(t => <th scope="col" key={t}>{t}</th>)}</tr></thead><tbody>
    {entidad.dependencias.filter(d => !dependencia || d.id === dependencia).map(d => {
      const r = calcularResumen(entidad.asignaciones.filter(a => a.dependenciaId === d.id).map(a => a.proceso), hoy);
      return <tr key={d.id}><th scope="row">{d.nombre}</th>{[r.total, r.filas.filter(f => f.tono === 'vencido').length, r.filas.filter(f => ['rojo', 'amarillo'].includes(f.tono)).length, r.sin30, r.sin90].map((n, i) => <td key={i} data-resumen-numero>{n}</td>)}</tr>;
    })}
  </tbody></table></div>;
}
export function Resumen() {
  const idDependencia = useId();
  const cuenta = useCuenta();
  const { procesos, error } = useCartera();
  const { estados, error: errorEntidad } = useEntidades();
  const [dependencia, setDependencia] = useState('');
  const entidad = cuenta?.rol === 'entidad_admin' ? estados.find(e => esAdministrador(e, cuenta)) : undefined;
  const hoy = hoyBogota();
  if (!cuenta) return <p>Seleccione su perfil para ver el resumen de sus procesos.</p>;
  const propios = alcanceResumen(procesos, cuenta, estados, dependencia);
  const aviso = error || errorEntidad;
  return <div className="resumen-pagina"><p>{cuenta.rol === 'despacho_judicial' ? 'Estadísticas y tiempos de los procesos de su despacho.' : 'Estadísticas y tiempos para priorizar sus procesos.'}</p>
    {aviso && <p role="alert">{aviso}</p>}
    {entidad && <div><label htmlFor={idDependencia}>Dependencia</label><select id={idDependencia} className="block border border-control p-3" value={dependencia} onChange={e => setDependencia(e.target.value)}><option value="">Todas las dependencias</option>{entidad.dependencias.map(d => <option value={d.id} key={d.id}>{d.nombre}</option>)}</select></div>}
    <PanelResumen procesos={propios} hoy={hoy} />
    {entidad && <TablaDependencias entidad={entidad} hoy={hoy} dependencia={dependencia} />}
  </div>;
}
