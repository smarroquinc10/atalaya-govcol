import {fechaCivil} from './festivos';
export interface AudienciaPublica {sello?:import("./cartera").ActuacionConsulta["sello"];agendamientoID:string|number;numeroDeProceso?:string;tipoAudiencia?:string;fechaRealizacion:string;despachoSolicitante?:string;horaInicio?:string;estado?:string;urlSala?:string;enlaceAudiencia?:string}
function validarBusqueda(tipo:string,valor:string,inicio:string,fin:string) {
  const dias=(fechaCivil(fin).getTime()-fechaCivil(inicio).getTime())/86400000;
  if(!['proceso','despacho'].includes(tipo)||!new RegExp(`^\\d{${tipo==='proceso'?23:12}}$`).test(valor)||dias<0||dias>30)throw Error('Use un identificador válido y un intervalo de hasta 30 días');
}
function interpretable(d:{operationSuccess?:boolean;objectResponse?:{schedules?:unknown}}) {
  return d.operationSuccess===true&&Array.isArray(d.objectResponse?.schedules);
}
export async function consultarAudiencias(tipo:string,valor:string,inicio:string,fin:string,pedir=fetch) {
  validarBusqueda(tipo,valor,inicio,fin);
  const url='https://apiagendamiento.ramajudicial.gov.co/api/Agendamientos/GetPublicPageAgendamientos';
  const filas:AudienciaPublica[]=[];
  for(let pageIndex=1;pageIndex<=100;pageIndex++) {
    const filtro=tipo==='proceso'?{processNumber:valor}:{courtId:valor,startDate:`${inicio}T00:00:00`,endDate:`${fin}T23:59:00`};
    const r=await pedir(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageIndex,pageRecords:10,...filtro}),cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error('Fuente no disponible');const d=await r.json();
    if(!interpretable(d))throw Error('Respuesta no interpretable');
    filas.push(...d.objectResponse.schedules);
    if(pageIndex>=d.objectResponse.totalPageOut) {
      const agendamientos=filas.filter(a=>a.fechaRealizacion?.slice(0,10)>=inicio&&a.fechaRealizacion.slice(0,10)<=fin);
      return {agendamientos,consultado:new Date().toISOString(),fuente:'Sistema de Audiencias',url,mensaje:agendamientos.length?'Audiencias publicadas para esta búsqueda':'Sin audiencias agendadas en el Sistema de Audiencias para esta búsqueda'};
    }
  }
  throw Error('Consulta parcial: quedan páginas por consultar');
}
