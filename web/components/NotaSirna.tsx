"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";
import {useId,useRef} from 'react';
export interface VerificacionAbogado {
 nombre:string;
 estado?:'vigente'|'no_figura'|'pendiente';
 fecha?:string;
 tarjeta?:string;
 correoConfirmado?:boolean;
 fechaCorreo?:string;
}
export function NotaSirna({abogado}:{abogado:VerificacionAbogado}){
 const id=useId();const origen=useRef<HTMLButtonElement>(null);const cerrar=useRef<HTMLButtonElement>(null);
 return <div className="my-3 min-w-0">
  <button ref={origen} className="enlace-tactil" popoverTarget={id}>Ver verificación de {abogado.nombre}</button>
  <div id={id} popover="auto" role="dialog" aria-label="Verificación del abogado"
   className="nota-sirna rounded-sello border border-control bg-hoja p-4 text-texto shadow-lg"
   onToggle={e=>{if(e.newState==='open')cerrar.current?.focus();else origen.current?.focus();}}>
   <button ref={cerrar} className="enlace-tactil" popoverTarget={id} popoverTargetAction="hide">Cerrar</button>
   <section><h3 className="font-semibold">Verificación en SIRNA</h3>
    <p>{abogado.estado==='vigente'?'Inscrito y vigente':abogado.estado==='no_figura'?'No figura':'Pendiente'}</p>
    <p>{abogado.fecha?'Verificado el '+fechaVisible(abogado.fecha):'Aún no se ha verificado'}</p>
    <p>Fuente: SIRNA vía Croma</p>
    <p>Tarjeta profesional: {abogado.tarjeta?'••••'+abogado.tarjeta.slice(-3):'No informada'}</p>
   </section>
   <section className="mt-4 border-t border-filete pt-4"><h3 className="font-semibold">Correo electrónico del abogado verificado</h3>
    <p>{abogado.correoConfirmado?'Verificado':'No verificado'}</p>
    <p>{abogado.correoConfirmado?'El abogado confirmó desde ese correo. Fecha: '+fechaVisible(abogado.fechaCorreo):'El abogado aún no ha confirmado desde ese correo.'}</p>
   </section>
   <p className="mt-3 text-meta">Atalaya no toma correos de SIRNA. Pulse Esc o haga clic fuera para cerrar.</p>
  </div>
 </div>;
}
