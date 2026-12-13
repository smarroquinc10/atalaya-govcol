'use client';
import { useState } from 'react';
import Link from 'next/link';
import { filtrarVideo, procesosVideo, type FiltroVideo, type ProcesoVideo } from '@/lib/video';
import { fechaHora } from '@/lib/formato';
import { radicadoVideo as formatoRadicado } from '@/lib/video';
import { AvisoVideo, CabeceraVideo, MarcoVideo } from './BaseVideo';
import { AlertaVideo, EtapasVideo, SemaforoVideo, EstadisticasVideo } from './ModulosVideo';
import { FaseVideo } from './FaseVideo';

export function TarjetaVideo({ proceso: p, revisar, filtrada = false }: { proceso: ProcesoVideo; revisar: () => void; filtrada?: boolean }) {
  return <article className={'v-tarjeta ' + (p.cambio ? 'v-cambio' : '')}><div className="v-fila"><span>{p.especialidad}</span>{p.cambio && <span className="v-badge">Cambió hoy</span>}</div><h3>{p.alias}</h3><p className="v-radicado"><Link href={'/presentacion/proceso/' + p.radicado}>{formatoRadicado(p.radicado)}</Link></p><p>{p.resultado.despacho}</p><p className="v-encontrado">Encontrado</p><FaseVideo version={p.version} radicado={p.radicado} filtrada={filtrada} /><div className="v-ultima"><strong>{p.resultado.actuaciones[0]?.tipo}</strong><p>{fechaHora(p.resultado.actuaciones[0]?.fecha)}</p></div><p>{p.resultado.fuente}</p><p className="v-pequeno">Fecha simulada: {fechaHora(p.resultado.consultado)}</p><div className="v-fila"><Link href={'/presentacion/proceso/' + p.radicado}>Abrir ficha →</Link><button onClick={revisar}>{p.revisado ? 'Marcar como no revisado' : 'Marcar revisado'}</button></div><AvisoVideo>El indicador de cambio y la revisión son de la presentación.</AvisoVideo></article>;
}
export function BandejaVideo({ completa = false, filtrosIniciales = false, noRevisadosIniciales = false, cabecera = true, version = 2 }: { version?:1|2; completa?: boolean; filtrosIniciales?: boolean; noRevisadosIniciales?: boolean; cabecera?: boolean }) {
  const [procesos, setProcesos] = useState(()=>procesosVideo(version));
  const [filtros, setFiltros] = useState<FiltroVideo>({ buscar: '', hoy: filtrosIniciales, noRevisados: noRevisadosIniciales, especialidad: '', fuente: '' });
  const [todos, setTodos] = useState(false);
  const [tab, setTab] = useState(false);
  const visibles = filtrarVideo(procesos, { ...filtros, noRevisados: filtros.noRevisados || tab });
  const cambiar = (f: Partial<FiltroVideo>) => setFiltros(actual => ({ ...actual, ...f }));
  function revisar(radicado: string) { setProcesos(ps => ps.map(p => p.radicado === radicado ? { ...p, revisado: !p.revisado } : p)); }
  return <div className="video-ui"><MarcoVideo ruta="/presentacion/bandeja">{cabecera && <CabeceraVideo />}<div className="v-contenido"><div className="v-fila"><div><h1>Mi bandeja</h1><p>Modo demostración · Datos ficticios · 2026-12-12 · cartera de este navegador.</p></div><div><strong className="v-badge">82 para revisar</strong><AvisoVideo>Cifra fija del video; no es el contador de su cartera.</AvisoVideo></div></div><Link href="/registrar#varios">Cargar varios procesos (Excel o CSV)</Link><p className="v-verde">● 12 de 12 procesos consultados · Fuentes respondieron</p><AvisoVideo>Estado y fecha simulados del video, 12 de diciembre de 2026. No se consultaron fuentes judiciales.</AvisoVideo><label className="v-buscar">Buscar en esta vista<input type="search" placeholder="Radicado, alias, despacho o actuación" value={filtros.buscar} onChange={e => cambiar({ buscar: e.target.value })} /></label><p className="v-pequeno">Resultados instantáneos. Puede usar tildes, mayúsculas y separadores del radicado.</p><div className="v-filtros"><button aria-pressed={filtros.hoy} onClick={() => cambiar({ hoy: !filtros.hoy, noRevisados: false })}>Hoy</button><button aria-pressed={filtros.noRevisados} onClick={() => cambiar({ noRevisados: !filtros.noRevisados, hoy: false })}>No revisados</button><label>Especialidad<select value={filtros.especialidad} onChange={e => cambiar({ especialidad: e.target.value })}><option value="">Todas</option>{[...new Set(procesos.map(p => p.especialidad))].map(t => <option key={t}>{t}</option>)}</select></label><label>Fuente<select value={filtros.fuente} onChange={e => cambiar({ fuente: e.target.value })}><option value="">Todas</option>{[...new Set(procesos.map(p => p.resultado.fuente))].map(f => <option key={f}>{f}</option>)}</select></label></div><div className="v-tabs" role="group" aria-label="Vista de procesos"><button aria-pressed={!tab} onClick={() => setTab(false)}>Mis procesos</button><button aria-pressed={tab} onClick={() => setTab(true)}>Por revisar · 82</button></div><section className="v-resumen"><div className="v-fila"><h2>Hoy</h2><span>2 actualizaciones</span></div><p>Hoy hay novedades en 2 de sus procesos. Última consulta exitosa: 2026-12-12.</p><AvisoVideo>Resumen matutino simulado; no hay vigilancia programada.</AvisoVideo></section><div className="v-fila"><div><h2>Mis procesos</h2><p>Todos los procesos en su cartera</p></div><button onClick={() => setTodos(!todos)}>{todos ? 'Ver menos' : 'Ver todos · 12'}</button></div><div className="v-hora">☀ 06:15 <span>Ejemplo ilustrativo</span></div><div className="v-tarjetas">{visibles.slice(0, limiteTarjetas(todos, filtros)).map(p => <TarjetaVideo key={p.radicado} proceso={p} filtrada={filtros.noRevisados} revisar={() => revisar(p.radicado)} />)}</div>{!visibles.length && <p role="status">No hay procesos que coincidan con los filtros.</p>}<p className="v-pequeno">{visibles.length} expedientes ficticios disponibles.</p>{completa && <><AlertaVideo /><EtapasVideo /><SemaforoVideo /><EstadisticasVideo /></>}</div></MarcoVideo></div>;
}

function limiteTarjetas(todos: boolean, filtros: FiltroVideo) {
  if (todos) return undefined;
  if (filtros.hoy) return 1;
  return filtros.noRevisados ? 4 : 3;
}
