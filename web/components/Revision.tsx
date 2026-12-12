"use client";
import { Campo } from "./Campo";

import Link from "next/link";
import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { FuenteId } from "@/data/demo";
import { abrirNovedad, idsLeidos, snapshotLectura, suscribirLectura } from "@/lib/lectura";
import { SIGLA } from "./portada/siglas";

export interface ItemBandeja { id: string; grupo: string; revisar: boolean; fuentes: FuenteId[] }
type Filtro = "todas" | "revisar" | "no-vistas";
interface Estado { filtro: Filtro; setFiltro: (f: Filtro) => void; fuente: FuenteId | "todas"; setFuente: (f: FuenteId | "todas") => void; vistas: Set<string>; abrir: (id: string) => void; resaltada: (id: string) => boolean; items: ItemBandeja[] }
const Ctx = createContext<Estado | null>(null);
function useBandeja() { const b = useContext(Ctx); if (!b) throw new Error("Falta BandejaEstado"); return b; }
export function BandejaEstado({ items, children }: { items: ItemBandeja[]; children: ReactNode }) {
  const [filtro, setFiltro] = useState<Filtro>("todas"); const [fuente, setFuente] = useState<FuenteId | "todas">("todas"); const [error, setError] = useState("");
  const texto = useSyncExternalStore(suscribirLectura, snapshotLectura, () => "[]"); const vistas = useMemo(() => idsLeidos(texto), [texto]);
  function abrir(id: string) { try { abrirNovedad(id); } catch { setError("No se pudo guardar la lectura en este navegador."); } }
  function resaltada(id: string) { const i = items.find(i => i.id === id); if (!i) return false; return (filtro === "todas" || (filtro === "revisar" ? i.revisar : !vistas.has(id))) && (fuente === "todas" || i.fuentes.includes(fuente)); }
  return <Ctx.Provider value={{ items, filtro, setFiltro, fuente, setFuente, vistas, abrir, resaltada }}>{children}{error ? <p role="alert">{error}</p> : null}</Ctx.Provider>;
}

export function FiltrosBandeja({ fuentes }: { fuentes: FuenteId[] }) {
  const b = useBandeja(); const opciones: [Filtro, string][] = [["todas", "Todas"], ["revisar", "Para revisar"], ["no-vistas", "No leídas"]];
  return <div className="border-b border-filete-fuerte pb-4"><p className="text-meta text-texto-2">Resaltar coincidencias. Ninguna novedad se oculta.</p><div className="mt-2 flex flex-wrap gap-2"><div role="group" aria-label="Resaltar novedades" className="flex flex-wrap gap-2">{opciones.map(([id, texto]) => <button key={id} aria-pressed={b.filtro === id} onClick={() => b.setFiltro(id)} className={`min-h-fila border border-control px-3 text-ui ${b.filtro === id ? "bg-noche-2 text-noche-texto" : "bg-hoja text-texto"}`}>{texto}</button>)}</div><Campo como="select" etiqueta="Fuente" value={b.fuente} onChange={e => b.setFuente(e.target.value as FuenteId | "todas")} className="min-h-fila border border-control bg-hoja px-2 text-ui"><option value="todas">Todas</option>{fuentes.map(f => <option key={f} value={f}>{SIGLA[f]}</option>)}</Campo></div></div>;
}
export function GrupoBandeja({ ids: _ids, children, ...rest }: { ids: string[]; children: ReactNode } & React.HTMLAttributes<HTMLElement>) { void _ids; return <article {...rest}>{children}</article>; }
export function ItemNovedad({ id, revisar, children }: { id: string; revisar: boolean; children: ReactNode }) {
  const b = useBandeja();
  return <li id={`n-${id}`} data-vista={b.vistas.has(id) ? "si" : "no"} data-revisar={revisar ? "si" : "no"} onClickCapture={e => { if ((e.target as HTMLElement).closest("a")) b.abrir(id); }} className={`novedad relative grid grid-cols-[1.75rem_minmax(0,1fr)] border-t border-filete py-6 first:border-t-0 sm:grid-cols-[2.25rem_minmax(0,1fr)] ${(b.filtro !== "todas" || b.fuente !== "todas") && b.resaltada(id) ? "bg-hoja-2" : ""}`}>{children}</li>;
}
export function EstadoVista({ id }: { id: string }) { const b = useBandeja(); return <span className="text-meta">{b.vistas.has(id) ? "Leída" : "No leída"}</span>; }
export function BotonVista({ id }: { id: string }) { const b = useBandeja(); const item = b.items.find(i => i.id === id); const actuacion = item ? id.slice(item.grupo.length + 1) : ""; return <Link href={`/proceso/${item?.grupo}#a-${actuacion}`} onClick={() => b.abrir(id)} className="inline-flex min-h-fila items-center border border-control bg-hoja px-4 text-ui">Abrir novedad</Link>; }
export function VacioFiltro() { return null; }
export function LecturaFicha({ id, ancla }: { id: string; ancla: string }) {
  const texto = useSyncExternalStore(suscribirLectura, snapshotLectura, () => "[]"); const [error, setError] = useState("");
  return <span className="text-meta"><a className="inline-flex min-h-fila items-center" href={`#${ancla}`} onClick={() => { try { abrirNovedad(id); } catch { setError("No se pudo guardar la lectura."); } }}>{idsLeidos(texto).has(id) ? "Leída · Abrir novedad" : "No leída · Abrir novedad"}</a>{error}</span>;
}
export function LecturaContenedor({ novedadId, children, ...props }: { novedadId?: string; children: ReactNode } & React.HTMLAttributes<HTMLLIElement>) {
  const [error, setError] = useState("");
  return <li {...props} onClickCapture={e => { if (!novedadId || !(e.target as HTMLElement).closest("a")) return; try { abrirNovedad(novedadId); } catch { setError("No se pudo guardar la lectura."); } }}>{children}{error ? <p role="alert">{error}</p> : null}</li>;
}
