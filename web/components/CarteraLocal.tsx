"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";

import Link from "next/link";
import { ProcedenciaConsulta } from "./ProcedenciaConsulta";
import { DatosPublicos } from "./DatosPublicos";
import { procesosDelModo } from "@/lib/modo";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { estadoCartera, estadoResultado, marcarLeida, parsearCartera, PORTAL_CPNU, urlSegura, type NovedadLocal, type ProcesoLocal } from "@/lib/cartera";
import { PestanasExpediente } from "./PestanasExpediente";
import { LineaFechas } from "./FichaPestanas";
import { DocumentosConsulta } from "./DocumentosConsulta";
import { EnlacesExpediente, LineaFuente } from "./Planeador";
import { FasesProceso } from "./FasesProceso";
import { estimarFase, lineaTemporal } from "@/lib/fases";
import { SelloCaptura } from './SelloCaptura';
import { RetiroProceso } from './RetiroProceso';
import { cuentaDemo } from '@/lib/cuentas';

function suscribir(callback: () => void) {
  window.addEventListener("storage", callback); window.addEventListener("atalaya-cartera", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("atalaya-cartera", callback); };
}
function snapshot() { try { return JSON.stringify(estadoCartera()); } catch { return "error"; } }
export function useCartera() {
  const texto = useSyncExternalStore(suscribir, snapshot, () => '{"procesos":[],"error":""}');
  return useMemo(() => {
    try { const estado=JSON.parse(texto); return { procesos: procesosDelModo(parsearCartera(JSON.stringify(estado.procesos))), error: String(estado.error) }; }
    catch { return { procesos: [] as ProcesoLocal[], error: "No se pudo leer su cartera local. El almacenamiento puede estar bloqueado o dañado." }; }
  }, [texto]);
}

export function NovedadGuardada({ n, radicado, contexto = "bandeja" }: { n: NovedadLocal; radicado: string; contexto?: "bandeja" | "ficha" }) {
  const [error, setError] = useState("");
  function abrir() { if(!cuentaDemo()) return; try { marcarLeida(radicado, n.id); } catch { setError("No se pudo guardar la marca de lectura."); } }
  return <li className="border-t border-filete py-4" data-contexto={contexto} onClickCapture={e => { if ((e.target as HTMLElement).closest("a")) abrir(); }}>
    <p className="text-meta">{n.leida ? "Leída" : "● No leída"} · {fechaVisible(n.fecha)} · {n.fuente}</p>
    <h3 className="text-cuerpo font-semibold">{n.tipo}</h3><ProcedenciaConsulta demostracion={n.demostracion} fuente={n.fuente} consultado={n.consultado} enlace={n.enlace} />
    {n.estadoPublicacion === 'ya_no_publicada' ? <p className="text-ui">Esta actuación ya no aparece en la última respuesta completa de la fuente. Se conserva su historial.</p> : null}
    {n.anotacion ? <p className="whitespace-pre-wrap text-ui">{n.anotacion}</p> : null}
    <SelloCaptura sello={n.sello} />
    {n.estadoPublicacion === "corregida" ? <details><summary className="min-h-fila cursor-pointer py-3 text-ui">Actuación corregida: ver versiones anteriores</summary><ul>{n.historial?.map((v,i)=><li key={i} className="text-ui">{fechaVisible(v.fecha)} · {v.tipo}<p>{v.anotacion}</p></li>)}</ul></details> : null}
    {n.lectura ? <p className="text-ui">{n.lectura}</p> : null}
    <a href={urlSegura(n.enlace) ? n.enlace : PORTAL_CPNU} target="_blank" rel="noreferrer" className="inline-flex min-h-fila items-center text-ui">Abrir novedad en la fuente oficial (otra pestaña)</a>
    {(n.conDocumentos || /fijaci[oó]n( en)? estado/i.test(n.tipo)) && !n.anexos.length ? <DocumentosConsulta a={{ orden: null, fecha: n.fecha, tipo: n.tipo, conDocumentos: n.conDocumentos, documentosUrl: n.documentosUrl, documentos:n.documentos,codigoDespacho:n.codigoDespacho,decisiones:n.decisiones }} radicado={radicado} fuente={n.fuente} consultado={n.consultado} /> : null}
    <ul>{n.anexos.map((a, i) => <li key={`${a.url}-${i}`} className="text-ui"><a className="inline-flex min-h-fila items-center" href={urlSegura(a.url) ? a.url : n.enlace} target="_blank" rel="noreferrer">Ver anexo (PDF): {a.nombre} · {fechaVisible(a.fecha ?? n.fecha)} (otra pestaña)</a><ProcedenciaConsulta demostracion={n.demostracion} fuente={n.fuente} consultado={n.consultado} enlace={a.url} />{a.lectura === "No se pudo leer" ? <p className="text-meta text-texto-2">Anexo disponible en la fuente oficial</p> : null}</li>)}</ul>
    {error ? <p role="status">{error}</p> : null}
  </li>;
}

export function CarteraLocal({ bandeja = false }: { bandeja?: boolean }) {
  const { procesos, error } = useCartera();
  const [mensaje, setMensaje] = useState("");
  const [limite,setLimite]=useState(10);
  const noLeidos = procesos.filter(p => p.novedades.some(n => !n.leida)).length;
  const visibles = bandeja ? procesos.filter(p => p.novedades.length) : procesos;
  async function exportar(formato: "xlsx" | "csv") {
    try { const { descargar } = await import("@/lib/carga"); descargar(procesos.map(p => ({ ...p.datos, radicado: p.radicado, estado: estadoResultado(p.resultado), advertencia: "Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado." })), formato, "atalaya-cartera"); }
    catch { setMensaje("No se pudo preparar la descarga de sus datos. Intente de nuevo."); }
  }
  return <section className="mt-8 min-w-0" aria-label={bandeja ? "Novedades de su cartera" : "Su cartera"}>
    <h2 className="titular text-titulo-2">{bandeja ? "Novedades de su cartera" : "Procesos guardados en este navegador"}</h2>
    <p className="mt-2 text-ui">{noLeidos} {noLeidos === 1 ? "proceso" : "procesos"} con novedades no leídas de {procesos.length} guardados. Consultados a petición suya; sin vigilancia automática.</p>
    {error ? <p role="alert">{error}</p> : null}
    <div className="mt-3 flex flex-wrap gap-3"><button className="min-h-fila border border-control bg-hoja px-3 text-ui" disabled={!procesos.length} onClick={() => void exportar("xlsx")}>Exportar mi cartera a Excel</button><button className="min-h-fila border border-control bg-hoja px-3 text-ui" disabled={!procesos.length} onClick={() => void exportar("csv")}>Exportar mi cartera a CSV</button></div><p role="status" className="text-ui">{mensaje}</p>
    {!visibles.length ? <p className="mt-3 text-ui">{bandeja ? "Aún no hay novedades guardadas de consultas en vivo." : "No hay procesos guardados."} <Link className="inline-flex min-h-fila items-center" href="/registrar">Consultar y agregar procesos</Link></p> : null}
    <div className="mt-4 grid gap-6">{visibles.slice(0,limite).map(p => <article key={p.radicado} className="min-w-0 border border-filete bg-hoja p-4">
      <h3 className="titular text-titulo-3"><Link className="inline-flex min-h-fila items-center" href={`/proceso/${p.radicado}`}>{p.datos.alias || "Proceso guardado"}</Link></h3><p className="break-all font-mono text-meta">{p.radicado}</p><p className="text-ui">{p.resultado?.despacho} · {estadoResultado(p.resultado)}</p>
      <p className="text-meta">{estimarFase(p.datos['tipo de proceso'],p.novedades,p.resultado?.etapa) ?? 'Fase no determinada'}</p>
      <RetiroProceso radicado={p.radicado}/>
      {bandeja ? <ul>{p.novedades.map(n => <NovedadGuardada key={n.id} n={n} radicado={p.radicado} />)}</ul> : null}
    </article>)}</div>{visibles.length>limite&&<button className="enlace-tactil" onClick={()=>setLimite(n=>n+10)}>Ver más · 10 procesos</button>}
  </section>;
}

// El enlace Saltar al contenido cambia el fragmento; conserva la ficha que el usuario abrió.
let fichaAbierta = "";
function radicadoHash() { const parametro = new URLSearchParams(window.location.search).get("radicado") ?? ""; if (/^\d{23}$/.test(parametro)) return parametro; const hash = window.location.hash.slice(1); return /^\d{23}$/.test(hash) ? hash : fichaAbierta; }
function escucharHash(fn: () => void) { fichaAbierta = radicadoHash(); const cambio = () => { fichaAbierta = radicadoHash(); fn(); }; window.addEventListener("hashchange", cambio); window.addEventListener("popstate", cambio); return () => { window.removeEventListener("hashchange", cambio); window.removeEventListener("popstate", cambio); }; }
export function FichaLocal() {
  const radicado = useSyncExternalStore(escucharHash, radicadoHash, () => "");
  const { procesos, error } = useCartera();
  const p = procesos.find(p => p.radicado === radicado);
  useEffect(() => { if (p && window.location.hash.startsWith("#a-local-")) document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, [p]);
  if (!radicado) return <p className="p-6 text-ui">Cargando la ficha de este navegador… Abra un proceso desde <Link href="/cartera">Mi cartera</Link>.</p>;
  if (!p) return <div className="mx-auto max-w-pagina p-6"><h1 className="titular text-titulo-1">Proceso guardado en el navegador</h1><p>{error || "No se encontró este proceso en la cartera de este navegador."}</p><Link href="/cartera">Volver a mi cartera</Link></div>;
  return <div className="mx-auto max-w-pagina px-4 py-8 sm:px-6"><Link href="/cartera" className="inline-flex min-h-fila items-center">Volver a mi cartera</Link><h1 className="titular text-titulo-1">{p.datos.alias || "Proceso guardado"}</h1><p className="break-all font-mono text-ui">{p.radicado}</p><p>{p.resultado?.despacho} · {estadoResultado(p.resultado)}</p>
    <p className="text-ui">{p.resultado?.actuaciones?.length ?? 0} de {p.resultado?.totalActuaciones ?? p.resultado?.actuaciones?.length ?? 0} actuaciones recibidas.</p>
    {p.historialDespachos?.length ? <details><summary>Historial de despachos observados</summary><ul>{p.historialDespachos.map((d,i)=><li key={i}>{d.nombre} · {fechaVisible(d.observado)}</li>)}</ul></details>:null}
    <FasesProceso tipo={p.datos['tipo de proceso']} clase={p.resultado?.clase ?? p.resultado?.tipo} despacho={p.resultado?.despacho} actuaciones={p.novedades.map((n,i)=>({...n,id:`a-local-${i}`}))} etapa={p.resultado?.etapa} hoy={new Date().toISOString().slice(0,10)} muestras={procesos.flatMap(x=>lineaTemporal(x.datos['tipo de proceso'],x.novedades,x.datos['fecha de cierre']||new Date().toISOString().slice(0,10)).filter((_,i,lista)=>!!x.datos['fecha de cierre']||i<lista.length-1).map(s=>({proceso:x.radicado,tipo:x.datos['tipo de proceso'],fase:s.fase,dias:s.dias})))}/>
    <PestanasExpediente>{[
<div key="0" className="py-4"><h2 className="titular mt-8 text-titulo-2">Actuaciones y publicaciones</h2><p className="text-ui">Todas las novedades conservan su fecha, fuente y anexos. Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.</p><ol>{p.novedades.map((n, i) => <li key={n.id} id={`a-local-${i}`} className="scroll-mt-6 target:bg-hoja-2"><p className="mt-4 font-mono text-ui">{i + 1}</p><ul><NovedadGuardada contexto="ficha" n={n} radicado={radicado} /></ul></li>)}</ol></div>,
<div key="1" className="py-4">{p.resultado && <DatosPublicos res={p.resultado} />}<dl className="mt-4 grid gap-2 sm:grid-cols-2">{Object.entries(p.datos).filter(([k, v]) => k !== "radicado" && v).map(([k, v]) => <div key={k}><dt className="text-meta text-texto-2">{k}</dt><dd className="break-words text-ui">{v}</dd></div>)}</dl></div>,
<div key="2" className="py-4"><h2 className="titular text-titulo-2">Documentos y anexos</h2><ul>{p.novedades.filter(n => n.conDocumentos || n.anexos.length).map(n => <NovedadGuardada key={n.id} contexto="ficha" n={n} radicado={radicado} />)}</ul>    <EnlacesExpediente procesoId={radicado} /></div>,
<div key="3" className="py-4"><LineaFechas actuaciones={p.novedades.map((n,i) => ({ id: `local-${i}`, fecha: n.fecha, tipo: n.tipo }))} />    <LineaFuente fechas={(p.resultado?.actuaciones ?? []).flatMap(a => [{ fecha: a.fecha, nombre: a.tipo ?? "Actuación" }, { fecha: a.inicioTermino ?? null, nombre: "Inicio del término publicado" }, { fecha: a.finTermino ?? null, nombre: "Fin del término publicado" }]).filter((v): v is { fecha: string; nombre: string } => Boolean(v.fecha))} /></div>
    ]}</PestanasExpediente>
  </div>;
}
