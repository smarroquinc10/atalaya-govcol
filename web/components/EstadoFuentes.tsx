"use client";
import { useSyncExternalStore } from "react";
import { CLAVE_FUENTES, leerIntentos, resumirFuente } from "@/lib/estado-fuentes";
import { fechaHora24 } from "@/lib/formato";
const FUENTES = [
  ["CPNU", "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion"],
  ["SAMAI", "https://samai.consejodeestado.gov.co/"],
  ["Publicaciones Procesales", "https://publicacionesprocesales.ramajudicial.gov.co/"],
  ["Sistema de Audiencias", "https://audiencias.ramajudicial.gov.co/"],
];
function suscribir(fn: () => void) { window.addEventListener("storage", fn); window.addEventListener("atalaya-fuentes", fn); return () => { window.removeEventListener("storage", fn); window.removeEventListener("atalaya-fuentes", fn); }; }
function leer() { try { return localStorage.getItem(CLAVE_FUENTES) ?? "[]"; } catch { return "[]"; } }
export function EstadoFuentes() {
  const eventos = leerIntentos(useSyncExternalStore(suscribir, leer, () => "[]"));
  return <div>{FUENTES.map(([nombre, url]) => { const r = resumirFuente(nombre, eventos); return <section className="border-t border-filete py-6" key={nombre}><h2 className="titular text-titulo-2">{nombre}</h2><p>{r.estado}</p><p>Última consulta exitosa: {r.ultimoExito ? fechaHora24(r.ultimoExito) : "sin registro"}.</p><h3 className="font-semibold mt-3">Fallas recientes</h3>{r.fallas.length ? <ul>{r.fallas.map((f, i) => <li key={i}>{fechaHora24(f.fecha)} · No se pudo completar la consulta.</li>)}</ul> : <p>No hay fallas registradas. Esto no acredita que la fuente esté disponible.</p>}<a className="enlace-tactil" href={url} target="_blank" rel="noreferrer">Verificar en la fuente oficial<span className="sr-only">: {nombre} (otra pestaña)</span></a></section>; })}</div>;
}
