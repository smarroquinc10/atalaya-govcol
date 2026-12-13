import {sumarDias} from './festivos';
import type {AudienciaPublica} from './audiencias-servidor';
export function versionAudiencia(a:AudienciaPublica,anterior?:AudienciaPublica&{secuencia:number}) {
  const reprogramada=!!anterior&&anterior.fechaRealizacion!==a.fechaRealizacion;
  const cambioEstado=!!anterior&&anterior.estado!==a.estado;
  return {...a,reprogramada,secuencia:(anterior?.secuencia??0)+(reprogramada||cambioEstado?1:0)};
}
export function inicioBogota(fecha:string) {
  return /(?:Z|[+-]\d{2}:\d{2})$/.test(fecha)?fecha:`${fecha}-05:00`;
}

export function rangoAudiencias(hoy:string,dias:number){
 if(dias!==7)return {inicio:hoy,fin:sumarDias(hoy,Math.max(0,dias-1)),cantidad:Math.max(1,dias)};
 const dia=new Date(`${hoy}T12:00:00Z`).getUTCDay();
 const inicio=sumarDias(hoy,-((dia+6)%7));
 return {inicio,fin:sumarDias(inicio,6),cantidad:7};
}
export function diaAudiencia(valor:string){
 if(/^\d{4}-\d{2}-\d{2}$/.test(valor))return valor;
 const fecha=new Date(inicioBogota(valor));
 if(!Number.isFinite(fecha.getTime()))return '';
 return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).format(fecha);
}
