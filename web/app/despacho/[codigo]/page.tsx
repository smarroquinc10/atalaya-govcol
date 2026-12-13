import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {AudienciasConsulta} from '@/components/AudienciasConsulta';
export default function Pagina(props:{params:Promise<{codigo:string}>}) {return <Suspense fallback={<p>Cargando despacho…</p>}><Contenido {...props}/></Suspense>;}
async function Contenido({params}:{params:Promise<{codigo:string}>}) {
 const {codigo}=await params;if(!/^\d{12}$/.test(codigo))notFound();
 return <article className="pagina-institucional mx-auto max-w-lectura px-4 py-10"><h1 className="titular text-titulo-1">Perfil de despacho</h1><p>Código institucional: {codigo}</p><AudienciasConsulta despacho={codigo}/><h2>Solicitudes de acceso verificadas</h2><p>La integración de verificación de identidad, correo y tarjeta profesional está pendiente. No se presentan solicitudes como verificadas sin comprobar esos requisitos.</p></article>;
}
