import type { ProcesoLocal } from './cartera';
import { inferirTipoProceso, duracionCalendario, estimarFase, normaFase } from './fases';
import { estado } from './terminos';

function fechas(p:ProcesoLocal,hoy:string) {
  const demostracion=p.resultado?.demostracion;
  return {inicio:p.resultado?.fechaRadicacion??p.datos['fecha de inicio'],
    fin:demostracion?p.datos['fin estimado']:undefined,
    corte:demostracion?p.resultado?.consultado?.slice(0,10)??hoy:hoy};
}
function duracion(inicio:string|undefined,corte:string,cierre:string|undefined) {
  return inicio?duracionCalendario(inicio,cierre||corte):null;
}
export function resumenProceso(p:ProcesoLocal,hoy:string) {
  const tipo=inferirTipoProceso(p.resultado?.clase ?? p.resultado?.tipo) ?? inferirTipoProceso(p.datos['tipo de proceso'],p.resultado?.despacho) ?? '';
  const actos=p.resultado?.actuaciones??[];
  const fase=estimarFase(tipo,actos,p.resultado?.etapa);
  const {inicio,fin,corte}=fechas(p,hoy);
  const termino=[...actos].reverse().find(a=>a.finTermino);
  return {fase,inicio,fin,norma:normaFase(tipo,fase),duracion:duracion(inicio,corte,p.datos['fecha de cierre']),
    vencimiento:termino?.finTermino,tono:termino?.finTermino?estado(termino.finTermino,corte,true):'gris' as const};
}
