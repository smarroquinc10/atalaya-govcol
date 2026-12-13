import {fechaCivil} from './festivos';
import {fechaValida} from './fechas';
import {EntradaInvalida} from './entrada-consulta';
export interface AudienciaPublica {avisoSello?:string;sello?:import("./cartera").ActuacionConsulta["sello"];agendamientoID:string|number;numeroDeProceso?:string;tipoAudiencia?:string;fechaRealizacion:string;despachoSolicitante?:string;horaInicio?:string;estado?:string;urlSala?:string;enlaceAudiencia?:string}
export function validarBusqueda(tipo:string,valor:string,inicio:string,fin:string) {
  if(!fechaValida(inicio)||!fechaValida(fin))throw new EntradaInvalida('Escriba una fecha válida.');
  const dias=(fechaCivil(fin).getTime()-fechaCivil(inicio).getTime())/86400000;
  if(!['proceso','despacho'].includes(tipo)||!new RegExp(`^\\d{${tipo==='proceso'?23:12}}$`).test(valor)||dias<0||dias>30)throw new EntradaInvalida('Use un identificador válido y un intervalo de hasta 30 días');
}
function interpretable(d:{operationSuccess?:boolean;objectResponse?:{schedules?:unknown}}) {
  return d.operationSuccess===true&&Array.isArray(d.objectResponse?.schedules);
}
export async function consultarAudiencias(tipo:string,valor:string,inicio:string,fin:string,pedir=fetch) {
  validarBusqueda(tipo,valor,inicio,fin);
  const url='https://apiagendamiento.ramajudicial.gov.co/api/Agendamientos/GetPublicPageAgendamientos';
  const filas:AudienciaPublica[]=[];
  let parcial=true;
  for(let pageIndex=1;pageIndex<=10;pageIndex++) {
    const filtro=tipo==='proceso'?{processNumber:valor}:{courtId:valor,startDate:`${inicio}T00:00:00`,endDate:`${fin}T23:59:00`};
    const r=await pedir(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pageIndex,pageRecords:10,...filtro}),cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error('Fuente no disponible');const d=await r.json();
    if(!interpretable(d))throw Error('Respuesta no interpretable');
    const {schedules,totalPageOut}=d.objectResponse;
    filas.push(...schedules.slice(0,10));
    if(schedules.length>10)break;
    if(finPaginacion(pageIndex,totalPageOut,schedules.length)){parcial=false;break;}
  }
  const agendamientos=filas.filter(a=>a.fechaRealizacion?.slice(0,10)>=inicio&&a.fechaRealizacion.slice(0,10)<=fin);
  const mensaje=mensajeAudiencias(parcial,agendamientos.length);
  return {agendamientos,consultado:new Date().toISOString(),fuente:'Sistema de Audiencias',url,parcial,mensaje};
}
function mensajeAudiencias(parcial:boolean,cantidad:number):string {
  if(parcial)return 'Resultado parcial: quedan páginas por consultar en el Sistema de Audiencias';
  return cantidad?'Audiencias publicadas para esta búsqueda':'Sin audiencias agendadas en el Sistema de Audiencias para esta búsqueda';
}
function finPaginacion(pagina:number,total:unknown,cantidad:number):boolean {
  if(typeof total==='number' && Number.isSafeInteger(total) && total>=0)return pagina>=total;
  return cantidad<10;
}
