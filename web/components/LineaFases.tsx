'use client';
import {useId, useState} from 'react';
import {AVISO_FASE, NORMATIVA, estimarFase, tipoDeProceso, faseActo, reconocer, type ActoFase} from '../lib/fases';
import {fechaLarga} from '../lib/formato';
import type {EstadoTermino} from '../lib/terminos';
import {SemaforoPlazo} from './SemaforoPlazo';

export interface PropsLineaFases {
  tipo: string; despacho?: string | null; clase?: string | null; actuaciones: ActoFase[];
  etapa?: string | null; hoy: string; compacto?: boolean; tono?: EstadoTermino;
}
const COLORES = {pasada:'#1f3a5f', actual:'#2f5fc4', futura:'#e3e7ee'};
function posicion(indice:number,total:number) {
  if (indice < total / 3) return 'Vas al inicio';
  return indice < total * 2 / 3 ? 'Vas en la mitad' : 'Vas cerca del final';
}
export function LineaFases({tipo,clase,despacho,actuaciones,etapa,hoy,compacto=false,tono}:PropsLineaFases) {
  const id=useId(); const [seleccion,setSeleccion]=useState<string|null>(null);
  const origen=tipoDeProceso(clase,tipo,despacho,actuaciones);
  const inferido=origen.tipo;
  const fases=NORMATIVA[inferido] ?? [];
  const actual=estimarFase(inferido,actuaciones,etapa,hoy);
  const indice=fases.findIndex(f=>f.fase===actual);
  const elegida=fases.find(f=>f.fase===(seleccion??actual));
  const soporte=actuaciones.filter(a=>faseActo(inferido,a)===elegida?.fase);
  return <section className={`linea-fases${compacto?' linea-fases-compacta':''}`} data-linea-fases data-fase-confirmable={indice>=0} aria-label="Línea de tiempo de fases">
    {!compacto && <h2 className="titular text-titulo-2">Fases del proceso</h2>}
    <div className="linea-fases-desplazamiento"><ol style={{gridTemplateColumns:`repeat(${Math.max(fases.length,1)},minmax(0,1fr))`}}>
      {fases.map((f,i)=>{const estado=indice<0?'futura':i<indice?'pasada':i===indice?'actual':'futura';
        return <li key={f.id} data-nodo-fase={f.fase} data-estado={estado} aria-current={estado==='actual'?'step':undefined}>
          {!compacto && estado==='actual' && <span className="linea-fases-insignia">{posicion(i,fases.length)}</span>}
          <>{compacto ? <span className="linea-fases-bloque" style={{backgroundColor:COLORES[estado]}} title={f.nombre} /> : <button type="button" aria-label={`${f.nombre}: ${estado}. Ver actuaciones`} aria-controls={`${id}-soporte`} aria-expanded={seleccion===f.fase} onClick={()=>setSeleccion(f.fase)}>
            <span className="linea-fases-bloque" style={{backgroundColor:COLORES[estado]}} />
            {!compacto && <span className="linea-fases-nombre">{f.nombre}</span>}
          </button>}</>
        </li>;
      })}
    </ol></div>
    {compacto && actual && <button className="enlace-tactil" type="button" aria-controls={`${id}-soporte`} aria-expanded={seleccion!==null} onClick={()=>setSeleccion(seleccion?null:actual)}>Ver actuaciones de la fase</button>}
    <ResumenFases fases={fases} indice={indice} tono={tono} />
    <p className="text-meta">{etapa && reconocer(inferido,etapa) ? 'Etapa informada por la fuente' : AVISO_FASE}{origen.delDespacho && ' · Tipo inferido del nombre del despacho'}</p>
    <div id={`${id}-soporte`} className="linea-fases-soporte" aria-live="polite"><SoporteFase fase={elegida} actuaciones={soporte} abierto={!compacto || seleccion!==null}/></div>
  </section>;
}


type Fase = (typeof NORMATIVA)[string][number];
function ResumenFases({fases,indice,tono}:{fases:Fase[];indice:number;tono?:EstadoTermino}) {
  if(indice<0) return <div data-fase-por-confirmar><strong>Fase por confirmar</strong><p>{fases.length?'Las actuaciones disponibles no contienen señales suficientes para ubicar la fase actual.':'La fuente no permite identificar el tipo de proceso.'} Confirme en el expediente.</p></div>;
  return <><p><strong>Fase {indice+1} de {fases.length}: {fases[indice].nombre}</strong></p><p>Sigue: {fases[indice+1]?.nombre??'No hay otra fase en esta secuencia'} · faltan {fases.length-indice-1} etapas</p>{tono && <div data-plazo-fase-actual><SemaforoPlazo tono={tono} compacto /></div>}</>;
}
function SoporteFase({fase,actuaciones,abierto}:{fase:Fase|undefined;actuaciones:ActoFase[];abierto:boolean}) {
  if(!fase) return null;
  return <details open={abierto}><summary>Actuaciones que sustentan: {fase.nombre}</summary>
    {actuaciones.length ? <ul>{actuaciones.map((a,i)=><li key={`${a.id??i}-${a.fecha}`}><p>{fechaLarga(a.fecha)}</p><blockquote className="whitespace-pre-wrap">{a.tipo}{a.anotacion && <p>{a.anotacion}</p>}</blockquote></li>)}</ul> : <p>No hay actuaciones disponibles que sustenten esta fase. Su posición en la secuencia no acredita que haya ocurrido.</p>}
    <p>{fase.norma??'Fuente normativa no identificada'} · {fase.aviso}</p>
  </details>;
}
