import matriz from '../data/permisos.json';
import type { Cuenta } from './cuentas';

export const NOMBRES: Record<string,string> = { ciudadano:'Ciudadano', abogado_independiente:'Abogado independiente', socio:'Socio de firma', asociado:'Asociado', dependiente_judicial:'Dependiente judicial', jefe_juridico:'Jefe jurídico', abogado_planta:'Abogado de planta', contratista:'Contratista', auditor:'Auditor', despacho_judicial:'Despacho judicial' };
export const nombreRol=(rol:string)=>NOMBRES[rol] ?? rol.replaceAll('_',' ');
export function tienePermiso(rol:string,accion:string):boolean {
  return Boolean((matriz as Record<string,Record<string,string>>)[rol]?.[accion]);
}
export function rutaInicial(rol:string):string { return ({ciudadano:'/consulta',despacho_judicial:'/despacho'} as Record<string,string>)[rol] ?? '/bandeja'; }
const reglas:Record<string,(rol:string)=>boolean>={
  '/consulta':r=>r!=='despacho_judicial',
  '/cartera':r=>tienePermiso(r,'ver'),
  '/proceso':r=>tienePermiso(r,'ver'),
  '/bandeja':r=>r!=='ciudadano' && tienePermiso(r,'ver'),
  '/registrar':r=>tienePermiso(r,'cargar_procesos'),
  '/terminos':r=>tienePermiso(r,'revisar'),
  '/agenda':r=>r!=='ciudadano' && tienePermiso(r,'ver'),
  '/organizacion':r=>['socio','jefe_juridico','director_legal','docente_supervisor'].includes(r),
  '/despacho':r=>r==='despacho_judicial',
  '/mi-cuenta':()=>true,
};
export function esRutaInterna(ruta:string):boolean {return Object.keys(reglas).some(r=>ruta===r||ruta.startsWith(r+'/'));}
export function puedeRuta(rol:string|null,ruta:string):boolean {
  const regla=Object.entries(reglas).find(([r])=>ruta===r||ruta.startsWith(r+'/'))?.[1];
  if(!regla) return true;
  return !!rol && Object.hasOwn(matriz,rol) && regla(rol);
}
export function buscarCuenta(correo:string,cuentas:Cuenta[]):Cuenta|null {
  const normal=correo.trim().toLowerCase();
  return cuentas.find(c=>c.correo.toLowerCase()===normal) ?? null;
}
const ACCIONES:Record<string,string>={ver:'Consultar sus procesos y movimientos',revisar:'Marcar novedades como revisadas',comentar:'Agregar comentarios',asignar:'Asignar responsables',exportar:'Descargar su cartera',administrar_miembros:'Administrar el equipo',cargar_procesos:'Cargar varios procesos',solicitar_baja:'Solicitar el retiro de un radicado',aprobar_baja:'Eliminar radicados de la cartera',consolidado:'Ver el consolidado del despacho',verificar_remitentes:'Comprobar remitentes en la demostración',solicitudes_acceso:'Consultar solicitudes de acceso'};
export function capacidades(rol:string):string[] {
  return Object.keys((matriz as Record<string,Record<string,string>>)[rol]??{})
    .filter(a=>a!=='administrar_miembros'||puedeRuta(rol,'/organizacion')).map(a=>ACCIONES[a]??a);
}
export function accionRetiro(rol:string):'eliminar'|'solicitar'|null {
  if(tienePermiso(rol,'aprobar_baja')) return 'eliminar';
  return tienePermiso(rol,'solicitar_baja')?'solicitar':null;
}
