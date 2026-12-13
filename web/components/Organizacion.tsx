"use client";
import { useState, useSyncExternalStore } from "react";
import { CLAVE_CUENTA, claveMiembros, guardarMiembros, permite, type Cuenta, type Miembro, type Rol } from "@/lib/cuentas";
import { USUARIOS_DEMO } from '@/lib/demo-cuentas';
import { nombreRol } from '@/lib/acceso';
const escuchar=(fn:()=>void)=>{window.addEventListener('storage',fn);window.addEventListener('atalaya-cuentas',fn);return()=>{window.removeEventListener('storage',fn);window.removeEventListener('atalaya-cuentas',fn);};};
const control="min-h-fila border border-control bg-hoja p-3 text-ui";
export function Organizacion() {
  const texto=useSyncExternalStore(escuchar,()=>localStorage.getItem(CLAVE_CUENTA)??'null',()=> 'null');
  const cuenta:Cuenta|null=JSON.parse(texto);
  const guardados=useSyncExternalStore(escuchar,()=>cuenta?localStorage.getItem(claveMiembros(cuenta))??'[]':'[]',()=> '[]');
  const ejemplos=USUARIOS_DEMO.filter(u=>u.organizacionId && u.organizacionId===cuenta?.organizacionId).map(u=>({id:u.id,correo:u.correo,rol:u.rol}));
  const miembros:Miembro[]=guardados==='[]'?ejemplos:JSON.parse(guardados);
  const [correo,setCorreo]=useState('');const [mensaje,setMensaje]=useState('');
  if(!cuenta || !cuenta.organizacionId || !permite(cuenta.rol,'administrar_miembros',{})) return <p className="text-ui">Esta vista está disponible para quienes administran una organización.</p>;
  const activa=cuenta;
  function guardar(nuevos:Miembro[]) {try{guardarMiembros(activa,nuevos);setMensaje('Cambio guardado en la demostración local.');}catch(e){setMensaje(e instanceof Error?e.message:'No se pudo guardar.');}}
  function invitar(e:React.FormEvent) {e.preventDefault(); if(miembros.some(m=>m.correo===correo)){setMensaje('Este correo ya figura en la organización.');return;} guardar([...miembros,{id:correo,correo,rol:'asociado'}]);setCorreo('');}
  return <section><h2 className="titular text-titulo-2">{cuenta.organizacion}</h2><p className="my-3 text-ui">Demostración local: las invitaciones no envían correos.</p><form onSubmit={invitar} className="flex flex-wrap gap-3"><label className="text-ui">Correo ficticio<input className={control} required type="email" value={correo} onChange={e=>setCorreo(e.target.value)}/></label><button className={control}>Invitar</button></form>
    <ul className="mt-5">{miembros.map(m=><li key={m.id} className="grid gap-3 border-b border-filete py-4 sm:grid-cols-3"><p className="break-all text-ui">{m.correo}{m.revocado?' · Acceso revocado':''}</p><label className="text-ui">Rol<select disabled={m.revocado} className={control} value={m.rol} onChange={e=>guardar(miembros.map(x=>x.id===m.id?{...x,rol:e.target.value as Rol}:x))}>{['administrador','socio','asociado','practicante','auditor','jefe_juridico','abogado_planta','contratista','secretario_tecnico','director_legal','abogado_interno','firma_externa','docente_supervisor','estudiante','cliente_invitado'].map(r=><option key={r} value={r}>{nombreRol(r)}</option>)}</select></label><label className="text-ui">Suplente<select disabled={m.revocado} className={control} value={m.suplente??''} onChange={e=>guardar(miembros.map(x=>x.id===m.id?{...x,suplente:e.target.value}:x))}><option value="">Sin suplente</option>{miembros.filter(x=>x.id!==m.id&&!x.revocado).map(x=><option key={x.id} value={x.id}>{x.correo}</option>)}</select></label><label className="text-ui">Vigencia hasta<input type="date" disabled={m.revocado} className={control} value={m.vence??''} onChange={e=>guardar(miembros.map(x=>x.id===m.id?{...x,vence:e.target.value}:x))}/></label><button disabled={m.revocado} className={control} onClick={()=>guardar(miembros.map(x=>x.id===m.id?{...x,revocado:true}:x))}>Retirar y revocar acceso</button></li>)}</ul><p role="status" className="text-ui">{mensaje}</p>
  </section>;
}
