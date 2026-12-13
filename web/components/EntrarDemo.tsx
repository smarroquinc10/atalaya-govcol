"use client";
import { useState } from 'react';
import { entrarDemo, USUARIOS_DEMO } from '@/lib/demo-cuentas';
import { nombreRol } from '@/lib/acceso';
export function EntrarDemo() {
  const [id,setId]=useState(USUARIOS_DEMO[0].id);const [error,setError]=useState('');
  const usuario=USUARIOS_DEMO.find(u=>u.id===id)!;
  return <section className="my-6 border border-filete bg-hoja-2 p-4"><h2 className="titular text-titulo-2">Explorar con datos ficticios</h2><label className="mt-3 block text-ui">Cuenta de ejemplo<select className="mt-2 min-h-fila w-full border border-control bg-hoja p-3" value={id} onChange={e=>setId(e.target.value)}>{USUARIOS_DEMO.map(u=><option key={u.id} value={u.id}>{nombreRol(u.rol)} · {u.nombre}</option>)}</select></label><p className="mt-3 text-ui">{usuario.descripcion}</p><p className="break-all text-meta">{usuario.correo}</p><button className="mt-3 min-h-fila border border-control bg-hoja px-4 text-ui" onClick={()=>{try{entrarDemo(id);}catch{setError('No se pudo guardar la demostración en este navegador.');}}}>Entrar con la cuenta de ejemplo</button><p className="mt-3 text-meta">No se confirma identidad ni se envían correos.</p><p role="status">{error}</p></section>;
}
