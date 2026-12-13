import {sellarColeccion} from '../../../lib/sellos-servidor';
import {confirmarRadicadoSamai,documentosSamai,urlDocumentosSamai} from '../../../lib/samai-documentos';
import {leerCuerpoLimitado,ipCliente} from '../../../lib/seguridad-consulta';
import {reservarCupoConfigurado} from '../../../lib/consulta-configurada';
export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({mensaje:'Origen no permitido'},{status:403});
  try {
    const {url,radicado}=JSON.parse(await leerCuerpoLimitado(request));
    if(typeof radicado!=="string"||!/^\d{23}$/.test(radicado))throw Error("Radicado inválido");
    const pagina=urlDocumentosSamai(url);
    if(!await reservarCupoConfigurado(ipCliente(request.headers),1))return Response.json({mensaje:'Se alcanzó el cupo de consultas'},{status:429});
    const r=await fetch(pagina,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!r.ok||Number(r.headers.get('content-length'))>4*1024*1024)throw Error('Fuente no disponible');
    const html=await leerCuerpoLimitado(new Request(pagina,{method:'POST',body:r.body,duplex:'half'} as RequestInit),4*1024*1024);
    confirmarRadicadoSamai(html,radicado);
    return Response.json({documentos:sellarColeccion(documentosSamai(html,pagina),()=>({proceso:radicado,fuente:"SAMAI",url:pagina})),consultado:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
  } catch {return Response.json({mensaje:'No se pudo leer; abrir en fuente oficial'},{status:502});}
}
