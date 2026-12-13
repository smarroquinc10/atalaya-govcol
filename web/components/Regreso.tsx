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
  const anterior=useRef<string|null>(null);const retroceso=useRef(false);const marca=useRef(false);
  useEffect(()=>{const escuchar=()=>{retroceso.current=true;};window.addEventListener('popstate',escuchar);return()=>window.removeEventListener('popstate',escuchar);},[]);
  useLayoutEffect(()=>{
    if(retroceso.current || anterior.current===null)marca.current=!!window.history.state?.atalayaAnterior;
    else if(anterior.current!==ruta)marca.current=true;
    window.history.replaceState({...window.history.state,atalayaAnterior:marca.current},'');
    anterior.current=ruta;retroceso.current=false;
  },[destino,ruta]);
  if(ruta==='/')return null;
  const principal=cuenta?rutaInicial(cuenta.rol):'/consulta';
  function volver(){
    if(window.history.length>1 && window.history.state?.atalayaAnterior)router.back();
    else router.push(ruta===principal?'/':principal);
  }
  return <nav aria-label="Regreso" className="mx-auto flex max-w-pagina flex-wrap gap-3 px-4 py-2">
    <button type="button" disabled={!listo} className="enlace-tactil min-h-11" onClick={volver}>Volver</button>
    {ruta!==principal && <Link className="enlace-tactil min-h-11" href={principal}>Ir al inicio del perfil</Link>}
    {/^\/(?:proceso|despacho)\/.+/.test(ruta)&&<Link className="enlace-tactil min-h-11" href="/consulta?buscar=otro">Buscar otro proceso</Link>}
  </nav>;
}
