import {sellarColeccion} from '../../../lib/sellos-servidor';
import {consultarAudiencias} from '../../../lib/audiencias-servidor';
import {leerCuerpoLimitado} from '../../../lib/seguridad-consulta';
export const maxDuration=60;
export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({mensaje:'Origen no permitido'},{status:403});
  try {const {tipo,valor,inicio,fin}=JSON.parse(await leerCuerpoLimitado(request));const resultado=await consultarAudiencias(tipo,valor,inicio,fin);return Response.json({...resultado,agendamientos:sellarColeccion(resultado.agendamientos,a=>({proceso:a.numeroDeProceso??`${tipo}:${valor}`,fuente:resultado.fuente,url:resultado.url}))},{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({mensaje:'No se pudo completar la consulta del Sistema de Audiencias'},{status:502});}
}
