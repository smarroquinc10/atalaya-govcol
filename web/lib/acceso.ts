import matriz from '../data/permisos.json';
import type { Cuenta } from './cuentas';

export const NOMBRES: Record<string,string> = {abogado:'Abogado',despacho_judicial:'Juzgado',entidad_admin:'Entidad'};
export const nombreRol=(rol:string)=>NOMBRES[rol] ?? 'Perfil no habilitado';
export function tienePermiso(rol:string,accion:string):boolean {return Boolean((matriz as Record<string,Record<string,string>>)[rol]?.[accion]);}
export function rutaInicial(rol:string):string {return rol==='entidad_admin'?'/entidad':rol==='despacho_judicial'?'/despacho':'/bandeja';}
const reglas:Record<string,(rol:string)=>boolean>={
 '/resumen':r=>['abogado','entidad_admin','despacho_judicial'].includes(r),
 '/entidad':r=>r==='entidad_admin',
 '/cartera':()=>true,'/bandeja':r=>r==='abogado','/registrar':()=>true,
 '/terminos':r=>r==='abogado','/agenda':()=>true,'/despacho':r=>r==='despacho_judicial',
 '/mi-cuenta':()=>true,
};
export function esRutaInterna(ruta:string):boolean {return Object.keys(reglas).some(r=>ruta===r||ruta.startsWith(r+'/'));}
export function puedeRuta(rol:string|null,ruta:string):boolean {
 const regla=Object.entries(reglas).find(([r])=>ruta===r||ruta.startsWith(r+'/'))?.[1];
 return !regla || (!!rol && Object.hasOwn(matriz,rol) && regla(rol));
}
export function buscarCuenta(correo:string,cuentas:Cuenta[]):Cuenta|null {
  const normal=correo.trim().toLowerCase();
  return cuentas.find(c=>c.correo.toLowerCase()===normal) ?? null;
}
const ACCIONES:Record<string,string>={ver:'Consultar sus procesos y movimientos',revisar:'Marcar novedades como revisadas',comentar:'Agregar comentarios',asignar:'Asignar responsables',exportar:'Descargar su cartera',cargar_procesos:'Cargar varios procesos',solicitar_baja:'Solicitar el retiro de un radicado',aprobar_baja:'Eliminar radicados de la cartera',consolidado:'Ver el consolidado del despacho',verificar_remitentes:'Consultar la verificación profesional',solicitudes_acceso:'Consultar solicitudes de acceso'};
export function capacidades(rol:string):string[] {
  return Object.keys((matriz as Record<string,Record<string,string>>)[rol]??{})
    .map(a=>ACCIONES[a]??a);
}
export function accionRetiro(rol:string):'eliminar'|'solicitar'|null {
  if(tienePermiso(rol,'aprobar_baja')) return 'eliminar';
  return tienePermiso(rol,'solicitar_baja')?'solicitar':null;
}
