"use client";
import {useRouter} from 'next/navigation';
import {useState} from 'react';
import {PERFILES,registrarDemo,validarRegistro,type Registro} from '@/lib/cuentas';
export function CrearCuenta(){
 const router=useRouter();
 const [datos,setDatos]=useState<Registro>({nombre:'',correo:'',perfil:'abogado',autoriza:false});const [mensaje,setMensaje]=useState('');
 const cambiar=(k:keyof Registro,v:string|boolean)=>setDatos(d=>({...d,[k]:v}));
 function crear(e:React.FormEvent){e.preventDefault();const errores=validarRegistro(datos);if(errores.length){setMensaje(errores.join(' '));return;}try{registrarDemo(datos);router.push('/seleccionar-perfil');}catch(e){setMensaje(e instanceof Error?e.message:'No se pudo crear la cuenta.');}}
 return <form onSubmit={crear} className="my-6 grid gap-4"><p>Las cuentas locales usan @example.com y no acreditan identidad. Para acceso profesional real se requiere autenticar el correo y verificar el perfil.</p><label>Nombre<input required className="min-h-fila w-full border p-3" value={datos.nombre} onChange={e=>cambiar('nombre',e.target.value)}/></label><label>Correo<input required type="email" className="min-h-fila w-full border p-3" value={datos.correo} onChange={e=>cambiar('correo',e.target.value)}/></label><label>Perfil<select className="min-h-fila w-full border p-3" value={datos.perfil} onChange={e=>cambiar('perfil',e.target.value)}>{Object.entries(PERFILES).map(([id,[nombre]])=><option key={id} value={id}>{nombre}</option>)}</select></label>{datos.perfil==='abogado'?<label>Tarjeta profesional<input required className="min-h-fila w-full border p-3" value={datos.tarjeta??''} onChange={e=>cambiar('tarjeta',e.target.value)}/></label>:<label>Código de despacho<input required pattern="[0-9]{12}" className="min-h-fila w-full border p-3" value={datos.codigoDespacho??''} onChange={e=>cambiar('codigoDespacho',e.target.value)}/></label>}<label><input required type="checkbox" checked={datos.autoriza} onChange={e=>cambiar('autoriza',e.target.checked)}/> Autorizo el tratamiento de los datos de mi cuenta.</label><button className="enlace-tactil">Crear cuenta local</button><p role="status">{mensaje}</p></form>;
}
