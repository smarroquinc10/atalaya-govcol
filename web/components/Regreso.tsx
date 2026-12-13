"use client";

import {usePathname, useRouter, useSearchParams} from 'next/navigation';
import {useCuenta} from './SesionCuenta';
import {rutaInicial} from '@/lib/acceso';
import {useEffect, useLayoutEffect, useRef, useSyncExternalStore} from 'react';
import Link from 'next/link';

const escucharMontaje=()=>()=>{};

export function Regreso() {
  const listo=useSyncExternalStore(escucharMontaje,()=>true,()=>false);
  const ruta=usePathname();const parametros=useSearchParams();const destino=`${ruta}?${parametros.toString()}`;const router=useRouter();const cuenta=useCuenta();
  const anterior=useRef<string|null>(null);const retroceso=useRef(false);
  useEffect(()=>{const escuchar=()=>{retroceso.current=true;};window.addEventListener('popstate',escuchar);return()=>window.removeEventListener('popstate',escuchar);},[]);
  useLayoutEffect(()=>{
    if(anterior.current!==null && anterior.current!==destino && !retroceso.current)window.history.replaceState({...window.history.state,atalayaAnterior:true},'');
    anterior.current=destino;retroceso.current=false;
  },[destino]);
  if(ruta==='/')return null;
  const principal=cuenta?rutaInicial(cuenta.rol):'/consulta';
  function volver(){
    if(window.history.length>1 && window.history.state?.atalayaAnterior)router.back();
    else router.push(principal);
  }
  return <nav aria-label="Regreso" className="mx-auto flex max-w-pagina flex-wrap gap-3 px-4 py-2">
    <button type="button" disabled={!listo} className="enlace-tactil min-h-11" onClick={volver}>Volver</button>
    <Link className="enlace-tactil min-h-11" href={principal}>Ir al inicio del perfil</Link>
    {/\/(?:proceso|despacho)\/.+/.test(ruta)&&<a className="enlace-tactil min-h-11" href="/consulta?buscar=otro">Buscar otro proceso</a>}
  </nav>;
}
