import { AvisoVideo } from './BaseVideo';

const TARJETAS = [
  { fase: 6, total: 8, titulo: 'Audiencia de instrucción y juzgamiento', inicio: '2025-03-14', actual: 'audiencia de instrucción y juzgamiento', norma: 'arts. 373, Ley 1564 de 2012', duracion: '9 meses y 29 días', fin: '2027-01-10', alerta: '● Atención · vence 2027-01-10 según la fuente ficticia', color: 'amarillo', novedades: 6 },
  { fase: 8, total: 8, titulo: 'Recursos (reposición y apelación)', inicio: '2025-05-13', actual: 'recursos', norma: 'arts. 318 y ss. y 320 y ss., Ley 1564 de 2012', duracion: '5 meses y 28 días', fin: '2026-06-10', alerta: '● Atención · vence 2026-12-18 según la fuente ficticia', color: 'amarillo', novedades: 8 },
  { fase: 8, total: 8, titulo: 'Recursos (reposición y apelación)', inicio: '2025-07-16', actual: 'recursos', norma: 'arts. 318 y ss. y 320 y ss., Ley 1564 de 2012', duracion: '10 meses y 25 días', fin: '2026-07-11', alerta: '▲ Vence pronto · vence 2026-12-14 según la fuente ficticia', color: 'rojo', novedades: 6 },
];
const FILTRADAS = [
  { ...TARJETAS[2], novedades: 8 },
  { fase: 6, total: 9, titulo: 'Audiencia de pruebas', inicio: '2025-09-12', actual: 'audiencia de pruebas', norma: 'arts. 181, Ley 1437 de 2011', duracion: '', fin: '', alerta: '● A tiempo · vence 2027-01-20 según la fuente ficticia', color: 'verde', novedades: 6 },
  { ...TARJETAS[1], alerta: '■ Vencido · venció 2026-12-11 según la fuente ficticia', color: 'vencido', novedades: 8 },
  { ...TARJETAS[1], alerta: '▲ Vence pronto · vence 2026-12-15 según la fuente ficticia', color: 'rojo', novedades: 6 },
];
export function FaseVideo({ indice, filtrada = false }: { indice: number; filtrada?: boolean }) {
  const t = filtrada ? FILTRADAS[indice % 4] : TARJETAS[indice % 3];
  return <section className="v-fase-tarjeta"><AvisoVideo>Fase, duración, novedades y plazo del video; no corresponden al caso real de esta tarjeta.</AvisoVideo>{filtrada && <span className="v-sin-revisar">{t.novedades} sin revisar</span>}<div className="v-mini-fases" aria-label={`Fase ${t.fase} de ${t.total}`}>{Array.from({ length: t.total }, (_, i) => <span key={i} data-completa={i < t.fase} />)}</div><strong>Fase {t.fase} de {t.total}: {t.titulo}</strong>{filtrada && indice === 1 && <p>Sigue: Alegatos de conclusión</p>}<p>Inicio: {t.inicio}</p><p>Fase actual: {t.actual}</p><p>{t.norma} · Por verificar con la norma</p>{t.duracion && <p>Duración: {t.duracion} · Fin estimado de demostración: {t.fin}</p>}<p>Escenario ficticio ilustrativo; no es un plazo legal ni una predicción</p><p className="v-estado" data-color={t.color}>{t.alerta}</p><strong>{t.novedades} novedades sin revisar</strong></section>;
}
