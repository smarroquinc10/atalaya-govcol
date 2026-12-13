"use client";

import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import Form from 'next/form';
import {usePathname} from 'next/navigation';
import {radicadoBusqueda} from '@/lib/busqueda-global';

const escucharPreparacion = () => () => {};
export function BusquedaGlobal() {
  const listo = useSyncExternalStore(escucharPreparacion, () => true, () => false);
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const contenedor = useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!abierto)return;
    const cerrarFuera=(e:PointerEvent)=>{if(!contenedor.current?.contains(e.target as Node))setAbierto(false);};
    document.addEventListener('pointerdown',cerrarFuera);
    return()=>document.removeEventListener('pointerdown',cerrarFuera);
  },[abierto]);
  if (["/", "/consulta", "/registrar"].includes(ruta)) return null;
  return <section ref={contenedor} className="busqueda-global text-texto" aria-label="Búsqueda de procesos">
    <button ref={boton} type="button" disabled={!listo} className="busqueda-desplegar min-h-11 items-center gap-2 rounded-sello border border-control bg-hoja px-2 text-ui" aria-expanded={abierto} aria-controls="buscar-proceso-form" onClick={()=>{setAbierto(!abierto);if(!abierto)requestAnimationFrame(()=>campo.current?.focus());}}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>Buscar proceso
    </button>
    <Form id="buscar-proceso-form" action="/consulta" prefetch={false} role="search" aria-label="Buscar proceso" data-abierto={abierto} className="busqueda-form items-center rounded-sello border border-control bg-hoja" onKeyDown={e=>{if(e.key==='Escape'){setAbierto(false);boton.current?.focus();}}} onSubmit={e=>{
      const radicado=radicadoBusqueda(campo.current?.value??'');
      if(!radicado){e.preventDefault();setError('Escriba un radicado de 23 dígitos. Puede pegarlo con espacios o guiones.');campo.current?.focus();return;}
      if(campo.current)campo.current.value=radicado;
      setError('');setAbierto(false);
    }}>
      <label htmlFor="buscar-proceso" className="sr-only">Buscar proceso</label>
      <input ref={campo} id="buscar-proceso" name="radicado" type="text" inputMode="numeric" required aria-describedby={error?'buscar-proceso-ayuda buscar-proceso-error':'buscar-proceso-ayuda'} aria-invalid={!!error} onChange={()=>setError('')} placeholder="Radicado de 23 dígitos" className="min-h-11 min-w-0 flex-1 bg-hoja px-3 font-mono text-ui"/>
      <button className="busqueda-enviar min-h-11 px-3 text-texto-titular" type="submit" aria-label="Buscar"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>
      <p id="buscar-proceso-ayuda" className="sr-only">23 dígitos. Puede pegar espacios o guiones.</p>
      {error&&<p id="buscar-proceso-error" role="alert" className="busqueda-error rounded-sello border border-filete bg-hoja p-3 text-ui">{error}</p>}
    </Form>
  </section>;
}
