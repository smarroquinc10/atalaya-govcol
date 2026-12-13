"use client";
import { useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { CLAVE_CUENTA, cerrarSesion, parsearCuenta, type Cuenta } from '@/lib/cuentas';
import { esRutaInterna, nombreRol, puedeRuta } from '@/lib/acceso';
import { ProcesosBasicos } from './ProcesosBasicos';
import { CarteraLocal } from './CarteraLocal';
import { AgendaLectura } from './AgendaLectura';
function escuchar(fn:()=>void) {
  window.addEventListener('storage',fn);window.addEventListener('atalaya-cuentas',fn);
  return ()=>{window.removeEventListener('storage',fn);window.removeEventListener('atalaya-cuentas',fn);};
}
function snapshot() {try{return localStorage.getItem(CLAVE_CUENTA)??'null';}catch{return 'null';}}
export function useCuenta() {const texto=useSyncExternalStore(escuchar,snapshot,()=> 'null');return useMemo(()=>parsearCuenta(texto),[texto]);}
function AccesoDenegado({cuenta}:{cuenta:Cuenta|null}) {
  return <section className="mx-auto max-w-lectura px-4 py-10"><h1 className="titular text-titulo-1">{cuenta?'Esta página no está disponible para su perfil':'Ingrese para continuar'}</h1><p className="my-4 text-ui">{cuenta?'Consulte las opciones de su cuenta o cambie a otro ejemplo.':'Use el correo de una cuenta guardada o de ejemplo.'}</p><Link className="enlace-tactil" href="/ingresar">Ingresar</Link> · <Link href="/mi-cuenta">Mi cuenta</Link></section>;
}
function vistaCuenta(rol:string,ruta:string) {
  const ficha=ruta.startsWith('/proceso/');
  if(rol==='ciudadano' && (ruta==='/cartera'||ficha)) return 'basica';
  if(rol!=='auditor') return 'normal';
  if(ruta==='/agenda') return 'agenda';
  return ruta==='/bandeja'||ficha?'auditoria':'normal';
}
function BannerCuenta({cuenta}:{cuenta:Cuenta}) {
  return <div className="border-b border-filete bg-hoja-2 px-4 py-2 text-meta"><div className="mx-auto max-w-pagina">Está viendo como: {nombreRol(cuenta.rol)} · {cuenta.organizacion||'Cuenta personal'} · <Link href="/mi-cuenta#ejemplos">Cambiar</Link> · <button type="button" className="underline" onClick={()=>{cerrarSesion();window.location.assign('/');}}>Cerrar sesión</button></div></div>;
}
export function SesionCuenta({children}:{children:ReactNode}) {
  const ruta=usePathname();const cuenta=useCuenta();
  if(!esRutaInterna(ruta)) return children;
  if(!cuenta || !puedeRuta(cuenta.rol,ruta)) return <>{cuenta?<BannerCuenta cuenta={cuenta}/>:null}<AccesoDenegado cuenta={cuenta}/></>;
  const vistas:Record<string,ReactNode>={
    basica:<div className="mx-auto max-w-lectura px-4 py-8"><h1 className="titular text-titulo-1">Mis procesos</h1><ProcesosBasicos/></div>,
    auditoria:<div className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Consulta de auditoría</h1><p>Solo lectura. No puede modificar procesos ni revisiones.</p><CarteraLocal bandeja/></div>,
    agenda:<AgendaLectura/>,normal:children,
  };
  return <><BannerCuenta cuenta={cuenta}/>{vistas[vistaCuenta(cuenta.rol,ruta)]}</>;
}
