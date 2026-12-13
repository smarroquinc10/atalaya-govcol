import type {AudienciaPublica} from './audiencias-servidor';
import type {ProcesoLocal,ActuacionConsulta} from './cartera';
import {novedadesResultado} from './cartera';
import {inicioBogota} from './audiencias';
export function integrarAudiencias(procesos:ProcesoLocal[],audiencias:AudienciaPublica[],consultado:string):ProcesoLocal[]{
 return procesos.map(p=>{
  const propias=audiencias.filter(a=>a.numeroDeProceso===p.radicado&&Number.isFinite(Date.parse(inicioBogota(a.fechaRealizacion))));
  if(!propias.length)return p;
  const nuevas:ActuacionConsulta[]=propias.map(a=>({idExterno:'audiencia-'+a.agendamientoID,orden:null,fecha:a.fechaRealizacion.slice(0,10),tipo:a.tipoAudiencia??'Audiencia',tipoEvento:'Audiencia',fechaEvento:inicioBogota(a.fechaRealizacion),fuente:'Sistema de Audiencias',consultado,enlace:a.enlaceAudiencia??'https://audiencias.ramajudicial.gov.co/',conDocumentos:false}));
  const ids=new Set(nuevas.map(a=>a.idExterno));
  const actuaciones=[...(p.resultado?.actuaciones??[]).filter(a=>!ids.has(a.idExterno)),...nuevas];
  const resultado={...p.resultado,ok:p.resultado?.ok??false,actuaciones};
  return {...p,resultado,novedades:novedadesResultado(resultado)};
 });
}
