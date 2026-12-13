'use client';
import {useState} from 'react';
import {AvisoVideo} from './BaseVideo';
import {LineaGuion} from './LineaGuion';
import {SemaforoPlazo} from '../SemaforoPlazo';
import type {EstadoTermino} from '@/lib/terminos';

const TIPOS = ['civil','contencioso','civil','familia'];
const CODIGOS = ['31 03','33 03','31 03','31 10'];
const MONTAJES: Record<1|2,{novedades:number[];tonos:EstadoTermino[];plazos:string[]}> = {
  1:{novedades:[8,6,8,6],tonos:['rojo','verde','vencido','rojo'],plazos:['vence 2026-12-14','vence 2027-01-20','venció 2026-12-11','vence 2026-12-15']},
  2:{novedades:[8,6,6,8],tonos:['rojo','rojo','rojo','rojo'],plazos:Array(4).fill('vence 2026-12-14')},
};
function datosMontaje(version:1|2,i:number,hoy:boolean) {
  const montaje=MONTAJES[version];
  return {novedades:montaje.novedades[i],numero:hoy && version===1 ? 90001 : [90005,90006,90008,90009][i],
    contencioso:version===1 && i===1,tono:montaje.tonos[i],detalle:`${montaje.plazos[i]} según la fuente ficticia`};
}

/** Los montajes son fotografías de estados distintos, no el resultado de una consulta. */
export function MontajesVideo() {
  const [hoy,setHoy] = useState(false);
  return <section className="v-montajes"><h2>Los filtros en los dos videos</h2>
    <div className="v-filtros"><button aria-pressed={hoy} onClick={()=>setHoy(true)}>Hoy</button><button aria-pressed={!hoy} onClick={()=>setHoy(false)}>No revisados</button><span>Fuente · Todas</span></div>
    <AvisoVideo>Montajes del guion. Sus cifras, etapas y colores cambian entre videos; no representan consultas ni modifican la cartera.</AvisoVideo>
    {([1,2] as const).map(version=><section key={version} data-montaje={`video${version}`}><h3>Video {version}</h3><div className="v-tarjetas">
      {[0,1,2,3].slice(0,hoy && version===1 ? 1 : 4).map(i=><TarjetaMontaje key={i} version={version} indice={i} hoy={hoy}/>)}
    </div></section>)}
    <section className="v-panel"><h3>Variantes de la bandeja del primer video</h3>
      <p>Inicio: 2025-05-13 · Duración: 5 meses y 28 días · Fin estimado de demostración: 2026-06-10</p>
      <p>Inicio: 2025-07-16 · Duración: 10 meses y 25 días · Fin estimado de demostración: 2026-07-11</p>
      <p>Huella transcrita en el primer video: <code className="v-huella">76fa1be1491ac2c247b64161820a8cb5ff0d3863576e7ba1deb4f7b65b427926</code></p>
      <AvisoVideo>Valores literales de la primera especificación. La huella transcrita no tiene 64 caracteres y no se presenta como una huella válida calculada.</AvisoVideo>
    </section>
  </section>;
}

function TarjetaMontaje({version,indice:i,hoy}:{version:1|2;indice:number;hoy:boolean}) {
  const {novedades,numero,contencioso,tono,detalle}=datosMontaje(version,i,hoy);
  return <article className="v-tarjeta"><span className={hoy?'v-badge':'v-sin-revisar'}>{hoy?'Hoy':`${novedades} sin revisar`}</span>
    <h3>Ejemplo · {TIPOS[i]}</h3><p className="v-radicado">00000 {CODIGOS[i]} 000 2025 {numero} 00</p>
    <p>Despacho Ficticio de Ejemplo {numero-90000}</p><LineaGuion contencioso={contencioso} compacto fase={contencioso?6:8}/>
    <strong>{contencioso?'Fase 6 de 9: Audiencia de pruebas':'Fase 8 de 8: Recursos (reposición y apelación)'}</strong>
    {contencioso && <><p>Sigue: Alegatos de conclusión</p><p>Inicio: 2025-09-12</p><p>arts. 181, Ley 1437 de 2011 · Por verificar con la norma</p></>}
    <SemaforoPlazo tono={tono} detalle={detalle}/>
    <p>{novedades} novedades sin revisar</p><AvisoVideo>Estado ficticio reproducido del montaje; no es un plazo legal.</AvisoVideo>
  </article>;
}
