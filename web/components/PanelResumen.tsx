'use client';
import { useId } from 'react';
import Link from 'next/link';
import type { ProcesoLocal } from '@/lib/cartera';
import { calcularResumen, NOTA_RESUMEN, type Resumen } from '@/lib/resumen';
import { formatoRadicado, fechaLarga } from '@/lib/formato';
import { SemaforoPlazo } from './SemaforoPlazo';

type Conteos = [string, number][];
const colores = ['var(--marca-noche)', 'var(--marca-ambar)', 'var(--neutro-grafico)', 'var(--filete)', 'var(--conforme-grafico)', 'var(--atencion-grafico)'];
const colorFuente = (nombre: string, i: number) => colores[({ CPNU: 0, SAMAI: 1, Publicaciones: 2, Audiencias: 3 } as Record<string, number>)[nombre] ?? (4 + i % 2)];
function TablaAlternativa({ titulo, datos }: { titulo: string; datos: Conteos }) {
  // El ancho mínimo de una tabla puede superar el píxel de sr-only; el contenedor la limita sin quitarla del árbol accesible.
  return <div className="sr-only"><table><caption>{titulo}</caption><thead><tr><th scope="col">Grupo</th><th scope="col">Procesos</th></tr></thead><tbody>{datos.map(([nombre, n]) => <tr key={nombre}><th scope="row">{nombre}</th><td>{n}</td></tr>)}</tbody></table></div>;
}
function Barras({ datos }: { datos: Conteos }) {
  const id = useId();
  const maximo = Math.max(1, ...datos.map(([, n]) => n));
  return <section className="resumen-tarjeta" aria-label="Procesos por tipo"><h2>Procesos por tipo</h2>
    {!datos.length && <p>No hay procesos registrados.</p>}
    <svg viewBox={`0 0 460 ${Math.max(40, datos.length * 34)}`} role="img" aria-labelledby={`${id}-titulo ${id}-desc`}>
      <title id={`${id}-titulo`}>Procesos por tipo</title><desc id={`${id}-desc`}>Cantidad de procesos de cada tipo; también disponible en la tabla siguiente.</desc>
      {datos.map(([nombre, n], i) => <g key={nombre}><text x="0" y={i * 34 + 23}>{nombre}</text><rect x="125" y={i * 34 + 7} width={n / maximo * 290} height="20" rx="2" fill="var(--marca-noche)" /><text x={133 + n / maximo * 290} y={i * 34 + 23}>{n}</text></g>)}
    </svg><TablaAlternativa titulo="Cantidades por tipo" datos={datos} /></section>;
}
function Dona({ resumen }: { resumen: Resumen }) {
  const id = useId();
  const segmentos = resumen.fuentes.map(([nombre, n], i, todos) => ({ nombre, n, color: colorFuente(nombre, i), inicio: todos.slice(0, i).reduce((s, [, valor]) => s + valor, 0) }));
  const total = Math.max(1, resumen.total);
  return <section className="resumen-tarjeta" aria-label="Procesos por fuente"><h2>Procesos por fuente</h2><div className="resumen-fuentes">
    <svg viewBox="0 0 200 200" role="img" aria-labelledby={`${id}-titulo ${id}-desc`}><title id={`${id}-titulo`}>Procesos por fuente</title><desc id={`${id}-desc`}>{resumen.total} procesos, contados una sola vez según su fuente principal. Cantidades en la leyenda y en la tabla.</desc>
      <circle cx="100" cy="100" r="72" fill="none" stroke="var(--filete)" strokeWidth="35" />
      {segmentos.filter(s => s.n > 0).map(s => <circle key={s.nombre} cx="100" cy="100" r="72" fill="none" stroke={s.color} strokeWidth="35" pathLength="100" strokeDasharray={`${s.n / total * 100} ${100 - s.n / total * 100}`} strokeDashoffset={-s.inicio / total * 100} transform="rotate(-90 100 100)" />)}
      <text x="100" y="110" textAnchor="middle" className="resumen-total">{resumen.total}</text>
    </svg><ul>{segmentos.map(s => <li key={s.nombre}><span className="resumen-cuadro" style={{ background: s.color }} aria-hidden="true" /><span>{s.nombre}</span><strong>{s.n}</strong></li>)}</ul>
    </div><p className="text-meta">Cada proceso se cuenta una vez, por su fuente principal de consulta.</p><TablaAlternativa titulo="Cantidades por fuente" datos={resumen.fuentes} /></section>;
}
function Prioridades({ filas, compacto }: { filas: Resumen['filas']; compacto: boolean }) {
  const urgente = !!filas[0] && ['vencido', 'rojo', 'amarillo'].includes(filas[0].tono);
  const visibles = compacto ? filas.slice(0, 3) : filas;
  return <section className="resumen-tarjeta resumen-prioridades" aria-label="Qué atender primero"><h2>Qué atender primero</h2>
    {!filas.length && <p>Agregue procesos para ver qué atender primero.</p>}
    <ol>{visibles.map((f, i) => <li key={f.proceso.radicado} data-primero={i === 0 && urgente}>
      {i === 0 && urgente && <span className="resumen-primero">Atiende este primero</span>}
      <div><Link href={'/proceso/' + f.proceso.radicado}>{f.proceso.datos.alias || `${f.tipo} · ${f.proceso.resultado?.despacho || 'Despacho sin dato'}`}</Link><p className="resumen-radicado">{formatoRadicado(f.proceso.radicado)}</p></div>
      <SemaforoPlazo tono={f.tono} />
    </li>)}</ol><p className="text-meta">Vence pronto: hasta dos días calendario. Atención: de tres a cinco. Los días hábiles se muestran en Tiempos.</p></section>;
}
function Indicadores({ r }: { r: Resumen }) {
  return <dl className="resumen-indicadores">{[['Procesos', r.total], ['Sin movimiento > 30 días', r.sin30], ['Sin movimiento > 90 días', r.sin90], ['Novedades de hoy', r.hoy], ['No revisados', r.noRevisados], ['Audiencias en 7 días', r.audiencias.length]].map(([nombre, n]) => <div key={nombre}><dt>{nombre}</dt><dd data-resumen-numero>{n}</dd></div>)}</dl>;
}
function Tiempos({ resumen, compacto }: { resumen: Resumen; compacto: boolean }) {
  const filas = compacto ? resumen.filas.slice(0, 3) : resumen.filas;
  return <section className="resumen-tarjeta resumen-tiempos" aria-label="Tiempos"><h2>Tiempos</h2><p>Días hábiles para el próximo vencimiento registrado; días calendario para última actuación y fase actual. Los vencidos se identifican con su etiqueta.</p>
    <p className="text-meta">Días hábiles: excluyen fines de semana, festivos, vacancia y la suspensión registrada en las reglas del sistema. No incluyen otras suspensiones no registradas. No revisados cuenta procesos con novedades pendientes.</p>
    <Indicadores r={resumen} />
    <ul className="resumen-tiempos-lista">{filas.map(f => <li key={f.proceso.radicado}><Link href={'/proceso/' + f.proceso.radicado}>{f.proceso.datos.alias || formatoRadicado(f.proceso.radicado)}</Link><dl>
      <div><dt>Días hábiles al vencimiento</dt><dd>{f.habiles === null ? 'Sin confirmar' : <><span data-resumen-numero>{f.habiles}</span> · {fechaLarga(f.fin)} · <SemaforoPlazo tono={f.tono} compacto /></>}</dd></div>
      <div><dt>Días desde la última actuación</dt><dd>{f.sinMovimiento === null ? 'Sin dato' : <span data-resumen-numero>{f.sinMovimiento}</span>}</dd></div>
      <div><dt>Tiempo en la fase actual</dt><dd>{f.fase ? <><span data-resumen-numero>{f.fase.dias}</span> días · {f.fase.fase} · desde {fechaLarga(f.fase.inicio)}</> : 'Sin dato'}</dd></div>
    </dl></li>)}</ul>
    <h3>Próximas audiencias de los 7 días</h3><p className="text-meta">Desde hoy, inclusive. Solo fechas de audiencia registradas.</p>
    {resumen.audiencias.length ? <ul>{resumen.audiencias.map(a => <li key={`${a.radicado}-${a.fecha}-${a.titulo}`}><Link href={'/proceso/' + a.radicado}>{fechaLarga(a.fecha)} · {a.titulo} · {formatoRadicado(a.radicado)}</Link></li>)}</ul> : <p>No hay audiencias registradas para estos siete días.</p>}
  </section>;
}
export function PanelResumen({ procesos, hoy, compacto = false }: { procesos: ProcesoLocal[]; hoy: string; compacto?: boolean }) {
  const resumen = calcularResumen(procesos, hoy);
  return <div className="resumen-panel" data-compacto={compacto}>
    {resumen.reservados > 0 && <p>{resumen.reservados} proceso(s) reservado(s) excluido(s) de los indicadores.</p>}
    {compacto && <h2 className="titular text-titulo-2"><Link href="/resumen">Resumen</Link></h2>}
    <div className="resumen-composicion"><div className="resumen-graficos"><Barras datos={resumen.tipos} /><Dona resumen={resumen} /></div><Prioridades filas={resumen.filas} compacto={compacto} /></div>
    {compacto ? <><Indicadores r={resumen} /><details><summary className="enlace-tactil">Ver tiempos y próximas audiencias</summary><Tiempos resumen={resumen} compacto /></details></> : <Tiempos resumen={resumen} compacto={false} />}<p className="resumen-nota">{NOTA_RESUMEN}</p>
    {compacto && <Link className="enlace-tactil" href="/resumen">Ver Resumen completo</Link>}
  </div>;
}
