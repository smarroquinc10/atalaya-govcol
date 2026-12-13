"use client";
import {SemaforoPlazo} from './SemaforoPlazo';
import { fechaHora as fechaVisible } from "@/lib/formato";
import { cuentaDemo } from "@/lib/cuentas";
import { esDemostracion } from "@/lib/modo";
import { Campo } from "./Campo";
import { Buscar } from "./Buscar";
import { coincideBusqueda } from "@/lib/radicado";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { type ProcesoLocal, type NovedadLocal, revisarSeleccion, estadoResultado } from "@/lib/cartera";
import type { EventoRevision } from "@/lib/revisiones";
import { hoyBogota } from "@/lib/fechas";
import { Radicado } from "./Radicado";
import { CarteraLocal } from "./CarteraLocal";

import { resumenProceso } from "@/lib/resumen-proceso";
import { AVISO_COLORES } from "@/lib/vistas-proceso";
import { NORMATIVA } from "@/lib/fases";

const suscribirDia = () => () => {};
export function FeedLocal({ procesos }: { procesos: ProcesoLocal[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [especialidad,setEspecialidad]=useState('');const [fuente,setFuente]=useState('');
  const [soloHoy,setSoloHoy]=useState(false);const [noRevisados,setNoRevisados]=useState(false);
  const rol=useSyncExternalStore(suscribirDia,()=>cuentaDemo()?.rol??'',()=> '');
  const fecha = useSyncExternalStore(suscribirDia, hoyBogota, () => "");
  const visibles=procesos.filter(p=>[
    coincideBusqueda(busqueda,[p.radicado,p.datos.alias,p.resultado?.despacho,...p.novedades.map(n=>n.tipo)]),
    !especialidad||tipoLocal(p)===especialidad,!fuente||p.resultado?.fuente===fuente,
    !soloHoy||p.novedades.some(n=>n.fecha.slice(0,10)===fecha),!noRevisados||p.novedades.some(n=>!n.revisada)
  ].every(Boolean));
  const [eleccion,setVista]=useState<string|null>(null);const vista=eleccion??(rol&&rol!=='ciudadano'?'revision':'inicio'); const [filtro, setFiltro] = useState<string[] | null>(null);
  const [seleccion, setSeleccion] = useState<string[]>([]); const [mensaje, setMensaje] = useState("");
  const [ultimo,setUltimo]=useState<Record<string,EventoRevision[]>|null>(null);
  const novedades = procesos.flatMap(p => p.novedades.map((n, i) => ({ p, n, i })));
  const pendientes = novedades.filter(x => !x.n.revisada && visibles.includes(x.p));
  const hoy = novedades.filter(x => x.n.fecha.slice(0, 10) === fecha);
  const fallidos = procesos.filter(p => !p.resultado?.ok || p.resultado.parcial);
  const ultima = procesos.map(p => p.resultado?.ok ? p.resultado.consultado ?? "" : "").sort().at(-1);
  const tipos = [...new Set(procesos.map(tipoLocal))];
  function filtrar(ids: string[]) { setFiltro(ids); document.getElementById("mis-procesos")?.scrollIntoView(); document.getElementById("mis-procesos")?.focus({ preventScroll: true }); }
  function revisar() { try { const ids:Record<string,string[]>={}; for(const x of pendientes.filter(x=>seleccion.includes(`${x.p.radicado}-${x.i}`))) (ids[x.p.radicado]??=[]).push(x.n.id); setUltimo(revisarSeleccion(ids));setSeleccion([]);setMensaje('Revisión guardada con autor y fecha.'); } catch { setMensaje('No se pudo guardar la revisión.'); } }
  function deshacer() { if(!ultimo)return;try {revisarSeleccion(Object.fromEntries(Object.keys(ultimo).map(k=>[k,[]])),ultimo);setUltimo(null);setMensaje('Revisión deshecha; el cambio quedó en bitácora.');}catch{setMensaje('No se pudo deshacer.');} }
  return <div className="feed-inicio mx-auto max-w-pagina px-4 sm:px-6 lg:px-8"><header className="feed-cabecera"><div><h1 className="titular text-titulo-2">Mi bandeja</h1><p className="text-meta">{procesos.every(esDemostracion) ? "Modo demostración · Datos ficticios" : "Consulta en fuentes oficiales"} · {fechaVisible(fecha)} · cartera de este navegador</p></div><button className="contador-revisar" onClick={() => setVista("revision")}><strong>{pendientes.length}</strong><span>para revisar</span></button></header><Link className="enlace-tactil" href="/registrar#varios">Cargar varios procesos (Excel o CSV)</Link>
    <details className="fuentes-resumen"><summary>{procesos.length - fallidos.length} de {procesos.length} procesos consultados{fallidos.length ? ` · ${[...new Set(fallidos.map(p => p.resultado?.fuente ?? "Fuente sin identificar"))].join(", ")}: consulta incompleta` : " · fuentes respondieron"}</summary><ul>{procesos.map(p => <li key={p.radicado}><Radicado valor={p.radicado} /> · {p.resultado?.fuente} · {estadoResultado(p.resultado)}<Link className="enlace-tactil" href={fichaLocal(p)}>Ver proceso</Link></li>)}</ul></details>
    <Buscar valor={busqueda} cambiar={setBusqueda} /><div className="flex flex-wrap gap-3" aria-label="Filtros visibles"><button className="enlace-tactil" aria-pressed={soloHoy} onClick={()=>setSoloHoy(!soloHoy)}>Hoy</button><button className="enlace-tactil" aria-pressed={noRevisados} onClick={()=>setNoRevisados(!noRevisados)}>Procesos sin revisar</button><label>Especialidad<select className="enlace-tactil" value={especialidad} onChange={e=>setEspecialidad(e.target.value)}><option value="">Todas</option>{tipos.map(t=><option key={t}>{t}</option>)}</select></label><label>Fuente<select className="enlace-tactil" value={fuente} onChange={e=>setFuente(e.target.value)}><option value="">Todas</option>{[...new Set(procesos.map(p=>p.resultado?.fuente).filter(Boolean))].map(f=><option key={f}>{f}</option>)}</select></label></div>{!visibles.length && <p role="status">No hay procesos que coincidan con su búsqueda.</p>}<div className="feed-vistas" role="group" aria-label="Vista de la bandeja"><button aria-pressed={vista === "inicio"} onClick={() => setVista("inicio")}>Mis procesos</button><button aria-pressed={vista === "revision"} onClick={() => setVista("revision")}>Por revisar · {pendientes.length}</button></div>
    {vista === "inicio" ? <><section className="feed-hoy"><div className="feed-titulo"><h2 className="titular text-titulo-2">Hoy</h2><span>{hoy.length} actualizaciones</span></div>{!hoy.length ? <p>{fallidos.length ? `No se pudo comprobar si hay novedades en ${fallidos.length} procesos: ${[...new Set(fallidos.map(p => p.resultado?.fuente ?? "fuente sin identificar"))].join(", ")}.` : "Hoy no hay novedades en sus procesos"}. Última consulta exitosa: {fechaVisible(ultima)}.</p> : <><ActualizacionesLocales items={hoy.slice(0,1)} />{hoy.length > 1 ? <details><summary>Ver las {hoy.length - 1} actualizaciones restantes</summary><ActualizacionesLocales items={hoy.slice(1)} /></details> : null}</>}</section>
    <section><div className="feed-titulo"><h2 id="mis-procesos" tabIndex={-1} className="titular text-titulo-2">Mis procesos</h2><button className="enlace-tactil" onClick={() => setFiltro(null)}>Ver todos · {procesos.length}</button></div><div role="status" className="text-meta">{filtro ? `${filtro.length} procesos coinciden con el filtro` : "Todos los procesos de su cartera"}</div><div className="procesos-grid">{visibles.filter(p => !filtro || filtro.includes(p.radicado)).map(p => <TarjetaLocal key={p.radicado} p={p} hoy={fecha} />)}</div></section>
    <section className="resumen-cartera"><h2 className="titular text-titulo-2">Resumen de mi cartera</h2><p className="text-meta">Cada cifra filtra los procesos. Solo se representan datos registrados.</p><div className="resumen-grid"><section><h3>Procesos por tipo</h3>{tipos.map(t => <button className="resumen-barra" key={t} onClick={() => filtrar(procesos.filter(p => tipoLocal(p) === t).map(p => p.radicado))}>{t}<strong>{procesos.filter(p => tipoLocal(p) === t).length}</strong></button>)}</section><section><h3>Procesos por fase</h3>{[...new Set(procesos.map(p => resumenProceso(p,fecha).fase ?? 'Sin fase determinada'))].map(f => <button key={f} className="resumen-barra" onClick={() => filtrar(procesos.filter(p => (resumenProceso(p,fecha).fase ?? 'Sin fase determinada') === f).map(p => p.radicado))}>{f}<strong>{procesos.filter(p => (resumenProceso(p,fecha).fase ?? 'Sin fase determinada') === f).length}</strong></button>)}</section><section><h3>Novedades de hoy</h3><button className="resumen-barra" onClick={() => filtrar([...new Set(hoy.map(x => x.p.radicado))])}>Actualizaciones<strong>{hoy.length}</strong></button></section><section><h3>Sin movimiento por más de 90 días</h3><button className="resumen-barra" onClick={() => filtrar(procesos.filter(p => sinMovimiento(p, fecha)).map(p => p.radicado))}>Según última actuación<strong>{procesos.filter(p => sinMovimiento(p, fecha)).length}</strong></button></section><section><h3>Términos y audiencias</h3><p className="text-meta">Sin información estructurada suficiente. Consulte la ficha y sus fechas registradas en Agenda.</p><Link href="/agenda" className="enlace-tactil">Abrir Agenda</Link></section></div></section></> : <section className="revision-masiva"><h2 className="titular text-titulo-2">Por revisar</h2><button className="enlace-tactil" onClick={() => setSeleccion(pendientes.map(x => `${x.p.radicado}-${x.i}`))}>Seleccionar todas</button><button className="enlace-tactil" disabled={!seleccion.length} onClick={revisar}>Marcar {seleccion.length} como revisadas</button><ul>{pendientes.map(({ p, n, i }) => { const id = `${p.radicado}-${i}`; return <li key={id}><Campo etiqueta={`${p.datos.alias || p.radicado} · ${n.tipo}`} type="checkbox" checked={seleccion.includes(id)} onChange={e => setSeleccion(e.target.checked ? [...seleccion, id] : seleccion.filter(x => x !== id))} /><Link className="enlace-tactil" href={`${fichaLocal(p)}#a-local-${i}`}>Abrir actualización</Link></li>; })}</ul>{ultimo ? <button className="enlace-tactil" onClick={deshacer}>Deshacer última revisión</button> : null}<p role="status">{mensaje}</p><CarteraLocal bandeja /></section>}
  </div>;
}
function fichaLocal(p: ProcesoLocal) { return `/proceso/local?radicado=${p.radicado}`; }
function tipoLocal(p: ProcesoLocal) { return p.datos["tipo de proceso"] || "Sin especialidad"; }
function sinMovimiento(p: ProcesoLocal, fecha: string) { const ultima = p.novedades.map(n => n.fecha).sort().at(-1); return Boolean(ultima && Date.parse(fecha) - Date.parse(ultima) > 90 * 86400000); }
function TarjetaLocal({ p, hoy }: { p: ProcesoLocal; hoy: string }) {
  const d = resumenProceso(p, hoy);
  return <Link href={fichaLocal(p)} className="tarjeta-proceso"><span className="tipo-proceso">{tipoLocal(p)}</span><h3 className="titular text-titulo-3">{p.datos.alias || "Proceso guardado"}</h3><Radicado valor={p.radicado} /><p className="text-meta">{p.resultado?.despacho || "Despacho sin informar"}</p><MiniFases tipo={tipoLocal(p)} fase={d.fase} /><p className="text-meta">{d.inicio ? `Inicio: ${fechaVisible(d.inicio)}` : 'Inicio: fecha de radicación sin informar'}</p><p className="text-ui">Fase actual: {d.fase ?? 'sin informar'}</p><p className="text-meta">{d.norma?.norma ?? 'Artículo por verificar'} · Por verificar con la norma</p><p className="text-meta">{d.duracion ? `Duración: ${d.duracion}` : 'Duración sin datos'} · {d.fin ? `Fin estimado de demostración: ${fechaVisible(d.fin)}` : 'Fin sin estimar'}</p>{d.fin ? <p className="text-meta">{p.datos.estimacion}</p> : null}<SemaforoPlazo tono={d.tono} detalle={d.vencimiento ? `${d.tono === 'vencido' ? 'venció' : 'vence'} ${fechaVisible(d.vencimiento)} según la fuente${p.resultado?.demostracion ? ' ficticia' : ''}` : undefined} /><p className="text-meta">{AVISO_COLORES}</p><p className="text-meta">{estadoResultado(p.resultado)}</p><span className="tarjeta-pie"><strong>{p.novedades.filter(n => !n.revisada).length} novedades sin revisar</strong><span>Abrir ficha →</span></span></Link>;
}

function ActualizacionesLocales({ items }: { items: { p: ProcesoLocal; n: NovedadLocal; i: number }[] }) { return <ul>{items.map(({ p, n, i }) => <li key={`${p.radicado}-${i}`}><Link className="hoy-actualizacion" href={`${fichaLocal(p)}#a-local-${i}`}><span>{tipoLocal(p)} · <Radicado valor={p.radicado} /><strong className="block">{n.tipo}</strong><span className="text-meta">{n.fuente} · consulta {fechaVisible(p.resultado?.consultado)}</span></span><span>Ver actualización →</span></Link></li>)}</ul>; }

export function MiniFases({ tipo, fase }: { tipo: string; fase: string | null }) {
  const lista = [...(NORMATIVA[tipo.toLowerCase()] ?? [])].sort((a, b) => a.orden - b.orden);
  if (!fase || !lista.length) return <p>Fase no cargada. Revise la última actuación.</p>;
  let i = lista.findIndex(f => f.fase === fase);
  // Fases posteriores a la sentencia (ejecución, archivo) se agregan al final de la línea.
  if (i < 0 && fase) { lista.push({ ...lista[lista.length - 1], id: `extra-${fase}`, fase, nombre: fase.charAt(0).toUpperCase() + fase.slice(1), orden: lista.length + 1 }); i = lista.length - 1; }
  const resumen = `Fase ${i + 1} de ${lista.length}: ${lista[i].nombre}. Sigue: ${lista[i + 1]?.nombre ?? 'No hay otra fase cargada'}.`;
  return <div className="fases-linea">
    <ol aria-label={`Línea de tiempo de fases. ${resumen}`}>{lista.map((f, k) => <li key={f.id} title={f.nombre} data-estado={i < 0 ? "futura" : k < i ? "pasada" : k === i ? "actual" : "futura"}><span className="sr-only">{f.nombre}</span></li>)}</ol>
    <p className="fases-resumen"><strong>{resumen}</strong></p>
  </div>;
}
