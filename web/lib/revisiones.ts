import type { NovedadLocal } from "./cartera";
export interface EventoRevision { novedad:string; autor:string; fecha:string; vista:string; accion:'revisar'|'deshacer'|'historica'; anterior:boolean; huella?:string }
export function revisarLote(novedades:NovedadLocal[], ids:string[], autor:string, vista:string, fecha:string) {
  const seleccion=new Set(ids); const bitacora:EventoRevision[]=[];
  const resultado=novedades.map(n=>{
    if(!seleccion.has(n.id) || n.revisada) return n;
    bitacora.push({novedad:n.id,autor,fecha,vista,accion:'revisar',anterior:!!n.revisada,huella:n.huella});
    return {...n,revisada:true};
  });
  return {novedades:resultado,bitacora};
}
export function deshacerLote(novedades:NovedadLocal[], eventos:EventoRevision[], autor:string, fecha:string) {
  const cambios=new Map(eventos.map(e=>[e.novedad,e])); const bitacora:EventoRevision[]=[];
  const resultado=novedades.map(n=>{
    const e=cambios.get(n.id); if(!e || e.huella!==n.huella) return n;
    bitacora.push({...e,autor,fecha,accion:'deshacer',anterior:!!n.revisada}); return {...n,revisada:e.anterior};
  });
  return {novedades:resultado,bitacora};
}
export function lineaBase(novedades:NovedadLocal[], hoy:string, autor:string) {
  const ids=novedades.filter(n=>/^\d{4}-\d{2}-\d{2}$/.test(n.fecha) && n.fecha<hoy).map(n=>n.id);
  const resultado=revisarLote(novedades,ids,autor,'importacion',new Date().toISOString());
  return {...resultado,bitacora:resultado.bitacora.map(e=>({...e,accion:'historica' as const}))};
}
