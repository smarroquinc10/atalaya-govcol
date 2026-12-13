import type {EstadoTermino} from '@/lib/terminos';
import { AvisoVideo } from './BaseVideo';
import {SemaforoPlazo} from '../SemaforoPlazo';

const TARJETAS: {fase:number;total:number;titulo:string;inicio:string;actual:string;norma:string;duracion:string;fin:string;alerta:string;color:EstadoTermino;novedades:number}[] = [
  { fase: 6, total: 8, titulo: 'Audiencia de instrucción y juzgamiento', inicio: '2025-03-14', actual: 'audiencia de instrucción y juzgamiento', norma: 'arts. 373, Ley 1564 de 2012', duracion: '9 meses y 29 días', fin: '2027-01-10', alerta: 'vence 2027-01-20 según la fuente ficticia', color: 'verde', novedades: 6 },
  { fase: 8, total: 8, titulo: 'Recursos (reposición y apelación)', inicio: '2025-05-13', actual: 'recursos', norma: 'arts. 318 y ss. y 320 y ss., Ley 1564 de 2012', duracion: '5 meses y 28 días', fin: '2026-06-10', alerta: 'vence 2026-12-18 según la fuente ficticia', color: 'amarillo', novedades: 8 },
  { fase: 8, total: 8, titulo: 'Recursos (reposición y apelación)', inicio: '2025-07-16', actual: 'recursos', norma: 'arts. 318 y ss. y 320 y ss., Ley 1564 de 2012', duracion: '10 meses y 25 días', fin: '2026-07-11', alerta: 'vence 2026-12-14 según la fuente ficticia', color: 'rojo', novedades: 6 },
  { fase: 8, total: 8, titulo: 'Recursos', inicio: '2025-07-16', actual: 'recursos', norma: 'arts. 318 y ss., Ley 1564 de 2012', duracion: '', fin: '', alerta: 'venció 2026-12-11 según la fuente ficticia', color: 'vencido', novedades: 4 },
];
export function faseVideo(radicado:string){return TARJETAS[(Number(radicado.slice(16,21))-1+TARJETAS.length)%TARJETAS.length];}
export function FaseVideo({ radicado, filtrada = false }: { radicado: string; filtrada?: boolean }) {
  const t = faseVideo(radicado);
  return <section className="v-fase-tarjeta"><AvisoVideo>Fase, duración, novedades y plazo del video; corresponden solo al expediente ficticio de esta tarjeta.</AvisoVideo>{filtrada && <span className="v-sin-revisar">{t.novedades} sin revisar</span>}<div className="v-mini-fases" aria-label={`Fase ${t.fase} de ${t.total}`}>{Array.from({ length: t.total }, (_, i) => <span key={i} data-estado={i < t.fase - 1 ? 'completa' : i === t.fase - 1 ? 'actual' : 'futura'} />)}</div><strong>Fase {t.fase} de {t.total}: {t.titulo}</strong><p>Inicio: {t.inicio}</p><p>Fase actual: {t.actual}</p><p>{t.norma} · Por verificar con la norma</p>{t.duracion && <p>Duración: {t.duracion} · Fecha de referencia ilustrativa: {t.fin}</p>}<p>Escenario ficticio ilustrativo; no es un plazo legal ni una predicción</p><SemaforoPlazo tono={t.color} detalle={t.alerta} /><strong>{t.novedades} novedades sin revisar</strong></section>;
}
