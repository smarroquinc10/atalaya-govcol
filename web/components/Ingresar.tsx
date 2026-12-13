"use client";
import { useState } from 'react';
import Link from 'next/link';
import { ingresarCorreo } from '@/lib/demo-cuentas';
export function Ingresar() {
  const [correo,setCorreo]=useState('');const [error,setError]=useState('');
  function ingresar(e:React.FormEvent) {e.preventDefault();try{window.location.assign(ingresarCorreo(correo));}catch(e){setError(e instanceof Error?e.message:'No se pudo ingresar.');}}
  return <form onSubmit={ingresar} className="my-6 grid gap-4"><p>Ingrese con su correo. Su cuenta define las opciones disponibles.</p><label>Correo<input className="mt-2 min-h-fila w-full border border-control bg-hoja p-3" type="email" autoComplete="email" required value={correo} onChange={e=>setCorreo(e.target.value)}/></label><button className="min-h-fila border border-control bg-noche px-4 py-3 text-noche-texto">Ingresar</button><p role="alert">{error}</p><p>¿Aún no tiene cuenta? <Link href="/crear-cuenta">Crear cuenta</Link></p><p className="text-meta">Demostración local con correos @example.com. No se envían mensajes ni se confirma identidad.</p></form>;
}
