import { verificarProfesional, validarSolicitudVerificacion } from '@/lib/verificacion-profesional';

export async function POST(request:Request) {
  if(request.headers.get('origin')!==new URL(request.url).origin) return Response.json({detalle:'Origen no permitido.'},{status:403});
  try {
    const texto=await request.text();
    if(texto.length>2048) return Response.json({detalle:'Solicitud demasiado extensa.'},{status:413});
    const d=validarSolicitudVerificacion(JSON.parse(texto));
    const ficticio=d.correo.toLowerCase().endsWith('@example.com');
    // Los ejemplos nunca salen a Croma; la clave permanece en el servidor.
    const resultado=await verificarProfesional(d,{clave:ficticio?undefined:process.env.CROMA_API_KEY});
    return Response.json(resultado,{headers:{'Cache-Control':'no-store'}});
  } catch(e) {return Response.json({detalle:e instanceof Error?e.message:'No se pudo interpretar la solicitud.'},{status:400});}
}
