export const CLAVE_LECTURA = "atalaya.lecturas.v1";
export function snapshotLectura() { try { return localStorage.getItem(CLAVE_LECTURA) ?? "[]"; } catch { return "[]"; } }
export function suscribirLectura(fn: () => void) { window.addEventListener("storage", fn); window.addEventListener("atalaya-lecturas", fn); return () => { window.removeEventListener("storage", fn); window.removeEventListener("atalaya-lecturas", fn); }; }
export function idsLeidos(texto: string): Set<string> { try { const v = JSON.parse(texto); return new Set(Array.isArray(v) ? v.filter(x => typeof x === "string") : []); } catch { return new Set(); } }
export function abrirNovedad(id: string) { const vistos = idsLeidos(snapshotLectura()); vistos.add(id); localStorage.setItem(CLAVE_LECTURA, JSON.stringify([...vistos])); window.dispatchEvent(new Event("atalaya-lecturas")); }
