import type {AudienciaPublica} from './audiencias-servidor';
export function versionAudiencia(a:AudienciaPublica,anterior?:AudienciaPublica&{secuencia:number}) {
  const reprogramada=!!anterior&&anterior.fechaRealizacion!==a.fechaRealizacion;
  const cambioEstado=!!anterior&&anterior.estado!==a.estado;
  return {...a,reprogramada,secuencia:(anterior?.secuencia??0)+(reprogramada||cambioEstado?1:0)};
}
export function inicioBogota(fecha:string) {
  return /(?:Z|[+-]\d{2}:\d{2})$/.test(fecha)?fecha:`${fecha}-05:00`;
}
