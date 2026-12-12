export interface IntentoFuente { fuente: string; fecha: string; ok: boolean }
export const CLAVE_FUENTES = "atalaya.estado-fuentes.v1";
export function resumirFuente(fuente: string, eventos: IntentoFuente[]) {
  const propios = eventos.filter(e => e.fuente === fuente).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return { estado: propios.length ? propios[0].ok ? "Consulta respondida" : "No se pudo consultar" : "Sin consultas registradas", ultimoExito: propios.find(e => e.ok)?.fecha, fallas: propios.filter(e => !e.ok).slice(0, 5) };
}
export function leerIntentos(texto: string): IntentoFuente[] {
  try { const datos: unknown = JSON.parse(texto); return Array.isArray(datos) ? datos.filter((e): e is IntentoFuente => !!e && typeof e === "object" && typeof e.fuente === "string" && typeof e.fecha === "string" && Number.isFinite(Date.parse(e.fecha)) && typeof e.ok === "boolean") : []; } catch { return []; }
}
export function registrarIntento(fuente: string, ok: boolean) {
  try { const previos = leerIntentos(localStorage.getItem(CLAVE_FUENTES) ?? "[]"); localStorage.setItem(CLAVE_FUENTES, JSON.stringify([...previos, { fuente, ok, fecha: new Date().toISOString() }].slice(-200))); window.dispatchEvent(new Event("atalaya-fuentes")); } catch { /* La consulta sigue disponible aunque el navegador impida guardar el registro. */ }
}
