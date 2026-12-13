import {sellarColeccion,avisoConfiguracionSellos} from '../../../lib/sellos-servidor';
import {consultarPublicaciones,validarPublicaciones} from '../../../lib/publicaciones-servidor';
import {ipCliente} from '../../../lib/seguridad-consulta';
import {reservarCupoConfigurado} from '../../../lib/consulta-configurada';
import {cuerpoConsulta,EntradaInvalida,textoEntrada} from '../../../lib/entrada-consulta';
export const maxDuration=60;
export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({mensaje:'Origen no permitido'},{status:403});
  try {
    const d=await cuerpoConsulta(request);
    const despacho=textoEntrada(d.despacho),fecha=textoEntrada(d.fecha),radicado=textoEntrada(d.radicado);
    validarPublicaciones(despacho,fecha,radicado);
    if(!await reservarCupoConfigurado(ipCliente(request.headers),1))return Response.json({mensaje:'Se alcanzó el cupo de consultas'},{status:429});
    const resultado=await consultarPublicaciones(despacho,fecha,radicado);
    const contexto=(d:{url:string})=>({proceso:radicado,fuente:'Publicaciones Procesales',url:d.url});
    const estados=resultado.estados.map(e=>{
      const documentos=sellarColeccion(e.documentos,contexto);
      const coincidencias=e.coincidencias.map(c=>({...c,...documentos.find(d=>d.url===c.url)}));
      return {...e,documentos,coincidencias};
    });
    return Response.json({...resultado,avisoSello:avisoConfiguracionSellos(),estados:sellarColeccion(estados,contexto)},{headers:{'Cache-Control':'no-store'}});
  } catch(e) {return Response.json({mensaje:e instanceof EntradaInvalida?e.message:'No se pudo leer; abrir en fuente oficial'},{status:e instanceof EntradaInvalida?422:502});}
}
