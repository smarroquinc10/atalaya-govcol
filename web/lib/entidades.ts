import type {Cuenta} from './cuentas';
import {parsearCartera,type ProcesoLocal} from './cartera';
export const ENTIDADES_PUBLICAS=['Fiscalía General de la Nación','Procuraduría General de la Nación','Defensoría del Pueblo','Contraloría General de la República','Agencia Nacional de Defensa Jurídica del Estado'];
export const AVISO_ENTIDAD='Asignación de ejemplo: estos procesos públicos no pertenecen a la entidad.';
export interface EstadoEntidad {
 id:string; nombre:string; administrador:string;
 dependencias:{id:string;nombre:string}[];
 miembros:{correo:string;dependenciaId:string}[];
 asignaciones:{dependenciaId:string;correo:string;proceso:ProcesoLocal}[];
}
export function crearEstadoEntidad(c:Cuenta):EstadoEntidad {
 if(c.rol!=='entidad_admin'||!c.organizacionId)throw Error('Ingrese con la cuenta de su entidad.');
 return {id:c.organizacionId,nombre:c.organizacion||c.nombre,administrador:c.id,dependencias:[],miembros:[],asignaciones:[]};
}
export function esAdministrador(s:EstadoEntidad,c:Cuenta){return c.rol==='entidad_admin'&&c.organizacionId===s.id&&c.id===s.administrador;}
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
export function asignarAbogado(s:EstadoEntidad,c:Cuenta,dependenciaId:string,correo:string):EstadoEntidad {
 exigirAdmin(s,c);exigirDependencia(s,dependenciaId);correo=correo.trim().toLowerCase();
 if(!/^[^\s@]+@example\.com$/.test(correo))throw Error('Use un correo de ejemplo terminado en @example.com.');
 return {...s,miembros:[...s.miembros.filter(m=>m.correo!==correo),{correo,dependenciaId}],asignaciones:s.asignaciones.map(a=>a.correo===correo?{...a,dependenciaId}:a)};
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
 if(!s.miembros.every(m=>m&&/^[^\s@]+@example\.com$/.test(m.correo)&&s.dependencias.some(d=>d.id===m.dependenciaId)))throw Error('Revise los abogados guardados.');
 if(!s.asignaciones.every(a=>a&&s.miembros.some(m=>m.correo===a.correo&&m.dependenciaId===a.dependenciaId)&&parsearCartera(JSON.stringify([a.proceso])).length===1))throw Error('Revise los procesos asignados.');
 [s.dependencias.map(d=>d.id),s.miembros.map(m=>m.correo),s.asignaciones.map(a=>a.proceso.radicado)].forEach(exigirUnicos);
 return s;
}
export function parsearEntidades(texto:string):EstadoEntidad[]{
 const valor:unknown=JSON.parse(texto);
 if(!Array.isArray(valor))throw Error('No se pudieron leer las entidades guardadas.');
 return valor.map(validarEstado);
}
export function leerEntidades():EstadoEntidad[]{return parsearEntidades(localStorage.getItem(CLAVE_ENTIDADES)??'[]');}
export function guardarEntidad(s:EstadoEntidad,c:Cuenta){
 exigirAdmin(s,c);validarEstado(s);const estados=leerEntidades();
 const previa=estados.find(e=>e.id===s.id);if(previa)exigirAdmin(previa,c);
 if(estados.some(e=>e.id!==s.id&&e.miembros.some(m=>s.miembros.some(n=>n.correo===m.correo))))throw Error('Este abogado ya pertenece a otra entidad.');
 localStorage.setItem(CLAVE_ENTIDADES,JSON.stringify([...estados.filter(e=>e.id!==s.id),s]));
 window.dispatchEvent(new Event('atalaya-cartera'));
}
export function procesosEntidad(c:Cuenta|null){return c?leerEntidades().flatMap(s=>procesosVisibles(s,c)):[];}
export function guardarProcesosEntidad(c:Cuenta,procesos:ProcesoLocal[]){
 const estados=leerEntidades().map(s=>{
 const permitidos=new Set(procesosVisibles(s,c).map(p=>p.radicado));
 return {...s,asignaciones:s.asignaciones.map(a=>({...a,proceso:permitidos.has(a.proceso.radicado)?procesos.find(p=>p.radicado===a.proceso.radicado)??a.proceso:a.proceso}))};
 });
 localStorage.setItem(CLAVE_ENTIDADES,JSON.stringify(estados));
}
