import {LineaGuion} from './LineaGuion';
import type {EstadoTermino} from '@/lib/terminos';
import { AvisoVideo } from './BaseVideo';
import {SemaforoPlazo} from '../SemaforoPlazo';

const TARJETAS: {fase:number;total:number;titulo:string;inicio:string;actual:string;norma:string;duracion:string;fin:string;alerta:string;color:EstadoTermino;novedades:number}[] = [
  { fase: 6, total: 8, titulo: 'Audiencia de instrucción y juzgamiento', inicio: '2025-03-14', actual: 'audiencia de instrucción y juzgamiento', norma: 'arts. 373, Ley 1564 de 2012', duracion: '9 meses y 29 días', fin: '2027-01-10', alerta: 'vence 2027-01-20 según la fuente ficticia', color: 'verde', novedades: 6 },
  { fase: 8, total: 8, titulo: 'Recursos (reposición y apelación)', inicio: '2025-05-13', actual: 'recursos', norma: 'arts. 318 y ss. y 320 y ss., Ley 1564 de 2012', duracion: '5 meses y 29 días', fin: '2026-06-30', alerta: 'vence 2026-12-18 según la fuente ficticia', color: 'amarillo', novedades: 8 },
  { fase: 8, total: 8, titulo: 'Recursos (reposición y apelación)', inicio: '2025-01-16', actual: 'recursos', norma: 'arts. 318 y ss. y 320 y ss., Ley 1564 de 2012', duracion: '9 meses y 26 días', fin: '2026-07-11', alerta: 'vence 2026-12-14 según la fuente ficticia', color: 'rojo', novedades: 6 },
  { fase: 8, total: 8, titulo: 'Recursos', inicio: '2025-07-16', actual: 'recursos', norma: 'arts. 318 y ss., Ley 1564 de 2012', duracion: '', fin: '', alerta: 'venció 2026-12-11 según la fuente ficticia', color: 'vencido', novedades: 4 },
];
export function faseVideo(radicado:string,version:1|2=2){
  const numero=Number(radicado.slice(16,21));
  const indice=version===1 && [90001,90003,90005].includes(numero) ? [90001,90003,90005].indexOf(numero) : (numero-90001+TARJETAS.length)%TARJETAS.length;
  const t=TARJETAS[indice];
  if(version===1 && indice===1) return {...t,duracion:'5 meses y 28 días',fin:'2026-06-10'};
  if(version===1 && indice===2) return {...t,inicio:'2025-07-16',duracion:'10 meses y 25 días'};
  return t;
}
export function FaseVideo({ radicado, filtrada = false, version = 2 }: { radicado: string; filtrada?: boolean; version?:1|2 }) {
  const t = faseVideo(radicado,version);
  return <section className="v-fase-tarjeta"><AvisoVideo>Fase, duración, novedades y plazo del video; corresponden solo al expediente ficticio de esta tarjeta.</AvisoVideo>{filtrada && <span className="v-sin-revisar">{t.novedades} sin revisar</span>}<LineaGuion compacto contencioso={t.total === 9} fase={t.fase} /><strong>Fase {t.fase} de {t.total}: {t.titulo}</strong><p>Inicio: {t.inicio}</p><p>Fase actual: {t.actual}</p><p>{t.norma} · Por verificar con la norma</p>{t.duracion && <p>Duración: {t.duracion} · Fin estimado de demostración: {t.fin}</p>}<p>Escenario ficticio ilustrativo; no es un plazo legal ni una predicción</p><SemaforoPlazo tono={t.color} detalle={t.alerta} /><strong>{t.novedades} novedades sin revisar</strong></section>;
}
