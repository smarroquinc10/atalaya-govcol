export const limpiarRadicado = (s: string) => s.replace(/[\s.-]/g, '');
const LONGITUDES = [5,2,2,3,4,5,2];
export function bloquesRadicado(s: string): string[] {
  const d = limpiarRadicado(s); let inicio = 0;
  return LONGITUDES.map(n => { const b = d.slice(inicio,inicio+n); inicio += n; return b; });
}
export function formatoEntrada(s: string): string {
  const limpio = limpiarRadicado(s);
  if (!/^\d*$/.test(limpio) || limpio.length > 23) return s;
  return bloquesRadicado(limpio).filter(Boolean).join('\u2009');
}
export function fuenteRadicado(s: string): 'SAMAI' | 'Rama Judicial' | null {
  const d = limpiarRadicado(s);
  if (!/^\d{7,23}$/.test(d)) return null;
  return ['03','23','33'].includes(d.slice(5,7)) ? 'SAMAI' : 'Rama Judicial';
}
export const normalizarBusqueda = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-CO').trim();
export function coincideBusqueda(busqueda: string, valores: (string | null | undefined)[]): boolean {
  const q = normalizarBusqueda(busqueda);
  if (!q) return true;
  return valores.some(v => { const texto = normalizarBusqueda(v ?? ''); return texto.includes(q) || (/^[\d\s.-]+$/.test(q) && limpiarRadicado(texto).includes(limpiarRadicado(q))); });
}
