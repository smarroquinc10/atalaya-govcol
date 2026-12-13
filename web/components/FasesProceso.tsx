import {SemaforoPlazo} from './SemaforoPlazo';
import {AVISO_COLORES,tonoFecha} from '@/lib/vistas-proceso';
import { fechaHora as fechaVisible } from "@/lib/formato";
import { AVISO_FASE, vencimientoFase, PLANTILLAS, normaFase, estimarFase, lineaTemporal, estimarDuracion, duracionCalendario, type ActoFase, type Muestra } from "@/lib/fases";

export function FasesProceso({ tipo, actuaciones, etapa, hoy, muestras=[] }: {tipo:string;actuaciones:ActoFase[];etapa?:string|null;hoy:string;muestras?:Muestra[]}) {
  const actual=estimarFase(tipo,actuaciones,etapa);
  if (!actual) return <section className="my-6"><h2>Fases del proceso</h2><p>Fase no cargada. Revise la última actuación.</p></section>;
  const segmentos=lineaTemporal(tipo,actuaciones,hoy);
  const fases=PLANTILLAS[tipo] ?? [];
  const faltan=actual?fases.slice(fases.indexOf(actual)+1):fases;
  const total=segmentos.reduce((s,h)=>s+h.dias,0);
  const estimaciones=faltan.map(f=>estimarDuracion(muestras,tipo,f));
  const suficiente=estimaciones.length>0 && estimaciones.every(Boolean);
  return <section aria-label="Fases del proceso" className="my-6 min-w-0 border border-filete bg-hoja p-4">
    <h2 className="titular text-titulo-2">{actual ?? 'Fase no determinada'}</h2><p className="text-meta">{AVISO_FASE}</p><p className="text-meta">{AVISO_COLORES}</p>
    <p className="mt-3 text-ui">{total} días transcurridos desde la primera fase observada.</p>
    <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain" tabIndex={0} aria-label="Línea de tiempo a escala; desplácese para recorrer las fechas">
      <div className="flex min-w-[800px] items-stretch" style={{width:Math.max(800,total*8)}}>{segmentos.map((s,i)=><div key={`${s.inicio}-${i}`} style={{width:`${100*s.dias/Math.max(1,total)}%`,flexShrink:0}} className="min-w-[160px] border-l border-control bg-hoja-2"><p className="break-words text-meta font-semibold">{s.fase}</p><p className="text-meta">{duracionCalendario(s.inicio,s.fin)}</p><SemaforoPlazo tono={tonoFecha(vencimientoFase(actuaciones,s.inicio,segmentos[i+1]?.inicio),hoy)} compacto /><a className="inline-flex min-h-fila items-center break-all text-meta" href={s.actuacion?`#${s.actuacion}`:undefined}>{fechaVisible(s.inicio)}</a>{i===segmentos.length-1?<p className="text-meta">Hoy: {fechaVisible(hoy)}</p>:null}</div>)}</div>
    </div>
    <p className="mt-4 text-ui font-semibold">Faltan {faltan.length} fases</p><ul>{fases.map(f => <li key={f} className="text-meta">{f}: {normaFase(tipo,f)?.norma ?? 'Artículo no precisado'} · Por verificar con la norma</li>)}</ul>
    {suficiente?<div className="mt-3 border border-filete bg-hoja-2 p-3 text-ui">{estimaciones.reduce((s,e)=>s+(e?.mediana??0),0)} días estimados; rango observado entre {estimaciones.reduce((s,e)=>s+(e?.p25??0),0)} y {estimaciones.reduce((s,e)=>s+(e?.p75??0),0)} días.<p>Estimado con al menos {Math.min(...estimaciones.map(e=>e?.n??0))} procesos de su cartera por fase; no es un plazo legal.</p></div>:<p className="mt-3 text-ui">Sin datos suficientes para estimar la duración</p>}
    <p className="mt-2 text-meta text-texto-2">Las fases sin actuación fechada no tienen duración asignada. Artículos: por verificar.</p>
  </section>;
}
