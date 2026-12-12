"use client";
import { useEffect, useState, type ReactNode } from "react";
const PESTANAS = ["Actuaciones", "Datos del proceso", "Documentos", "Fases"];
export function PestanasExpediente({ children }: { children: ReactNode[] }) {
  const [tab, setTab] = useState(0);
  useEffect(() => { const cambiar = () => { if (location.hash.startsWith("#a-")) setTab(0); }; window.addEventListener("hashchange", cambiar); return () => window.removeEventListener("hashchange", cambiar); }, []);
  useEffect(() => { if (tab !== 0) return; const frame = requestAnimationFrame(() => { if (location.hash.startsWith("#a-")) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" }); }); return () => cancelAnimationFrame(frame); }, [tab]);
  return <><div className="ficha-pestanas mx-auto max-w-pagina px-4" role="tablist" aria-label="Ficha del proceso">{PESTANAS.map((nombre, i) => <button key={nombre} role="tab" id={`ficha-tab-${i}`} aria-controls={`ficha-panel-${i}`} aria-selected={tab === i} tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)} onKeyDown={e => { const destinos: Record<string, number> = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 }; if (e.key in destinos) { e.preventDefault(); setTab(destinos[e.key]); document.getElementById(`ficha-tab-${destinos[e.key]}`)?.focus(); } }}>{nombre}</button>)}</div>
    {children.map((contenido, i) => <div key={PESTANAS[i]} role="tabpanel" id={`ficha-panel-${i}`} aria-labelledby={`ficha-tab-${i}`} hidden={tab !== i}>{contenido}</div>)}
  </>;
}
