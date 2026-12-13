import {sellarColeccion,avisoConfiguracionSellos} from '../../../lib/sellos-servidor';
import {consultarAudiencias,validarBusqueda} from '../../../lib/audiencias-servidor';
import {ipCliente} from '../../../lib/seguridad-consulta';
import {reservarCupoConfigurado} from '../../../lib/consulta-configurada';
import {cuerpoConsulta,EntradaInvalida,textoEntrada} from '../../../lib/entrada-consulta';
export const maxDuration=60;
export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({mensaje:'Origen no permitido'},{status:403});
  try {
    const d=await cuerpoConsulta(request);
    const tipo=textoEntrada(d.tipo),valor=textoEntrada(d.valor),inicio=textoEntrada(d.inicio),fin=textoEntrada(d.fin);
    validarBusqueda(tipo,valor,inicio,fin);
    if(!await reservarCupoConfigurado(ipCliente(request.headers),1))return Response.json({mensaje:'Se alcanzó el cupo de consultas'},{status:429});
    const resultado=await consultarAudiencias(tipo,valor,inicio,fin);
    return Response.json({...resultado,avisoSello:avisoConfiguracionSellos(),agendamientos:sellarColeccion(resultado.agendamientos,a=>({proceso:a.numeroDeProceso??`${tipo}:${valor}`,fuente:resultado.fuente,url:resultado.url}))},{headers:{'Cache-Control':'no-store'}});
  }catch(e){return Response.json({mensaje:e instanceof EntradaInvalida?e.message:'No se pudo completar la consulta del Sistema de Audiencias'},{status:e instanceof EntradaInvalida?422:502});}
}
