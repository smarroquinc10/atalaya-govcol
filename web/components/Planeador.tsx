"use client";
import {AVISO_COLORES} from '@/lib/vistas-proceso';
import {SemaforoPlazo} from './SemaforoPlazo';
import { fechaHora as fechaVisible } from "@/lib/formato";
import { estado } from "@/lib/terminos";
import { coincideBusqueda } from "@/lib/radicado";
import { Campo } from "./Campo";

import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { fechaValida, hoyBogota } from "@/lib/fechas";
import { urlSegura } from "@/lib/cartera";
import { useCartera } from "./CarteraLocal";
import { useCuenta } from './SesionCuenta';
import { clavePrivada } from '@/lib/cuentas';

const BOTON = "inline-flex min-h-fila items-center border border-control bg-hoja px-4 text-ui text-texto hover:bg-hoja-2";
function suscribir(callback: () => void) { window.addEventListener("storage", callback); window.addEventListener("atalaya-local", callback); return () => { window.removeEventListener("storage", callback); window.removeEventListener("atalaya-local", callback); }; }
function useLista<T>(base: string, inicial: T[] = []) {
  const cuenta=useCuenta();const clave=clavePrivada(base,cuenta);
  const texto = useSyncExternalStore(suscribir, () => { try { return localStorage.getItem(clave) ?? ""; } catch { return "!"; } }, () => "");
  const lista = useMemo(() => { if (!texto) return inicial; try { const v = JSON.parse(texto); return Array.isArray(v) ? v as T[] : null; } catch { return null; } }, [texto, inicial]);
  function guardar(datos: T[]) { if (lista === null) throw new Error(); localStorage.setItem(clave, JSON.stringify(datos)); window.dispatchEvent(new Event("atalaya-local")); }
  return { lista, guardar };
}

interface Enlace { url: string; fecha: string; nombre: string }
const EJEMPLO_ENLACE: Enlace[] = [{ nombre: "Carpeta ficticia enviada por el despacho", fecha: "2026-12-09", url: "https://example.com/expediente-ficticio" }];
export function EnlacesExpediente({ procesoId, ejemplo = false }: { procesoId: string; ejemplo?: boolean }) {
  const id = useId();
  const { lista, guardar } = useLista<Enlace>(`atalaya.enlaces.v1.${procesoId}`, ejemplo ? EJEMPLO_ENLACE : []);
  const [mensaje, setMensaje] = useState("");
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const d = new FormData(form);
    const url = String(d.get("url") ?? "").trim(); const fecha = String(d.get("fecha") ?? ""); const nombre = String(d.get("nombre") ?? "").trim();
    if (!urlSegura(url) || !fechaValida(fecha) || !nombre) { setMensaje("Escriba un enlace https, un nombre y una fecha válida."); return; }
    try { const sinRepetido = (lista ?? []).filter(x => x.url !== url); guardar([...sinRepetido, { url, fecha, nombre }]); form.reset(); setMensaje("Enlace guardado en este navegador."); } catch { setMensaje("No se pudo guardar el enlace. Revise el almacenamiento del navegador."); }
  }
  return <section className="mt-8 border-t border-filete pt-4" aria-labelledby={`${id}-titulo`}><h2 id={`${id}-titulo`} className="titular text-titulo-2">Enlaces del expediente</h2><p className="mt-2 text-ui">Este tipo de enlace puede vencer; Atalaya guarda el enlace, no los documentos.</p>
    <p className="text-meta">{AVISO_COLORES}</p>{lista === null ? <p role="alert">No se pudieron leer sus enlaces guardados.</p> : <ul>{lista.map(e => <li key={e.url} className="border-b border-filete py-2"><a className="inline-flex min-h-fila items-center break-all text-ui" href={urlSegura(e.url) ? e.url : undefined} target="_blank" rel="noreferrer">{e.nombre} (otra pestaña)</a><p className="text-meta text-texto-2">Recibido: {fechaVisible(e.fecha)}</p></li>)}</ul>}
    <form onSubmit={enviar} className="mt-4 grid gap-3"><Campo etiqueta="Nombre del enlace" id={`${id}-nombre`} name="nombre" required maxLength={200} /><Campo etiqueta="Enlace enviado por el despacho" id={`${id}-url`} name="url" type="url" required placeholder="https://example.com/expediente-ficticio" /><Campo etiqueta="Fecha de recibido" id={`${id}-fecha`} name="fecha" type="date" required /><button className={BOTON}>Guardar enlace</button></form><p role="status" className="mt-2 text-ui">{mensaje}</p>
  </section>;
}

export function LineaFuente({ fechas }: { fechas: { fecha: string; nombre: string }[] }) {
  const hoy = useSyncExternalStore(suscribir, hoyBogota, () => "");
  const ordenadas = [...fechas, ...(hoy ? [{ fecha: hoy, nombre: "Hoy" }] : [])].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return <section className="mt-8 border-t border-filete pt-4"><h2 className="titular text-titulo-2">Fechas del expediente</h2><p className="mt-2 text-ui">Transcrito de la fuente. Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.</p><ol className="mt-3 border-l border-filete-fuerte pl-4">{ordenadas.map((f, i) => <li key={`${f.fecha}-${i}`} className="py-2 text-ui text-texto"><time dateTime={f.fecha}>{fechaVisible(f.fecha)}</time> · {f.nombre}</li>)}</ol></section>;
}

interface FechaPropia { id: string; proceso: string; fecha: string; nombre: string }
export function MisFechas({ busqueda = "" }: { busqueda?: string }) {
  const id = useId(); const { lista, guardar } = useLista<FechaPropia>("atalaya.fechas.v1"); const [mensaje, setMensaje] = useState("");
  const { procesos } = useCartera(); const hoy = useSyncExternalStore(suscribir, hoyBogota, () => "");
  const opciones = procesos.map(p => ({ radicado: p.radicado, alias: p.datos.alias || p.radicado })).filter((p, i, xs) => xs.findIndex(x => x.radicado === p.radicado) === i);
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const d = new FormData(form); const fecha = String(d.get("fecha") ?? ""); const nombre = String(d.get("nombre") ?? "").trim(); const proceso = String(d.get("proceso") ?? "");
    if (!fechaValida(fecha) || !nombre || !opciones.some(p => p.radicado === proceso)) { setMensaje("Revise el proceso, el nombre y la fecha."); return; }
    const clave = `${proceso}-${fecha}-${nombre}`;
    try { guardar([...(lista ?? []).filter(f => f.id !== clave), { id: clave, proceso, fecha, nombre }]); form.reset(); setMensaje("Fecha registrada por usted y guardada en este navegador."); } catch { setMensaje("No se pudo guardar la fecha en este navegador."); }
  }
  return <section className="mt-10 border-t border-filete-fuerte pt-5"><h2 className="titular text-titulo-2">Mis fechas</h2><p className="mt-2 text-ui">Fecha registrada por usted. Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.</p><p className="text-meta text-texto-2">Solo estas fechas cambian de tono al acercarse. La fecha de notificación y los días de una hoja importada no determinan ese cambio de tono.</p>
    <form onSubmit={enviar} className="mt-4 grid gap-3 sm:grid-cols-2"><Campo como="select" etiqueta="Proceso" id={`${id}-proceso`} name="proceso">{opciones.map(p => <option key={p.radicado} value={p.radicado}>{p.alias}</option>)}</Campo><Campo etiqueta="Nombre de su fecha" id={`${id}-nombre`} name="nombre" required maxLength={200} /><Campo etiqueta="Fecha límite que usted registra" id={`${id}-fecha`} name="fecha" type="date" required /><button className={BOTON}>Guardar mi fecha</button></form><p role="status" className="mt-2 text-ui">{mensaje}</p>
    <p className="text-meta">{AVISO_COLORES}</p>{lista === null ? <p role="alert">No se pudieron leer sus fechas guardadas.</p> : <ul className="mt-4">{[...lista].filter(f => coincideBusqueda(busqueda,[f.proceso,f.nombre,opciones.find(p => p.radicado === f.proceso)?.alias])).sort((a, b) => a.fecha.localeCompare(b.fecha)).map(f => { const clase = "text-texto"; return <li key={f.id} className="border-b border-filete py-3"><p className={`font-semibold text-ui ${clase}`}>{hoy && <SemaforoPlazo tono={estado(f.fecha,hoy)} />} {fechaVisible(f.fecha)} · {f.nombre}</p><p className="text-meta text-texto-2">{opciones.find(p => p.radicado === f.proceso)?.alias ?? f.proceso}. Fecha registrada por usted. Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.</p></li>; })}</ul>}
  </section>;
}
