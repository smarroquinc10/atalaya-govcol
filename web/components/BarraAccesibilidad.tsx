"use client";
import { useState, useSyncExternalStore } from "react";
import { aplicarPreferencias, cambiarEscala, CLAVE_ACCESIBILIDAD, normalizarPreferencias } from "@/lib/accesibilidad";

function suscribir(fn: () => void) {
  window.addEventListener("storage", fn); window.addEventListener("atalaya-accesibilidad", fn);
  return () => { window.removeEventListener("storage", fn); window.removeEventListener("atalaya-accesibilidad", fn); };
}
function leer() { try { return localStorage.getItem(CLAVE_ACCESIBILIDAD) ?? "{}"; } catch { return "{}"; } }
function interpretar(texto: string) { try { return normalizarPreferencias(JSON.parse(texto)); } catch { return normalizarPreferencias(null); } }
function Icono({ tipo }: { tipo: string }) {
  const trazos: Record<string, React.ReactNode> = {
    persona: <><circle cx="12" cy="4" r="2" /><path d="M3 9h18M12 7v7m0 0-5 8m5-8 5 8" /></>,
    contraste: <><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" /></>,
    menos: <path d="m2 19 5-14 5 14M4 14h6m5-2h7" />,
    mas: <path d="m2 19 5-14 5 14M4 14h6m5-2h7m-3.5-3.5v7" />,
    manos: <path d="M10 21 4 15V8a1 1 0 0 1 2 0v4l3 3-1-5a1 1 0 0 1 2 0l2 7m2-14 6 6v7a1 1 0 0 1-2 0v-4l-3-3 1 5a1 1 0 0 1-2 0l-2-7" />,
  };
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{trazos[tipo]}</svg>;
}
export function BarraAccesibilidad() {
  const texto = useSyncExternalStore(suscribir, leer, () => "{}");
  const p = interpretar(texto);
  const [abierta, setAbierta] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState("");
  const movil = useSyncExternalStore(fn => { const m = matchMedia("(max-width: 1024px), (pointer: coarse)"); m.addEventListener("change", fn); return () => m.removeEventListener("change", fn); }, () => matchMedia("(max-width: 1024px), (pointer: coarse)").matches, () => true);
  const visible = abierta ?? !movil;
  function cambiar(contraste: boolean, escala: number) {
    const siguiente = { contraste, escala }; aplicarPreferencias(siguiente);
    try { localStorage.setItem(CLAVE_ACCESIBILIDAD, JSON.stringify(siguiente)); window.dispatchEvent(new Event("atalaya-accesibilidad")); setAviso(`Tamaño de letra: ${escala} %. Contraste ${contraste ? "alto" : "habitual"}.`); }
    catch { setAviso("El ajuste se aplicó, pero no se pudo guardar en este navegador."); }
  }
  return <aside className="barra-accesibilidad" aria-label="Ajustes de accesibilidad">
    <button type="button" aria-label="Accesibilidad" title="Accesibilidad" aria-expanded={visible} aria-controls="ajustes-accesibilidad" onClick={() => setAbierta(!visible)}><Icono tipo="persona" /><span className="ayuda-barra">Accesibilidad</span></button>
    <div id="ajustes-accesibilidad" hidden={!visible}>
      <button type="button" aria-label="Contraste" title="Contraste" aria-pressed={p.contraste} onClick={() => cambiar(!p.contraste, p.escala)}><Icono tipo="contraste" /><span className="ayuda-barra">Contraste</span></button>
      <button type="button" aria-label="Reducir letra" title="Reducir letra" disabled={p.escala === 87.5} onClick={() => cambiar(p.contraste, cambiarEscala(p.escala, -1))}><Icono tipo="menos" /><span className="ayuda-barra">Reducir letra</span></button>
      <button type="button" aria-label="Aumentar letra" title="Aumentar letra" disabled={p.escala === 150} onClick={() => cambiar(p.contraste, cambiarEscala(p.escala, 1))}><Icono tipo="mas" /><span className="ayuda-barra">Aumentar letra</span></button>
      <a href="https://signosenred.gov.co/" target="_blank" rel="noreferrer" aria-label="Centro de Relevo: Signos en Red (otra pestaña)" title="Centro de Relevo: Signos en Red (otra pestaña)"><Icono tipo="manos" /><span className="ayuda-barra">Centro de Relevo: Signos en Red</span></a>
    </div>
    <span role="status" className="sr-only">{aviso}</span>
  </aside>;
}
