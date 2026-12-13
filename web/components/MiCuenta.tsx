"use client";
import { useCuenta } from './SesionCuenta';
import { capacidades, nombreRol } from '@/lib/acceso';
import { cerrarSesion } from '@/lib/cuentas';
import { EntrarDemo } from './EntrarDemo';
import { useRouter } from 'next/navigation';
const ESTADOS={sirna:'Verificado por SIRNA',pendiente:'Pendiente',correo_oficial:'Correo oficial confirmado',no_coincide:'Pendiente: no se encontró coincidencia'};
export function MiCuenta() {
  const router=useRouter();const cuenta=useCuenta();if(!cuenta) return null;
  return <div className="mx-auto max-w-lectura px-4 py-8"><h1 className="titular text-titulo-1">Mi cuenta</h1><section className="my-6 border border-filete bg-hoja p-5"><h2 className="titular text-titulo-2">{cuenta.nombre}</h2><p className="break-all">{cuenta.correo}</p><dl className="mt-4 grid gap-3"><div><dt className="font-semibold">Perfil y rol</dt><dd>{nombreRol(cuenta.rol)}</dd></div><div><dt className="font-semibold">Organización</dt><dd>{cuenta.organizacion||'Cuenta personal'}</dd></div><div><dt className="font-semibold">Verificación</dt><dd>{ESTADOS[cuenta.verificacion??'pendiente']}{cuenta.ficticio?' · Cuenta ficticia':''}</dd></div></dl></section><h2 className="titular text-titulo-2">Qué puede hacer</h2><ul className="my-4 list-disc space-y-2 pl-5">{capacidades(cuenta.rol).map(c=><li key={c}>{c}</li>)}</ul><button className="min-h-fila border border-control px-4" onClick={()=>{cerrarSesion();router.push('/ingresar');}}>Cerrar sesión</button><p className="my-4"><a className="enlace-tactil" href="/solicitar-acceso">Preparar solicitud de acceso a un expediente</a></p><div id="ejemplos"><EntrarDemo/></div></div>;
}
