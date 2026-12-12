"use client";
import { useState } from 'react';
import { entrarDemo, USUARIOS_DEMO } from '@/lib/demo-cuentas';
export function EntrarDemo() {
  const [id,setId]=useState(USUARIOS_DEMO[0].id); const [error,setError]=useState('');
  return <section className="my-6 border border-filete p-4"><h2 className="titular text-titulo-2">Explorar con datos ficticios</h2><label className="block text-ui">Ver como<select className="min-h-fila w-full border border-control bg-hoja p-3" value={id} onChange={e=>setId(e.target.value)}>{USUARIOS_DEMO.map(u=><option key={u.id} value={u.id}>{u.nombre} · {u.rol}</option>)}</select></label><button className="mt-3 min-h-fila border border-control px-4 text-ui" onClick={()=>{try{entrarDemo(id);}catch{setError('No se pudo guardar la demostración en este navegador.');}}}>Entrar con la cuenta de ejemplo</button><p className="text-meta">Demostración con almacenamiento local. No se confirma identidad ni se envían correos.</p><p role="status">{error}</p></section>;
}
