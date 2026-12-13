"use client";
import {Fragment,useMemo,useSyncExternalStore,type ReactNode} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {CLAVE_CUENTA,parsearCuenta} from '@/lib/cuentas';
import {esRutaInterna,nombreRol,puedeRuta} from '@/lib/acceso';
function escuchar(fn:()=>void){window.addEventListener('storage',fn);window.addEventListener('atalaya-cuentas',fn);return()=>{window.removeEventListener('storage',fn);window.removeEventListener('atalaya-cuentas',fn);};}
function snapshot(){try{return localStorage.getItem(CLAVE_CUENTA)??'null';}catch{return 'null';}}
export function useCuenta(){const texto=useSyncExternalStore(escuchar,snapshot,()=> 'null');return useMemo(()=>parsearCuenta(texto),[texto]);}
export function SesionCuenta({children}:{children:ReactNode}){
 const ruta=usePathname();const parametros=useSearchParams();const cuenta=useCuenta();
 const contenido=esRutaInterna(ruta)&&!puedeRuta(cuenta?.rol??null,ruta)?<section className="acceso-profesional mx-auto max-w-pagina p-6"><h1 className="titular text-titulo-1">Inicie sesión para continuar</h1><p>Esta vista requiere un perfil profesional habilitado. Ciudadano puede consultar sin cuenta; para registrar una cartera en la demostración, seleccione Abogado, Entidad o Juzgado en la barra superior.</p><Link className="boton-primario" href="/ingresar">Iniciar sesión</Link><p className="mt-4"><Link href="/consulta">Consultar sin cuenta</Link></p></section>:children;
 return <Fragment key={`${ruta}?${parametros.toString()}`}>{cuenta&&<div className="border-b border-filete bg-hoja-2 px-4 py-2 text-meta"><div className="mx-auto max-w-pagina">Está viendo como {nombreRol(cuenta.rol)} · <Link href="/seleccionar-perfil">Cambiar de perfil</Link> · <Link href="/mi-cuenta">Mi cuenta</Link></div></div>}<Fragment key={`${cuenta?.ficticio?'recorrido':'cuenta'}:${cuenta?.id}:${cuenta?.rol}`}>{contenido}</Fragment></Fragment>;
}
