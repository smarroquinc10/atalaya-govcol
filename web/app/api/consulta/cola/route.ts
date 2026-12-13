import {LimiteLotesError} from '../../../../lib/cola-servidor';
import {after} from 'next/server';
import {createHash} from 'node:crypto';
import {colaConfigurada,colaDisponible,ejecutarCola} from '../../../../lib/cola-configurada';
import {ipCliente,leerCuerpoLimitado} from '../../../../lib/seguridad-consulta';
export const maxDuration=60;
function identidad(request:Request) {
  const token=request.headers.get('x-cola-token');
  if(!token||!/^[a-f0-9-]{36}$/.test(token))throw Error('Identificador inválido');
  return {token,id:createHash('sha256').update(token).digest('hex')};
}
export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({mensaje:'Origen no permitido'},{status:403});
  try {
    const {token,id}=identidad(request);const {radicados}=JSON.parse(await leerCuerpoLimitado(request));
    if(!Array.isArray(radicados)||!radicados.length||radicados.length>300)return Response.json({mensaje:'Importe hasta 300 procesos por lote'},{status:422});
    const cola=colaConfigurada();try{cola.encolar(token,radicados,20,ipCliente(request.headers));}finally{cola.cerrar();}
    after(()=>ejecutarCola(id,Date.now()+58000));
    return Response.json({ok:true,id},{headers:{'Cache-Control':'no-store'}});
  } catch (e) {if(e instanceof LimiteLotesError)return Response.json({mensaje:e.message},{status:429});if(e instanceof RangeError)return Response.json({mensaje:e.message},{status:413});return Response.json({mensaje:'No se pudo preparar la cola persistente; su cartera local se conserva'},{status:503});}
}
export async function GET(request:Request) {
  try{identidad(request);}catch{return Response.json({mensaje:'Identifique su sesión de carga.'},{status:401,headers:{'Cache-Control':'no-store'}});}
  if(new URL(request.url).searchParams.has('capacidades'))return Response.json({disponible:colaDisponible()},{headers:{'Cache-Control':'no-store'}});
  try {
    const {id}=identidad(request);const cola=colaConfigurada();let trabajos;
    try{trabajos=cola.estado(id);}finally{cola.cerrar();}
    return Response.json({trabajos},{headers:{'Cache-Control':'no-store'}});
  } catch{return Response.json({mensaje:'Cola no disponible'},{status:503});}
}
