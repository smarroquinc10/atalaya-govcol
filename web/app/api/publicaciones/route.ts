import {sellarColeccion} from '../../../lib/sellos-servidor';
import { consultarPublicaciones } from '../../../lib/publicaciones-servidor';
import { leerCuerpoLimitado } from '../../../lib/seguridad-consulta';
export const maxDuration=60;
export async function POST(request: Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({mensaje:'Origen no permitido'},{status:403});
  try {
    const {despacho,fecha,radicado}=JSON.parse(await leerCuerpoLimitado(request));
    const resultado=await consultarPublicaciones(despacho,fecha,radicado);
    const contexto=(d:{url:string})=>({proceso:radicado,fuente:"Publicaciones Procesales",url:d.url});
    resultado.estados=resultado.estados.map(e=>({...e,documentos:sellarColeccion(e.documentos,contexto)}));
    return Response.json({...resultado,estados:sellarColeccion(resultado.estados,contexto)},{headers:{'Cache-Control':'no-store'}});
  } catch { return Response.json({mensaje:'No se pudo leer; abrir en fuente oficial'},{status:502}); }
}
