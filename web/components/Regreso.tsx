"use client";

import {usePathname, useRouter} from 'next/navigation';
import {useCuenta} from './SesionCuenta';
import {rutaInicial} from '@/lib/acceso';
import {useEffect, useRef} from 'react';

export function Regreso() {
  const ruta=usePathname();const router=useRouter();const cuenta=useCuenta();
  const anterior=useRef<string|null>(null);const retroceso=useRef(false);
  useEffect(()=>{const escuchar=()=>{retroceso.current=true;};window.addEventListener('popstate',escuchar);return()=>window.removeEventListener('popstate',escuchar);},[]);
  useEffect(()=>{
    if(anterior.current!==null && anterior.current!==ruta && !retroceso.current)window.history.replaceState({...window.history.state,atalayaAnterior:true},'');
    anterior.current=ruta;retroceso.current=false;
  },[ruta]);
  if(ruta==='/')return null;
  const principal=cuenta?rutaInicial(cuenta.rol):'/consulta';
  function volver(){
    // El referente se conserva en las navegaciones completas; en las internas,
    // Next mantiene la entrada de origen en el historial de esta pestaña.
    const origen=document.referrer;
    const interna=origen && new URL(origen).origin===window.location.origin;
    if(window.history.length>1 && (interna || window.history.state?.atalayaAnterior))router.back();
    else router.push(principal);
  }
  return <nav aria-label="Regreso" className="mx-auto flex max-w-pagina flex-wrap gap-3 px-4 py-2">
    <button type="button" className="enlace-tactil min-h-11" onClick={volver}>Volver</button>
    {/\/(?:proceso|despacho)\/.+/.test(ruta)&&<a className="enlace-tactil min-h-11" href="/consulta?buscar=otro">Buscar otro proceso</a>}
  </nav>;
}
