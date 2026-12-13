"use client";
import { useState } from 'react';
import { PERFILES, ROLES_ORGANIZACION, registrarDemo, validarRegistro, type Registro } from '@/lib/cuentas';
import { nombreRol, rutaInicial } from '@/lib/acceso';
import { USUARIOS_DEMO } from '@/lib/demo-cuentas';
import type { Verificacion } from '@/lib/verificacion-profesional';
const control='mt-1 min-h-fila w-full border border-control bg-hoja p-3 text-ui';
const inicio:Registro={nombre:'',correo:'',perfil:'ciudadano',ciudad:'',participacion:'',autoriza:false};
export function CrearCuenta() {
  const [datos,setDatos]=useState<Registro>(inicio);
  const [profesional,setProfesional]=useState(false);
  const [mensaje,setMensaje]=useState('');const [ocupado,setOcupado]=useState(false);
  const cambiar=(campo:keyof Registro,valor:string|boolean)=>setDatos(d=>({...d,[campo]:valor}));
  function perfil(valor:Registro['perfil']) {setDatos(d=>({...d,perfil:valor,rolOrganizacion:ROLES_ORGANIZACION[valor]?.[0]}));}
  async function crear(e:React.FormEvent) {
    e.preventDefault();setMensaje('');
    const normal={...datos,correo:datos.correo.trim().toLowerCase()};
    const errores=validarRegistro(normal);if(errores.length){setMensaje(errores.join(' '));return;}
    if(USUARIOS_DEMO.some(u=>u.correo===normal.correo)){setMensaje('Este correo ya tiene una cuenta de ejemplo. Ingrese con él.');return;}
    setOcupado(true);
    try {
      let verificacion:Verificacion={estado:'pendiente',detalle:''};
      if(['abogado_independiente','despacho_judicial'].includes(normal.perfil)) {
        const respuesta=await fetch('/api/cuentas/verificar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({perfil:normal.perfil,correo:normal.correo,tarjeta:normal.tarjeta,codigoDespacho:normal.codigoDespacho})});
        verificacion=await respuesta.json();if(!respuesta.ok) throw new Error(verificacion.detalle);
        if(verificacion.estado==='no_coincide') throw new Error(verificacion.detalle);
      }
      const cuenta=registrarDemo(normal,verificacion.estado);window.location.assign(rutaInicial(cuenta.rol));
    }catch(e){setMensaje(e instanceof Error?e.message:'No se pudo crear la cuenta.');}finally{setOcupado(false);}
  }
  return <form onSubmit={crear} className="mt-6 grid gap-4">
    <p className="border border-filete bg-hoja-2 p-3 text-ui">Demostración: use nombres ficticios y correos @example.com. Su cuenta se guarda en este navegador.</p>
    <label>Nombre<input required autoComplete="name" className={control} value={datos.nombre} onChange={e=>cambiar('nombre',e.target.value)}/></label>
    <label>Correo<input required type="email" autoComplete="email" className={control} value={datos.correo} onChange={e=>cambiar('correo',e.target.value)}/></label>
    {datos.perfil==='ciudadano'?<><label>Ciudad<input required className={control} value={datos.ciudad} onChange={e=>cambiar('ciudad',e.target.value)}/></label><label>¿Cómo participa en el proceso?<select required className={control} value={datos.participacion} onChange={e=>cambiar('participacion',e.target.value)}>{['','Parte demandante','Parte demandada','Familiar o interesado','Otro'].map(p=><option key={p} value={p}>{p||'Seleccione'}</option>)}</select></label></>:null}
    <label className="flex min-h-fila items-center gap-3 text-ui"><input required type="checkbox" checked={datos.autoriza} onChange={e=>cambiar('autoriza',e.target.checked)} className="h-6 w-6 shrink-0"/>Autorizo el tratamiento de los datos de mi cuenta para prestar el servicio.</label>
    <a href="/docs/legal/politica-tratamiento" className="inline-flex min-h-fila items-center text-ui">Leer la política de tratamiento de datos</a>
    <button type="button" className="min-h-fila border-t border-filete py-3 text-left" aria-expanded={profesional} aria-controls="solicitud-profesional" onClick={()=>{setProfesional(!profesional);perfil(profesional?'ciudadano':'abogado_independiente');}}>¿Es abogado, firma, entidad o despacho?</button>
    {profesional?<fieldset id="solicitud-profesional" className="grid gap-4 border border-filete p-4"><legend className="px-2 font-semibold">Solicitud de perfil profesional</legend><label>Tipo de cuenta<select className={control} value={datos.perfil} onChange={e=>perfil(e.target.value as Registro['perfil'])}>{(['abogado_independiente','firma','entidad_publica','despacho_judicial'] as const).map(id=><option key={id} value={id}>{PERFILES[id][0]}</option>)}</select></label>
      {datos.perfil==='abogado_independiente'?<><label>Tarjeta profesional ficticia<input required className={control} value={datos.tarjeta??''} onChange={e=>cambiar('tarjeta',e.target.value)}/></label><p className="text-meta">La verificación queda pendiente en la demostración. No se solicita cédula.</p></>:null}
      {datos.perfil==='despacho_judicial'?<><label>Código de despacho ficticio<input required inputMode="numeric" pattern="[0-9]{12}" className={control} value={datos.codigoDespacho??''} onChange={e=>cambiar('codigoDespacho',e.target.value)}/></label><p className="text-meta">Use un código ficticio de 12 dígitos y un correo @example.com. El acceso oficial requiere que el correo figure para ese despacho en el directorio de la Rama Judicial.</p></>:null}
      {ROLES_ORGANIZACION[datos.perfil]?<><label>Nombre de la organización ficticia<input required className={control} value={datos.organizacion??''} onChange={e=>cambiar('organizacion',e.target.value)}/></label><label>Rol en la organización<select required className={control} value={datos.rolOrganizacion} onChange={e=>cambiar('rolOrganizacion',e.target.value)}>{ROLES_ORGANIZACION[datos.perfil].map(r=><option key={r} value={r}>{nombreRol(r)}</option>)}</select></label></>:null}
    </fieldset>:null}
    <button className="min-h-fila border border-control bg-noche p-3 text-noche-texto" disabled={ocupado} type="submit">{ocupado?'Revisando solicitud…':profesional?'Solicitar perfil profesional':'Crear mi cuenta'}</button><p role="status" className="text-ui">{mensaje}</p>
  </form>;
}
