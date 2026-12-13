import * as catalogo from '../data/casos-reales.json';

export const FUENTES_VIDEO = ['CPNU', 'SAMAI', 'Publicaciones Procesales', 'SIUGJ', 'SGDE', 'Correo'];
export function radicadoVideo(valor: string) {
  return valor.replace(/^(\d{5})(\d{2})(\d{2})(\d{3})(\d{4})(\d{5})(\d{2})$/, '$1 $2 $3 $4 $5 $6 $7');
}
export const ESCENAS = [
  { id: 'problema', inicio: 0, fin: 8, titulo: 'Fragmentación y sobrecarga' },
  { id: 'dolores', inicio: 8, fin: 18, titulo: 'Revisar portales, uno por uno' },
  { id: 'manifiesto', inicio: 18, fin: 24, titulo: 'Todo a la vista' },
  { id: 'marca', inicio: 24, fin: 34, titulo: 'Atalaya GovCol' },
  { id: 'registro', inicio: 34, fin: 36, titulo: 'Registrar varios procesos' },
  { id: 'fuentes', inicio: 36, fin: 40, titulo: 'Seis fuentes, una sola bandeja' },
  { id: 'bandeja', inicio: 40, fin: 44, titulo: 'Cada mañana, solo lo que cambió' },
  { id: 'escala', inicio: 44, fin: 45, titulo: '1.000 procesos' },
  { id: 'filtros', inicio: 45, fin: 49, titulo: 'Hoy · No revisados' },
  { id: 'documento', inicio: 49, fin: 54, titulo: 'Auto que fija fecha de audiencia' },
  { id: 'etapas', inicio: 54, fin: 57, titulo: 'Etapas del proceso' },
  { id: 'semaforo', inicio: 57, fin: 60, titulo: 'Semáforo de términos' },
  { id: 'estadisticas', inicio: 60, fin: 62, titulo: 'Qué atender primero' },
  { id: 'ficha', inicio: 62, fin: 71, titulo: 'Sello de procedencia' },
  { id: 'perfiles', inicio: 71, fin: 76, titulo: 'Cada perfil ve lo que le corresponde' },
  { id: 'sirna', inicio: 76, fin: 80, titulo: 'Verificar correo entrante' },
  { id: 'cierre', inicio: 80, fin: 89, titulo: 'Menos tiempo buscando. Más tiempo resolviendo.' },
] as const;
export function escenaEn(segundo: number) { return ESCENAS.find(e => segundo < e.fin) ?? ESCENAS[16]; }
export function estadoSemaforo(dias: number) {
  if (dias <= 2) return { color: 'rojo', texto: '▲ Vence pronto' };
  if (dias <= 5) return { color: 'amarillo', texto: '◆ Atención: se acerca el término' };
  return { color: 'verde', texto: '● A tiempo' };
}
export function verificarSirnaIlustrativo(correo: string, radicado: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()) || !/^\d{23}$/.test(radicado)) return 'invalido';
  return correo.trim().toLowerCase() === 'abogado1@example.com' ? 'vigente' : 'no_figura';
}
export function procesosVideo() {
  return catalogo.casos.filter(c => c.resultado?.encontrado).map((c, i) => ({
    radicado: c.radicado, resultado: c.resultado!,
    especialidad: /administrativ/i.test(c.resultado?.despacho ?? '') ? 'contencioso' : 'civil',
    cambio: i === 1 || i === 2, revisado: i === 0,
  }));
}
export type ProcesoVideo = ReturnType<typeof procesosVideo>[number];
export type FiltroVideo = { buscar: string; hoy: boolean; noRevisados: boolean; especialidad: string; fuente: string };
const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f\s.-]/g, '').toLowerCase();
export function filtrarVideo(procesos: ProcesoVideo[], f: FiltroVideo) {
  return procesos.filter(p => {
    const texto = normalizar([p.radicado, p.resultado.despacho, ...p.resultado.actuaciones.map(a => a.tipo)].join(' '));
    const criterios = [!f.hoy || p.cambio, !f.noRevisados || !p.revisado, !f.especialidad || p.especialidad === f.especialidad, !f.fuente || p.resultado.fuente === f.fuente, texto.includes(normalizar(f.buscar))];
    return criterios.every(Boolean);
  });
}
