"use client";
import {AVISO_COLORES} from '@/lib/vistas-proceso';
import {ResumenSemaforo} from './SemaforoPlazo';
import Link from 'next/link';
import {useSearchParams,useRouter} from 'next/navigation';
import {useId,useMemo,useState,useSyncExternalStore} from 'react';
import {useCuenta} from './SesionCuenta';
import {TarjetaProfesional} from './TableroProfesional';
import {AVISO_ENTIDAD,AVISO_ALMACENAMIENTO,parsearEntidades,crearEstadoEntidad,dependenciasVisibles,esAdministrador,leerEntidades,guardarEntidad,cambiarDependencia,eliminarDependencia,asignarAbogado,asignarProceso,type EstadoEntidad} from '@/lib/entidades';
import {USUARIOS_DEMO} from '@/lib/demo-cuentas';
import {CLAVE_CUENTAS,cuentasLocales,type Cuenta} from '@/lib/cuentas';
import {plazoProceso} from '@/lib/mis-procesos';
import {hoyBogota} from '@/lib/fechas';
import {fechaHora} from '@/lib/formato';
import {useCartera} from './CarteraLocal';
function escuchar(fn:()=>void){window.addEventListener('storage',fn);window.addEventListener('atalaya-cartera',fn);return()=>{window.removeEventListener('storage',fn);window.removeEventListener('atalaya-cartera',fn);};}
function snapshot(){try{return JSON.stringify(leerEntidades());}catch{return 'error';}}
function useEntidades(){const texto=useSyncExternalStore(escuchar,snapshot,()=> '[]');return useMemo(()=>{try{return {estados:parsearEntidades(texto),error:''};}catch{return {estados:[] as EstadoEntidad[],error:'No se pudieron leer las entidades guardadas.'};}},[texto]);}
export function RotuloDependencia(){const c=useCuenta();const {estados}=useEntidades();if(c?.rol!=='abogado')return null;return estados.flatMap(s=>dependenciasVisibles(s,c)).map(d=><p key={d.id}>Dependencia: {d.nombre}</p>);}
type Cambiar=(operacion:(s:EstadoEntidad)=>EstadoEntidad)=>void;
export function Entidad({vista='resumen'}:{vista?:'resumen'|'dependencias'|'procesos'}){
 const c=useCuenta();const {estados,error}=useEntidades();const [mensaje,setMensaje]=useState('');
 if(c?.rol!=='entidad_admin')return <section className="p-6"><h1>Acceso no autorizado</h1><p>Este tablero corresponde al administrador de una entidad.</p><Link href={c?.rol==='abogado'?'/bandeja':c?.rol==='despacho_judicial'?'/despacho':'/consulta'}>Volver a mi inicio</Link></section>;
 if(!c.ficticio)return <p>El perfil Entidad está disponible solo en el modo demostración de este prototipo.</p>;
 if(!c.organizacionId)return <p>Complete el nombre de la entidad en su registro.</p>;
 const s=estados.find(e=>esAdministrador(e,c))??crearEstadoEntidad(c);
 const cambiar:Cambiar=operacion=>{try{const actual=leerEntidades().find(e=>esAdministrador(e,c))??crearEstadoEntidad(c);guardarEntidad(operacion(actual),c);setMensaje('Cambios guardados.');}catch(e){setMensaje(e instanceof Error?e.message:'No se pudo guardar.');}};
 return <section className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">{s.nombre}</h1><p className="my-3">Qué está viendo: una entidad pública de ejemplo, organizada por dependencias y abogados con procesos públicos asignados para este recorrido.</p><p className="my-4">{AVISO_ENTIDAD}</p><p className="my-4">{AVISO_ALMACENAMIENTO}</p><p role="status">{error||mensaje}</p>
 {vista==='resumen'&&<ResumenEntidad s={s}/>}
 {vista==='dependencias'&&<><Dependencias s={s} c={c} cambiar={cambiar}/><Abogados s={s} c={c} cambiar={cambiar}/></>}
 {vista==='procesos'&&<><Asignar s={s} c={c} cambiar={cambiar}/><ProcesosEntidad s={s}/></>}
 </section>;
}
function ResumenEntidad({s}:{s:EstadoEntidad}){
 const hoy=hoyBogota();return <section><h2 className="titular text-titulo-2">Resumen por dependencia</h2>{!s.dependencias.length&&<p>Cree una dependencia para empezar. <Link href="/entidad/dependencias">Crear dependencia</Link></p>}
 <div className="grid gap-4 lg:grid-cols-2">{s.dependencias.map(d=>{const filas=s.asignaciones.filter(a=>a.dependenciaId===d.id);return <article key={d.id} className="my-4 border border-filete p-4"><h3 className="titular text-titulo-3"><Link href={'/entidad/procesos?dependencia='+encodeURIComponent(d.id)}>{d.nombre}</Link></h3><p>{filas.length} procesos</p><ResumenSemaforo procesos={filas.map(a=>a.proceso)} hoy={hoy}/><h4>Abogados</h4><ul>{s.miembros.filter(m=>m.dependenciaId===d.id).map(m=><li key={m.correo}><Link className="enlace-tactil" href={'/entidad/procesos?dependencia='+encodeURIComponent(d.id)+'&abogado='+encodeURIComponent(m.correo)}>{m.correo}: {filas.filter(a=>a.correo===m.correo).length} procesos</Link></li>)}</ul></article>;})}</div>
 <p className="text-meta">{AVISO_COLORES}</p><p>Sin dato significa que la fuente consultada no incluye una fecha de vencimiento. No se asignan plazos supuestos.</p><p>Según el último vencimiento publicado. Por vencerse: hoy o dentro de cinco días calendario. Confirme en el expediente si el plazo sigue vigente.</p></section>;
}
function Dependencias({s,c,cambiar}:{s:EstadoEntidad;c:Cuenta;cambiar:Cambiar}){
 const [nombre,setNombre]=useState('');return <section><h2 className="titular text-titulo-2">Dependencias</h2><form className="my-4 grid gap-3" onSubmit={e=>{e.preventDefault();const id=crypto.randomUUID();cambiar(s=>cambiarDependencia(s,c,id,nombre));}}><label>Nombre de la nueva dependencia<input required className="block w-full border p-3" value={nombre} onChange={e=>setNombre(e.target.value)}/></label><button className="enlace-tactil">Crear dependencia</button></form>{s.dependencias.map(d=><form key={d.id} className="my-4 flex flex-wrap gap-3" onSubmit={e=>{e.preventDefault();const nombre=String(new FormData(e.currentTarget).get('nombre'));cambiar(s=>cambiarDependencia(s,c,d.id,nombre));}}><label>Nombre de la dependencia<input name="nombre" required defaultValue={d.nombre} className="block border p-3"/></label><button className="enlace-tactil">Guardar nombre</button><button type="button" className="enlace-tactil" onClick={()=>{if(window.confirm(`¿Desea eliminar ${d.nombre}? Se retirarán sus abogados y las asignaciones de procesos. Los datos públicos no se eliminan.`))cambiar(s=>eliminarDependencia(s,c,d.id,true));}}>Eliminar dependencia</button></form>)}</section>;
}
function OpcionesDependencia({s}:{s:EstadoEntidad}){return <><option value="">Elija una dependencia</option>{s.dependencias.map(d=><option key={d.id} value={d.id}>{d.nombre}</option>)}</>;}
function Abogados({s,c,cambiar}:{s:EstadoEntidad;c:Cuenta;cambiar:Cambiar}){
 return <section id="abogados"><h2 className="titular text-titulo-2">Asigne abogados</h2><p>Un abogado pertenece a una dependencia. Si lo cambia, sus procesos asignados pasan con él.</p><form className="my-4 grid gap-3" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const correo=String(f.get('correo')).trim().toLowerCase();cambiar(s=>{const cuentas=cuentasLocales();const existente=[...cuentas,...USUARIOS_DEMO].find(a=>a.correo===correo);const siguiente=asignarAbogado(s,c,String(f.get('dependencia')),correo,existente?.id);if(existente&&existente.rol!=='abogado')throw Error('Este correo pertenece a otro perfil.');if(!existente)localStorage.setItem(CLAVE_CUENTAS,JSON.stringify([...cuentas,{id:correo,correo,nombre:correo,rol:'abogado',ficticio:true,autorizadoEn:new Date().toISOString()}]));return siguiente;});}}><label>Correo del abogado<input required type="email" name="correo" placeholder="abogado@example.com" className="block w-full border p-3"/></label><label>Dependencia<select required name="dependencia" className="block w-full border p-3"><OpcionesDependencia s={s}/></select></label><button className="enlace-tactil">Asignar abogado</button></form><ul>{s.miembros.map(m=><li key={m.correo}>{m.correo} · {s.dependencias.find(d=>d.id===m.dependenciaId)?.nombre}</li>)}</ul></section>;
}
function Asignar({s,c,cambiar}:{s:EstadoEntidad;c:Cuenta;cambiar:Cambiar}){
 const [dep,setDep]=useState('');const {procesos}=useCartera();
 return <section><h2 className="titular text-titulo-2">Asignar un proceso</h2><p>Escriba el radicado de 23 dígitos. Puede consultar sus datos desde Consultar.</p><form className="my-4 grid gap-3" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const radicado=String(f.get('radicado')).trim();const p=procesos.find(p=>p.radicado===radicado)??{radicado,datos:{origen:'registrado'},novedades:[]};cambiar(s=>asignarProceso(s,c,dep,String(f.get('abogado')),p));}}><label>Número de proceso<input name="radicado" required pattern="[0-9]{23}" className="block w-full border p-3"/></label><label>Dependencia de asignación<select required value={dep} onChange={e=>setDep(e.target.value)} className="block w-full border p-3"><OpcionesDependencia s={s}/></select></label><label>Abogado<select key={dep} required name="abogado" className="block w-full border p-3"><option value="">Elija un abogado</option>{s.miembros.filter(m=>m.dependenciaId===dep).map(m=><option key={m.correo}>{m.correo}</option>)}</select></label><button className="enlace-tactil">Asignar proceso</button></form></section>;
}
function ProcesosEntidad({s}:{s:EstadoEntidad}){
 const id=useId();const parametros=useSearchParams();const router=useRouter();const dep=parametros.get('dependencia')??'';const abogado=parametros.get('abogado')??'';
 function filtrar(dependencia:string,correo=''){router.replace('/entidad/procesos?'+new URLSearchParams({dependencia,abogado:correo}));}
const [mensaje,setMensaje]=useState('');const hoy=hoyBogota();
 const filas=s.asignaciones.filter(a=>(!dep||a.dependenciaId===dep)&&(!abogado||a.correo===abogado));
 async function exportar(){try{const {descargar}=await import('@/lib/carga');descargar(filas.map(a=>({radicado:a.proceso.radicado,dependencia:s.dependencias.find(d=>d.id===a.dependenciaId)?.nombre??'',abogado:a.correo,plazo:plazoProceso(a.proceso,hoy).texto,consultado:fechaHora(a.proceso.resultado?.consultado),aviso:AVISO_ENTIDAD})),'xlsx','atalaya-dependencia');}catch{setMensaje('No se pudo preparar la descarga. Vuelva a intentarlo.');}}
 return <section><h2 className="titular text-titulo-2">Procesos por dependencia</h2><div className="my-4"><label htmlFor={`${id}-dependencia`}>Dependencia</label><select id={`${id}-dependencia`} className="block w-full border p-3" value={dep} onChange={e=>{filtrar(e.target.value);}}><option value="">Todas las dependencias</option>{s.dependencias.map(d=><option key={d.id} value={d.id}>{d.nombre}</option>)}</select></div><div className="my-4"><label htmlFor={`${id}-abogado`}>Filtrar por abogado</label><select id={`${id}-abogado`} className="block w-full border p-3" value={abogado} onChange={e=>filtrar(dep,e.target.value)}><option value="">Todos los abogados</option>{s.miembros.filter(m=>!dep||m.dependenciaId===dep).map(m=><option key={m.correo}>{m.correo}</option>)}</select></div><button className="enlace-tactil" disabled={!dep||!filas.length} onClick={()=>void exportar()}>Exportar esta dependencia a Excel</button>{!dep&&<p>Elija una dependencia para exportar su lista.</p>}<p role="status">{mensaje}</p><p>{filas.length} procesos</p><ul>{s.miembros.filter(m=>!dep||m.dependenciaId===dep).map(m=><li key={m.correo}><button className="enlace-tactil" onClick={()=>filtrar(m.dependenciaId,m.correo)}>{m.correo}</button></li>)}</ul><div className="grid gap-4 lg:grid-cols-2">{filas.map(a=><div key={a.proceso.radicado}><p>Abogado: {a.correo}</p><TarjetaProfesional p={a.proceso} hoy={hoy}/></div>)}</div></section>;
}
