"use client";
import { useState } from 'react';
import { useCuenta } from './SesionCuenta';
import { accionRetiro } from '@/lib/acceso';
import { retirarProceso } from '@/lib/retiros';
export function RetiroProceso({radicado}:{radicado:string}) {
  const cuenta=useCuenta();const [mensaje,setMensaje]=useState('');const [confirmar,setConfirmar]=useState(false);
  const accion=accionRetiro(cuenta?.rol??'');if(!accion) return null;
  function ejecutar() {try{setMensaje(retirarProceso(radicado));setConfirmar(false);}catch(e){setMensaje(e instanceof Error?e.message:'No se pudo retirar.');}}
  return <div className="mt-3"><button className="min-h-fila border border-control px-3" onClick={()=>accion==='eliminar'?setConfirmar(true):ejecutar()}>{accion==='eliminar'?'Eliminar radicado':'Solicitar retiro'}</button>{confirmar?<div role="group" aria-label="Confirmar eliminación"><p>Se eliminará este radicado de su cartera local. Esta acción no elimina el expediente oficial.</p><button className="min-h-fila border border-control px-3" onClick={ejecutar}>Confirmar eliminación</button><button className="min-h-fila px-3" onClick={()=>setConfirmar(false)}>Cancelar</button></div>:null}<p role="status">{mensaje}</p></div>;
}
