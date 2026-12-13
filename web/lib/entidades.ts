import {cuentaDemo, permite, type Cuenta} from './cuentas';
import {parsearCartera,type ProcesoLocal} from './cartera';
export const ENTIDADES_PUBLICAS=['Entidad pública de ejemplo'];
export const AVISO_ALMACENAMIENTO='En este prototipo, los datos de las cuentas viven en este navegador. Se separan por cuenta y entidad; el recorrido de ejemplo tiene su propio almacén. No hay sincronización entre dispositivos ni protección frente a quien controle este navegador.';
export const AVISO_ENTIDAD='Asignación de ejemplo: estos procesos públicos no pertenecen a la entidad.';
export interface EstadoEntidad {
 id:string; nombre:string; administrador:string;
 dependencias:{id:string;nombre:string}[];
 miembros:{correo:string;dependenciaId:string;cuentaId?:string}[];
 asignaciones:{dependenciaId:string;correo:string;proceso:ProcesoLocal}[];
}
export function crearEstadoEntidad(c:Cuenta):EstadoEntidad {
 if(c.rol!=='entidad_admin')throw Error('Ingrese con la cuenta de su entidad.');
 if(!c.organizacionId)throw Error('Complete el nombre de la entidad en su registro.');
 return {id:c.organizacionId,nombre:c.organizacion||c.nombre,administrador:c.id,dependencias:[],miembros:[],asignaciones:[]};
}
export function esAdministrador(s:EstadoEntidad,c:Cuenta){return permite(c.rol,'asignar',{entidad_id:c.organizacionId,entidad_recurso:s.id,misma_organizacion:c.organizacionId===s.id})&&c.id===s.administrador;}
function exigirAdmin(s:EstadoEntidad,c:Cuenta){if(!esAdministrador(s,c))throw Error('No tiene acceso a esta entidad.');}
function exigirDependencia(s:EstadoEntidad,id:string){if(!s.dependencias.some(d=>d.id===id))throw Error('Elija una dependencia de su entidad.');}
export function cambiarDependencia(s:EstadoEntidad,c:Cuenta,id:string,nombre:string):EstadoEntidad {
 exigirAdmin(s,c);const limpio=nombre.trim();
 if(!id||!limpio)throw Error('Escriba el nombre de la dependencia.');
 if(s.dependencias.some(d=>d.id!==id&&d.nombre.toLocaleLowerCase()===limpio.toLocaleLowerCase()))throw Error('Ya existe una dependencia con este nombre.');
 return {...s,dependencias:[...s.dependencias.filter(d=>d.id!==id),{id,nombre:limpio}]};
}
export function eliminarDependencia(s:EstadoEntidad,c:Cuenta,id:string,confirmado:boolean):EstadoEntidad {
 exigirAdmin(s,c);if(!confirmado)throw Error('Confirme la eliminación de la dependencia y sus asignaciones.');
 return {...s,dependencias:s.dependencias.filter(d=>d.id!==id),miembros:s.miembros.filter(m=>m.dependenciaId!==id),asignaciones:s.asignaciones.filter(a=>a.dependenciaId!==id)};
}
export function asignarAbogado(s:EstadoEntidad,c:Cuenta,dependenciaId:string,correo:string,cuentaId=correo.trim().toLowerCase()):EstadoEntidad {
 exigirAdmin(s,c);exigirDependencia(s,dependenciaId);correo=correo.trim().toLowerCase();
 if(!/^[^\s@]+@example\.com$/.test(correo))throw Error('Use un correo de ejemplo terminado en @example.com.');
 return {...s,miembros:[...s.miembros.filter(m=>m.correo!==correo),{correo,dependenciaId,cuentaId}],asignaciones:s.asignaciones.map(a=>a.correo===correo?{...a,dependenciaId}:a)};
}
export function asignarProceso(s:EstadoEntidad,c:Cuenta,dependenciaId:string,correo:string,proceso:ProcesoLocal):EstadoEntidad {
 exigirAdmin(s,c);exigirDependencia(s,dependenciaId);
 if(!s.miembros.some(m=>m.correo===correo&&m.dependenciaId===dependenciaId))throw Error('Elija un abogado de esta dependencia.');
 if(!/^\d{23}$/.test(proceso.radicado)||proceso.resultado?.reservado)throw Error('Use un radicado público de 23 dígitos.');
 return {...s,asignaciones:[...s.asignaciones.filter(a=>a.proceso.radicado!==proceso.radicado),{dependenciaId,correo,proceso}]};
}
export function dependenciasVisibles(s:EstadoEntidad,c:Cuenta){
 if(esAdministrador(s,c))return s.dependencias;
 if(c.rol!=='abogado')return [];
 const ids=s.miembros.filter(m=>m.correo===c.correo).map(m=>m.dependenciaId);
 return s.dependencias.filter(d=>ids.includes(d.id));
}
export function procesosVisibles(s:EstadoEntidad,c:Cuenta):ProcesoLocal[]{
 if(esAdministrador(s,c))return s.asignaciones.map(a=>a.proceso);
 if(c.rol!=='abogado')return [];
 const ids=dependenciasVisibles(s,c).map(d=>d.id);
 return s.asignaciones.filter(a=>a.correo===c.correo&&ids.includes(a.dependenciaId)).map(a=>a.proceso);
}
export const CLAVE_ENTIDADES='atalaya.demo.entidades.v1';
const textoValido=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
function exigirUnicos(ids:string[]){if(new Set(ids).size!==ids.length)throw Error('Hay asignaciones duplicadas.');}
function validarEstado(valor:unknown):EstadoEntidad {
 if(!valor||typeof valor!=='object')throw Error('No se pudieron leer las entidades guardadas.');
 const s=valor as EstadoEntidad;
 if(![s.id,s.nombre,s.administrador].every(textoValido)||![s.dependencias,s.miembros,s.asignaciones].every(Array.isArray))throw Error('No se pudieron leer las entidades guardadas.');
 if(!s.dependencias.every(d=>d&&textoValido(d.id)&&textoValido(d.nombre)))throw Error('Revise las dependencias guardadas.');
 if(!s.miembros.every(m=>m&&(m.cuentaId===undefined||textoValido(m.cuentaId))&&/^[^\s@]+@example\.com$/.test(m.correo)&&s.dependencias.some(d=>d.id===m.dependenciaId)))throw Error('Revise los abogados guardados.');
 if(!s.asignaciones.every(a=>a&&s.miembros.some(m=>m.correo===a.correo&&m.dependenciaId===a.dependenciaId)&&parsearCartera(JSON.stringify([a.proceso])).length===1))throw Error('Revise los procesos asignados.');
 [s.dependencias.map(d=>d.id),s.miembros.map(m=>m.correo),s.asignaciones.map(a=>a.proceso.radicado)].forEach(exigirUnicos);
 return s;
}
export function parsearEntidades(texto:string):EstadoEntidad[]{
 const valor:unknown=JSON.parse(texto);
 if(!Array.isArray(valor))throw Error('No se pudieron leer las entidades guardadas.');
 return valor.map(validarEstado);
}
// Cada cuenta tiene un índice y una proyección por entidad. El administrador
// conserva el equipo; cada abogado escribe únicamente su proyección asignada.
export function claveEntidad(c:Cuenta,id:string){
 return `atalaya.entidades.v2.${c.ficticio?'recorrido':'cuentas'}.${encodeURIComponent(c.id)}.${encodeURIComponent(id)}`;
}
function indiceEntidades(c:Cuenta){
 const ids:unknown=JSON.parse(localStorage.getItem(claveEntidad(c,'indice'))??'[]');
 if(!Array.isArray(ids)||!ids.every(id=>typeof id==='string'))throw Error('No se pudo leer el índice de entidades.');
 return ids as string[];
}
function leerEstado(c:Cuenta,id:string){
 const texto=localStorage.getItem(claveEntidad(c,id));
 return texto?validarEstado(JSON.parse(texto)):undefined;
}
function conActualizaciones(s:EstadoEntidad,c:Cuenta):EstadoEntidad {
 const copias=new Map(s.miembros.map(m=>[m.correo,leerEstado(cuentaMiembro(c,m),s.id)]));
 return {...s,asignaciones:s.asignaciones.map(a=>{
  const actual=copias.get(a.correo)?.asignaciones.find(b=>b.correo===a.correo&&b.dependenciaId===a.dependenciaId&&b.proceso.radicado===a.proceso.radicado);
  return actual?{...a,proceso:actual.proceso}:a;
 })};
}
export function leerEntidades(c:Cuenta|null=cuentaDemo()):EstadoEntidad[]{
 if(!c||!['entidad_admin','abogado'].includes(c.rol))return [];
 return indiceEntidades(c).flatMap(id=>{
  const s=leerEstado(c,id);if(!s)return [];
  return esAdministrador(s,c)?[conActualizaciones(s,c)]:c.rol==='abogado'?[s]:[];
 });
}
function escribirEstado(s:EstadoEntidad,c:Cuenta){
 const ids=indiceEntidades(c);
 // Primero el índice: una interrupción no deja una proyección huérfana visible.
 localStorage.setItem(claveEntidad(c,'indice'),JSON.stringify([...new Set([...ids,s.id])]));
 localStorage.setItem(claveEntidad(c,s.id),JSON.stringify(s));
}
function cuentaMiembro(c:Cuenta,m:EstadoEntidad['miembros'][number]):Cuenta{return {...c,id:m.cuentaId??m.correo,correo:m.correo,rol:'abogado'};}
export function guardarEntidad(s:EstadoEntidad,c:Cuenta){
 exigirAdmin(s,c);validarEstado(s);
 const previa=leerEstado(c,s.id);if(previa)exigirAdmin(previa,c);
 // Retirar proyecciones revocadas antes de publicar el nuevo equipo.
 for(const m of previa?.miembros??[])if(!s.miembros.some(n=>n.correo===m.correo)){
  localStorage.removeItem(claveEntidad(cuentaMiembro(c,m),s.id));
 }
 for(const m of s.miembros){
  const miembro=cuentaMiembro(c,m);
  escribirEstado({...s,dependencias:s.dependencias.filter(d=>d.id===m.dependenciaId),miembros:[m],asignaciones:s.asignaciones.filter(a=>a.correo===m.correo)},miembro);
 }
 escribirEstado(s,c);
 window.dispatchEvent(new Event('atalaya-cartera'));
}
export function procesosEntidad(c:Cuenta|null){return leerEntidades(c).flatMap(s=>procesosVisibles(s,c!).map(p=>({...p,origenEntidad:s.id})));}
export function guardarProcesosEntidad(c:Cuenta,procesos:ProcesoLocal[]){
 if(!['abogado','entidad_admin'].includes(c.rol)||!procesos.length)return;
 for(const s of leerEntidades(c)){
  const permitidos=new Set(procesosVisibles(s,c).map(p=>p.radicado));
  const cambios=procesos.filter(p=>p.origenEntidad===s.id&&permitidos.has(p.radicado)&&!p.resultado?.reservado);
  if(!cambios.length)continue;
  const siguiente={...s,asignaciones:s.asignaciones.map(a=>({...a,proceso:cambios.find(p=>p.radicado===a.proceso.radicado)??a.proceso}))};
  validarEstado(siguiente);
  if(esAdministrador(s,c))guardarEntidad(siguiente,c);else escribirEstado(siguiente,c);
 }
}
