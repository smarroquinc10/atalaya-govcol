"use client";
import {useEffect,useState,useSyncExternalStore} from 'react';
import {useRouter} from 'next/navigation';
import {useCuenta} from './SesionCuenta';
import {asegurarRecorrido,cambiarPerfilRecorrido,reiniciarRecorrido,PERFILES_RECORRIDO,type PerfilRecorrido} from '@/lib/recorrido';

const escucharMontaje=()=>()=>{};
export function BarraRecorrido(){
 const listo=useSyncExternalStore(escucharMontaje,()=>true,()=>false);
 const cuenta=useCuenta();const router=useRouter();const [error,setError]=useState('');
 useEffect(()=>{
  const reparar=()=>{try{asegurarRecorrido();}catch{setError('No se pudo preparar el recorrido. Permita el almacenamiento de este sitio en su navegador.');}};
  reparar();window.addEventListener('storage',reparar);
  return()=>window.removeEventListener('storage',reparar);
 },[]);
 function cambiar(rol:PerfilRecorrido){if(cuenta&&!cuenta.ficticio&&!window.confirm('¿Desea salir de su cuenta y entrar al modo demostración? Sus datos se conservan.'))return;try{router.push(cambiarPerfilRecorrido(rol));setError('');}catch{setError('No se pudo cambiar de perfil. Revise el almacenamiento de su navegador.');}}
 return <nav aria-label="Recorrido para revisores" className="barra-recorrido border-b border-filete px-4 py-2">
  <p className="mx-auto max-w-pagina text-meta">Modo demostración · cuentas de ejemplo, separadas de sus otras cuentas.</p><div className="mx-auto flex max-w-pagina flex-wrap items-center gap-3"><span className="shrink-0 font-semibold">Ver la plataforma como:</span>{PERFILES_RECORRIDO.map(p=>{const activo=(cuenta?.rol??'ciudadano')===p.rol;return <button type="button" key={p.rol} disabled={!listo} aria-pressed={activo} onClick={()=>cambiar(p.rol)} className="min-h-11 shrink-0 rounded-sello border border-control px-4 py-2 text-ui">{activo?'Viendo como: ':''}{p.nombre}</button>;})}</div>
  {error&&<p role="alert">{error}</p>}
 </nav>;
}
export function ReiniciarRecorrido(){
 const router=useRouter();const cuenta=useCuenta();const [error,setError]=useState('');
 if(!cuenta?.ficticio)return null;
 return <section className="my-6"><h2 className="titular text-titulo-2">Recorrido para revisores</h2><p>Restaure los procesos y las asignaciones de las cuentas de ejemplo. Los cambios de esas cuentas se reemplazarán; sus otras cuentas se conservan.</p><button className="enlace-tactil" onClick={()=>{if(!window.confirm('¿Reiniciar el recorrido y borrar las cargas y cambios de las cuentas de ejemplo?'))return;try{router.push(reiniciarRecorrido());}catch{setError('No se pudo reiniciar. Revise el almacenamiento de su navegador.');}}}>Reiniciar recorrido</button><p role="status">{error}</p></section>;
}
