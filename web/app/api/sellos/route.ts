import {registroConfigurado} from '../../../lib/sellos-servidor';
export async function GET(request:Request) {
  const huella=new URL(request.url).searchParams.get('huella')??'';
  if(!/^[a-f0-9]{64}$/.test(huella))return Response.json({mensaje:'La huella debe tener 64 caracteres hexadecimales'},{status:422});
  try {const r=registroConfigurado();try{const sello=r.buscar(huella);return Response.json(sello??{mensaje:'Huella no encontrada en este registro'},{status:sello?200:404,headers:{'Cache-Control':'no-store'}});}finally{r.cerrar();}}catch{return Response.json({mensaje:'Registro de sellos no disponible'},{status:503});}
}
