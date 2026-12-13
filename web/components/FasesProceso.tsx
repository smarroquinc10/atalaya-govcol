import {LineaFases, type PropsLineaFases} from './LineaFases';
import {estimarDuracion, estimarFase, tipoDeProceso, lineaTemporal, NORMATIVA, type Muestra} from '../lib/fases';

/** Entrada compatible para las fichas que aportan muestras de duración. */
export function FasesProceso(props:PropsLineaFases & {muestras?:Muestra[]}) {
  return <><LineaFases {...props} /><Duraciones {...props} /></>;
}

function Duraciones({tipo,clase,despacho,actuaciones,etapa,hoy,muestras=[]}:PropsLineaFases & {muestras?:Muestra[]}) {
  const inferido=tipoDeProceso(clase,tipo,despacho,actuaciones).tipo;
  const actual=estimarFase(inferido,actuaciones,etapa,hoy);
  const fases=NORMATIVA[inferido] ?? [];
  if(!actual) return <p>Fase por confirmar; sin estimación</p>;
  const faltan=fases.slice(fases.findIndex(f=>f.fase===actual)+1);
  const estimaciones=faltan.map(f=>estimarDuracion(muestras,inferido,f.fase));
  const total=lineaTemporal(inferido,actuaciones,hoy).reduce((s,h)=>s+h.dias,0);
  return <details className="my-3"><summary>Duración observada y estimaciones</summary><p>{total} días transcurridos desde la primera fase observada.</p><Estimaciones valores={estimaciones}/><p>Las fases sin actuación fechada no tienen duración asignada. No es un plazo legal.</p></details>;
}
function Estimaciones({valores}:{valores:ReturnType<typeof estimarDuracion>[]}) {
  if(!valores.length || valores.some(e=>!e)) return <p>Sin datos suficientes para estimar la duración</p>;
  return <p>{valores.reduce((s,e)=>s+(e?.mediana??0),0)} días estimados; rango observado entre {valores.reduce((s,e)=>s+(e?.p25??0),0)} y {valores.reduce((s,e)=>s+(e?.p75??0),0)} días. Estimado con al menos cinco procesos de su cartera por fase; no es un plazo legal.</p>;
}
