import { verificarProfesional, validarSolicitudVerificacion } from '@/lib/verificacion-profesional';
import {ipCliente,leerCuerpoLimitado} from '@/lib/seguridad-consulta';
import {reservarCupoConfigurado} from '@/lib/consulta-configurada';

export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin) return Response.json({detalle:'Origen no permitido.'},{status:403});
  try {
    const texto=await leerCuerpoLimitado(request,2048);
    const entrada=JSON.parse(texto);
    if(entrada && Object.hasOwn(entrada,'documento'))return Response.json({detalle:'La ruta pública no acepta documento.'},{status:422});
    const d=validarSolicitudVerificacion(entrada);
    if(!await reservarCupoConfigurado(ipCliente(request.headers),1))return Response.json({detalle:'Se alcanzó el cupo de consultas.'},{status:429});
    const ficticio=d.correo.toLowerCase().endsWith('@example.com');
    // Los ejemplos nunca salen a Croma; la clave permanece en el servidor.
    const resultado=await verificarProfesional(d,{clave:ficticio?undefined:process.env.CROMA_API_KEY});
    return Response.json(resultado,{headers:{'Cache-Control':'no-store'}});
  } catch(e) {return Response.json({detalle:e instanceof Error?e.message:'No se pudo interpretar la solicitud.'},{status:400});}
}
