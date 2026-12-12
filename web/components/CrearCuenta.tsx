"use client";
import { useState } from "react";
import { PERFILES, registrarDemo, repositorio, validarRegistro, type Registro } from "@/lib/cuentas";

const control="min-h-fila w-full border border-control bg-hoja p-3 text-ui";
export function CrearCuenta() {
  const [datos,setDatos]=useState<Registro>({nombre:'',correo:'',perfil:'ciudadano',ciudad:'',participacion:'',autoriza:false});
  const [mensaje,setMensaje]=useState('');
  const cambiar=(campo:keyof Registro,valor:string|boolean)=>setDatos(d=>({...d,[campo]:valor}));
  async function crear(e:React.FormEvent) {
    e.preventDefault(); const errores=validarRegistro(datos); if(errores.length) {setMensaje(errores.join(' ')); return;}
    try {
      const repo=repositorio(datos.correo,localStorage);
      if(repo.modo==='supabase') {await repo.entrar(datos.correo);setMensaje('Revise su correo para ingresar. El piloto requiere una cuenta autorizada.');return;}
      const cuenta=registrarDemo(datos); window.location.assign(cuenta.rol==='ciudadano'?'/consulta':'/bandeja');
    } catch(e) {setMensaje(e instanceof Error?e.message:'No se pudo crear la cuenta.');}
  }
  return <form onSubmit={crear} className="mt-6 grid gap-4">
    <p className="border border-filete bg-hoja-2 p-3 text-ui">Demostración: los datos se guardan solo en este navegador. Use nombres ficticios y correos @example.com. El acceso del piloto será por enlace al correo, sin contraseña.</p>
    <label className="text-ui">Perfil<select className={control} value={datos.perfil} onChange={e=>cambiar('perfil',e.target.value)}>{Object.entries(PERFILES).map(([id,[nombre]])=><option key={id} value={id}>{nombre}</option>)}</select></label>
    <p className="text-ui">{PERFILES[datos.perfil][1]}</p>
    <label className="text-ui">Nombre o cómo quiere que lo llamen<input required autoComplete="name" className={control} value={datos.nombre} onChange={e=>cambiar('nombre',e.target.value)}/></label>
    <label className="text-ui">Correo<input required type="email" autoComplete="email" className={control} value={datos.correo} onChange={e=>cambiar('correo',e.target.value)}/></label>
    {!['ciudadano','abogado_independiente'].includes(datos.perfil)?<label className="text-ui">Nombre de la organización<input required className={control} value={datos.organizacion??''} onChange={e=>cambiar('organizacion',e.target.value)}/></label>:null}
    {datos.perfil==='ciudadano'?<><label className="text-ui">Ciudad o departamento<select required className={control} value={datos.ciudad} onChange={e=>cambiar('ciudad',e.target.value)}>{['','Bogotá D. C.','Antioquia','Valle del Cauca','Atlántico','Santander','Otro departamento'].map(c=><option key={c} value={c}>{c||'Seleccione'}</option>)}</select></label><label className="text-ui">¿Cómo participa en el proceso?<select required className={control} value={datos.participacion} onChange={e=>cambiar('participacion',e.target.value)}>{['','Parte demandante','Parte demandada','Familiar o interesado','Otro'].map(p=><option key={p} value={p}>{p||'Seleccione'}</option>)}</select></label></>:null}
    <label className="flex min-h-fila items-center gap-3 text-ui"><input required type="checkbox" checked={datos.autoriza} onChange={e=>cambiar('autoriza',e.target.checked)} className="h-6 w-6"/>Autorizo el tratamiento de los datos de mi cuenta para prestar el servicio.</label>
    <a href="/docs/legal/politica-tratamiento" className="inline-flex min-h-fila items-center text-ui">Leer la política de tratamiento de datos</a>
    <button className={control} type="submit">Crear mi cuenta</button><p role="status" className="text-ui">{mensaje}</p>
  </form>;
}
