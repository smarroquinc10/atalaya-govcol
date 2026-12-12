import * as matriz from '../data/permisos.json';
const PUBLICOS=['radicado','partes','actuaciones','despacho','ciudad','departamento','tipo','clase','etapa','ponente','enlace','fechaRadicacion','ultimaActuacion','totalActuaciones','audiencias'];
export interface PerfilFeed { bloques:string[]; privados:string[]; rutaInicial:string }
const profesional:PerfilFeed={bloques:['hoy','procesos','revision','resumen','terminos'],privados:['notas','bitacora','terminos','responsable'],rutaInicial:'/bandeja'};
export const PERFILES_FEED:Record<string,PerfilFeed>=Object.fromEntries(Object.keys(matriz).map(rol=>[rol,profesional]));
PERFILES_FEED.ciudadano={bloques:['consulta','mis_procesos','que_sigue','glosario'],privados:[],rutaInicial:'/consulta'};
PERFILES_FEED.despacho_judicial={bloques:['audiencias','verificador','publicaciones','expedientes','resumen_publico'],privados:[],rutaInicial:'/despacho'};
PERFILES_FEED.cliente_invitado={bloques:['hoy','procesos'],privados:[],rutaInicial:'/bandeja'};
PERFILES_FEED.auditor={bloques:['hoy','procesos','resumen','bitacora'],privados:['bitacora'],rutaInicial:'/bandeja'};
PERFILES_FEED.secretario_tecnico={bloques:['hoy','procesos','resumen'],privados:[],rutaInicial:'/bandeja'};
/** El llamador debe autorizar primero el proceso; esta proyección no concede alcance. */
export function proyectarProceso(rol:string,proceso:Record<string,unknown>) {
  if(proceso.reservado===true) return {reservado:true};
  const campos=new Set([...PUBLICOS,...(PERFILES_FEED[rol]?.privados??[])]);
  return Object.fromEntries(Object.entries(proceso).filter(([campo])=>campos.has(campo)));
}
