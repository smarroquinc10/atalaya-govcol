"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { CORRIDA, FUENTES, PROCESOS, type Proceso } from "@/data/demo";
import { estado, SEMAFORO } from "@/lib/terminos";
import { Campo } from "./Campo";
import { Buscar } from "./Buscar";
import { coincideBusqueda } from "@/lib/radicado";
import { ReintentosFuente } from "./ReintentosFuente";
import { datosProceso, especialidad, novedadesHoy } from "@/lib/feed";
import { fechaCorta, fechaHora24, hora24 } from "@/lib/formato";
import { abrirNovedad, idsLeidos, snapshotLectura, suscribirLectura } from "@/lib/lectura";
import { Radicado } from "./Radicado";
import { TiraFuentes } from "./TiraFuentes";
import { FeedLocal } from "./FeedLocal";
import { CarteraLocal, useCartera } from "./CarteraLocal";

const TIPOS = ["Civil", "Laboral", "Contencioso administrativo", "Tutela", "Familia"];
const fallas = FUENTES.filter(f => f.estado === "fallo");
const hoy = novedadesHoy(PROCESOS, CORRIDA.fecha);
function useLecturas() { return idsLeidos(useSyncExternalStore(suscribirLectura, snapshotLectura, () => "[]")); }

function FuentesResumen() {
  return <details className="fuentes-resumen"><summary>{FUENTES.length - fallas.length} de {FUENTES.length} fuentes respondieron · {fallas.map(f => `${f.nombre} no respondió`).join(", ")}</summary>
    <TiraFuentes modo="corrida" etiqueta="Estado de la consulta de demostración" />
    {fallas.map(f => <div key={f.id} className="banda-falla mt-3"><p>No sabemos si hubo cambios en los procesos de {f.nombre}. Última consulta exitosa: {fechaHora24(f.ultimoExito)}.</p><ReintentosFuente /><div className="alerta-acciones"><a href={f.url} target="_blank" rel="noreferrer">Consultar en {f.nombre} (otra pestaña)</a><Link href={`/proceso/${PROCESOS.find(p => p.sinConsultar === f.id)?.id}`}>Ver proceso afectado</Link></div></div>)}
    <Link href="/fuentes" className="enlace-tactil">Ver el acta de consulta</Link>
  </details>;
}

function Hoy() {
  return <section aria-labelledby="hoy" className="feed-hoy"><div className="feed-titulo"><h2 id="hoy" className="titular text-titulo-2">Hoy</h2><span className="text-meta">{hoy.length} actualizaciones · consulta de ejemplo</span></div>
    {!hoy.length ? <p>{fallas.length ? `No se pudo comprobar si hay novedades: ${fallas.map(f => f.nombre).join(", ")} no respondió.` : "Hoy no hay novedades en sus procesos"} Última consulta exitosa: {fechaHora24(CORRIDA.fin)}.</p> : <ul className="hoy-lista">{hoy.slice(0, 1).map(({ p, a }) => <li key={`${p.id}-${a.id}`}><Link href={`/proceso/${p.id}#a-${a.id}`} className="hoy-actualizacion"><span><span className="text-meta">{especialidad(p)} · <Radicado valor={p.radicado} /></span><strong className="block text-ui">{a.tipo}</strong><span className="text-meta text-texto-2">{a.procedencias.map(f => FUENTES.find(x => x.id === f.fuente)?.nombre).join(", ")} · consultado {hora24(a.procedencias[0].consultado)}</span></span><span className="hoy-abrir">Ver actualización →</span></Link></li>)}</ul>}
    {hoy.length > 1 ? <details><summary>Ver las {hoy.length - 1} actualizaciones restantes</summary><ul>{hoy.slice(1).map(({ p, a }) => <li key={`${p.id}-${a.id}`}><Link className="hoy-actualizacion" href={`/proceso/${p.id}#a-${a.id}`}><span><Radicado valor={p.radicado} /> · {especialidad(p)}<strong className="block">{a.tipo}</strong>{a.procedencias.map(f => FUENTES.find(x => x.id === f.fuente)?.nombre).join(", ")} · {hora24(a.procedencias[0].consultado)}</span><span>Ver actualización →</span></Link></li>)}</ul></details> : null}
  </section>;
}

const TONOS_TERMINO = Object.fromEntries(Object.entries(SEMAFORO).map(([k,v]) => [k, `${v.forma} ${v.texto}`]));
function tonoTermino(p: Proceso) { const fin = p.vencimientoDemo ?? datosProceso(p).termino?.venceSegunFuente; return fin ? estado(fin.slice(0,10), CORRIDA.fecha.slice(0,10), true) : 'gris'; }
function TarjetaProceso({ p, leidas }: { p: Proceso; leidas: Set<string> }) {
  const d = datosProceso(p);
  const nuevas = p.actuaciones.filter(a => a.novedad && !leidas.has(`${p.id}-${a.id}`)).length;
  return <Link href={`/proceso/${p.id}`} className="tarjeta-proceso" data-tipo={especialidad(p)}>
    <span className="tipo-proceso">{especialidad(p)} · {nuevas} sin revisar</span><h3 className="titular text-titulo-3">{p.alias}</h3><Radicado valor={p.radicado} /><p className="text-meta text-texto-2">{p.despacho} de {p.ciudad}</p>
    <div className="mini-fases" aria-hidden="true"><span>○</span><span>●</span><span>◇</span></div>
    <p className="text-meta">{d.inicio ? `Inició el ${fechaCorta(d.inicio)}` : "Inicio: radicación sin fecha informada"} · {d.meses === null ? "Duración sin datos" : `Lleva ${d.meses} meses`}</p>
    <p className="text-ui"><strong>Fase actual:</strong> {d.fase}</p><p className="text-meta text-texto-2">Última actuación: {d.ultima?.tipo}</p><p className="text-meta">{d.norma?.norma ?? "Artículo no precisado"} · Por verificar con la norma</p><p className="text-meta">Fin estimado de demostración: {p.finEstimadoDemo}. Escenario ficticio; no es un plazo legal.</p>
    {p.vencimientoDemo || d.termino ? <p className="termino-publicado" data-tono={tonoTermino(p)}>{TONOS_TERMINO[tonoTermino(p)!]} · Fecha ficticia · vence {fechaCorta(p.vencimientoDemo ?? d.termino!.venceSegunFuente!)} según la fuente</p> : null}
    {d.audiencia ? <p className="text-meta">Próxima audiencia: {fechaHora24(d.audiencia.inicio!)}</p> : null}
    {p.sinConsultar ? <p className="text-meta text-falla-texto">■ {FUENTES.find(f => f.id === p.sinConsultar)?.nombre} no respondió</p> : null}
    <span className="tarjeta-pie"><strong>{nuevas} {nuevas === 1 ? 'novedad sin revisar' : 'novedades sin revisar'}</strong><span aria-hidden="true">Abrir ficha →</span></span>
  </Link>;
}

type Filtro = { nombre: string; ids: string[] };
function Resumen({ filtrar }: { filtrar: (f: Filtro) => void }) {
  const bloques: { titulo: string; filas: (Filtro & { cifra?: number })[] }[] = [
    { titulo: "Procesos por tipo", filas: TIPOS.map(t => ({ nombre: t, ids: PROCESOS.filter(p => especialidad(p) === t).map(p => p.id) })) },
    { titulo: "Procesos por fase", filas: [...new Set(PROCESOS.map(p=>datosProceso(p).fase))].map(f=>({nombre:f,ids:PROCESOS.filter(p=>datosProceso(p).fase===f).map(p=>p.id)})) },
    { titulo: "Términos por color", filas: Object.entries(TONOS_TERMINO).map(([tono, nombre]) => ({ nombre, ids: PROCESOS.filter(p => tonoTermino(p) === tono).map(p => p.id) })) },
    { titulo: "Audiencias de la semana", filas: [{ nombre: "Del 7 al 13 de diciembre", ids: PROCESOS.filter(p => { const a = datosProceso(p).audiencia; return a?.inicio && a.inicio.slice(0, 10) <= "2026-12-13"; }).map(p => p.id) }] },
    { titulo: "Sin movimiento por más de 90 días", filas: [{ nombre: "Según última actuación registrada", ids: PROCESOS.filter(p => datosProceso(p).inactivo).map(p => p.id) }] },
    { titulo: "Novedades por semana", filas: [{ nombre: "Actualizaciones registradas · 7–13 dic.", cifra: hoy.length, ids: [...new Set(hoy.map(x => x.p.id))] }] },
  ];
  return <section className="resumen-cartera" aria-labelledby="resumen-cartera"><h2 id="resumen-cartera" className="titular text-titulo-2">Resumen de mi cartera</h2><p className="text-meta text-texto-2">Toque una cifra para filtrar Mis procesos. Datos de demostración; las fechas de fin son escenarios ficticios.</p><div className="resumen-grid">{bloques.map(b => <section key={b.titulo}><h3 className="text-ui font-semibold">{b.titulo}</h3>{b.filas.map(f => <button key={f.nombre} onClick={() => filtrar(f)} className="resumen-barra"><span>{f.nombre}</span><strong>{f.cifra ?? f.ids.length}</strong><span className="barra-medida" style={{ width: `${(f.cifra ?? f.ids.length) / Math.max(1, ...b.filas.map(fila => fila.cifra ?? fila.ids.length)) * 100}%` }} aria-hidden="true" /></button>)}</section>)}</div></section>;
}

function RevisionMasiva() {
  const leidas = useLecturas(); const [seleccion, setSeleccion] = useState<string[]>([]); const [mensaje, setMensaje] = useState("");
  const items = hoy.filter(({ p, a }) => a.paraRevisar && !leidas.has(`${p.id}-${a.id}`));
  function marcar() { try { seleccion.forEach(abrirNovedad); setSeleccion([]); setMensaje("Novedades seleccionadas marcadas como revisadas."); } catch { setMensaje("No se pudo guardar la revisión en este navegador."); } }
  return <section className="revision-masiva"><h2 className="titular text-titulo-2">Por revisar</h2><p className="text-meta">Seleccione las novedades que ya verificó.</p><button className="enlace-tactil" onClick={() => setSeleccion(items.map(({ p, a }) => `${p.id}-${a.id}`))}>Seleccionar todas</button><button className="enlace-tactil" disabled={!seleccion.length} onClick={marcar}>Marcar {seleccion.length} como revisadas</button><ul>{items.map(({ p, a }) => { const id = `${p.id}-${a.id}`; return <li key={id}><Campo etiqueta={`${p.alias} · ${a.tipo}`} type="checkbox" checked={seleccion.includes(id)} onChange={e => setSeleccion(e.target.checked ? [...seleccion, id] : seleccion.filter(x => x !== id))} /><Link className="enlace-tactil" href={`/proceso/${p.id}#a-${a.id}`}>Abrir actualización</Link></li>; })}</ul><p role="status">{mensaje}</p></section>;
}

export function FeedInicio({ revision }: { revision: ReactNode }) {
  const cartera = useCartera();
  const [busqueda, setBusqueda] = useState("");
  const [vista, setVista] = useState("inicio"); const [filtro, setFiltro] = useState<Filtro | null>(null); const leidas = useLecturas();
  const visibles = PROCESOS.filter(p => (!filtro || filtro.ids.includes(p.id)) && coincideBusqueda(busqueda, [p.radicado,p.alias,p.despacho,...p.actuaciones.map(a => a.tipo)]));
  const pendientes = hoy.filter(({ p, a }) => a.paraRevisar && !leidas.has(`${p.id}-${a.id}`)).length;
  function filtrar(f: Filtro) { setFiltro(f); document.getElementById("mis-procesos")?.scrollIntoView({ block: "start" }); document.getElementById("mis-procesos")?.focus({ preventScroll: true }); }
  if (cartera.procesos.length) return <FeedLocal procesos={cartera.procesos} />;
  return <div className="feed-inicio mx-auto max-w-pagina px-4 sm:px-6 lg:px-8"><header className="feed-cabecera"><div><h1 className="titular text-titulo-2">Mi bandeja</h1><p className="text-meta text-texto-2">Modo demostración · Datos ficticios al 11 dic. 2026, 06:40</p></div><button className="contador-revisar" onClick={() => setVista("revision")}><strong>{pendientes}</strong><span>para revisar</span></button></header><Link className="enlace-tactil" href="/registrar#varios">Cargar varios procesos (Excel o CSV)</Link>
    <FuentesResumen /><Buscar valor={busqueda} cambiar={setBusqueda} /><div className="feed-vistas" role="group" aria-label="Vista de la bandeja"><button aria-pressed={vista === "inicio"} onClick={() => setVista("inicio")}>Inicio</button><button aria-pressed={vista === "revision"} onClick={() => setVista("revision")}>Por revisar · {pendientes}</button></div>
    {vista === "inicio" ? <><Hoy /><section aria-labelledby="mis-procesos"><div className="feed-titulo"><h2 id="mis-procesos" tabIndex={-1} className="titular text-titulo-2">Mis procesos</h2><span className="text-meta">{PROCESOS.length} de demostración</span></div><details className="leyenda-desplegable"><summary>Filtrar por especialidad · leyenda de colores</summary><div className="leyenda-tipos" aria-label="Leyenda de especialidades">{TIPOS.map(t => <button key={t} data-tipo={t} aria-pressed={filtro?.nombre === t} onClick={() => setFiltro(filtro?.nombre === t ? null : { nombre: t, ids: PROCESOS.filter(p => especialidad(p) === t).map(p => p.id) })}>{t}</button>)}</div></details>
    {filtro ? <div role="status" className="filtro-activo">{filtro.nombre}: {filtro.ids.length} procesos <button onClick={() => setFiltro(null)}>Quitar filtro</button></div> : null}<div className="procesos-grid">{visibles.map(p => <TarjetaProceso key={p.id} p={p} leidas={leidas} />)}</div>{visibles.length === 0 ? <p>No hay procesos que coincidan.</p> : null}</section><Resumen filtrar={filtrar} /><CarteraLocal bandeja /></> : <><RevisionMasiva />{revision}<CarteraLocal bandeja /></>}
  </div>;
}
