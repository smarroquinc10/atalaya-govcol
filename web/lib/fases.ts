import { normalizarBusqueda } from "./radicado";
import { tipos } from "../data/fases-normativas.json";

interface FaseNormativa { id:string; nombre:string; orden:number; norma:string|null; duracion_tipica:string|null; senales:string[]; fase:string; por_verificar:boolean; aviso:string }
export const NORMATIVA: Record<string, FaseNormativa[]> = tipos;
export const PLANTILLAS: Record<string, string[]> = Object.fromEntries(Object.entries(NORMATIVA).map(([tipo,fases])=>[tipo,[...fases].sort((a,b)=>a.orden-b.orden).map(f=>f.fase)]));
export function normaFase(tipo: string, fase: string | null) { return NORMATIVA[tipo]?.find(f => f.fase === fase); }
export interface ActoFase { finTermino?: string | null; orden?: number | null; id?: string; fecha?: string | null; tipo?: string | null; anotacion?: string | null }
export interface Segmento { fase: string; inicio: string; fin: string; dias: number; actuacion?: string }
export interface Muestra { proceso: string; tipo: string; fase: string; dias: number }
export const AVISO_FASE = "Fase estimada por Atalaya a partir de las actuaciones; confirme en el expediente";
const TIPOS: [RegExp, string][] = [
  [/tutela/, 'tutela'], [/laboral|trabajo/, 'laboral'], [/ejecutiv/, 'ejecutivo'], [/contencioso|administrativ|consejo de estado/, 'contencioso'],
  [/familia/, 'familia'], [/penal|ley\s*906/, 'penal'], [/civil/, 'civil'],
];
export function inferirTipoProceso(clase?: string | null, despacho?: string | null): string | null {
  for (const dato of [clase, despacho]) {
    const texto = normalizarBusqueda(dato ?? '');
    const tipo = TIPOS.find(([patron]) => patron.test(texto));
    if (tipo) return tipo[1];
  }
  return null;
}
export function reconocer(tipo: string, texto: string): string | null {
  const normal = normalizarBusqueda(texto);
  if (/\b(?:no|niega|sin)\b/.test(normal)) return null;
  const candidatas = (NORMATIVA[tipo] ?? []).flatMap(f => f.senales.flatMap(p => { const m = normal.match(new RegExp('\\b(?:'+p+')\\b')); return m ? [{fase:f.fase, largo:m[0].length}] : []; }));
  return candidatas.sort((a,b) => b.largo-a.largo)[0]?.fase ?? (PLANTILLAS[tipo] ?? []).find(f => normalizarBusqueda(f) === normal) ?? null;
}
export function ordenarActos(actuaciones: ActoFase[]): ActoFase[] {
  return actuaciones.map((a,i)=>({a,i})).sort((x,y)=>(x.a.fecha??'').localeCompare(y.a.fecha??'') || (x.a.orden??x.i)-(y.a.orden??y.i) || x.i-y.i).map(({a})=>a);
}
export function faseActo(tipo:string,a:ActoFase):string|null {
  return reconocer(tipo,a.tipo??'') ?? reconocer(tipo,a.anotacion??'');
}
export function tipoDeProceso(clase:string|null|undefined,tipo:string,despacho:string|null|undefined,actuaciones:ActoFase[]) {
  const declarado=inferirTipoProceso(clase) ?? inferirTipoProceso(tipo);
  if(declarado)return {tipo:declarado,delDespacho:false};
  if(actuaciones.some(a=>/\b(?:tutela|impugnacion|desacato)\b/.test(normalizarBusqueda(`${a.tipo??''} ${a.anotacion??''}`))))return {tipo:'tutela',delDespacho:false};
  return {tipo:inferirTipoProceso(despacho)??'',delDespacho:!!inferirTipoProceso(despacho)};
}
export function estimarFase(tipo: string, actuaciones: ActoFase[], etapa?: string | null, hoy='9999-12-31'): string | null {
  tipo = inferirTipoProceso(tipo) ?? tipo;
  return (etapa ? reconocer(tipo,etapa) : null) ?? lineaTemporal(tipo,actuaciones,hoy).at(-1)?.fase ?? ordenarActos(actuaciones).filter(a=>!a.fecha).map(a=>faseActo(tipo,a)).filter(Boolean).at(-1) ?? null;
}
export function lineaTemporal(tipo: string, actuaciones: ActoFase[], hoy: string): Segmento[] {
  const hitos: Segmento[] = [];
  for (const a of ordenarActos(actuaciones)) {
    const fase = faseActo(tipo,a);
    if (fase && a.fecha && a.fecha <= hoy && hitos.at(-1)?.fase !== fase) hitos.push({fase,inicio:a.fecha,fin:hoy,dias:0,actuacion:a.id});
  }
  return hitos.map((h,i)=>{const fin = hitos[i+1]?.inicio ?? hoy; return {...h,fin,dias:Math.max(0,(Date.parse(fin)-Date.parse(h.inicio))/86400000)};});
}
export function estimarDuracion(muestras: Muestra[], tipo: string, fase: string) {
  const unicas = new Map(muestras.filter(m=>m.tipo===tipo && m.fase===fase && m.dias>=0).map(m=>[m.proceso,m.dias]));
  const valores = [...unicas.values()].sort((a,b)=>a-b); if(valores.length<5) return null;
  const percentil = (p:number) => {const i=(valores.length-1)*p; const bajo=Math.floor(i); return valores[bajo]+(valores[Math.min(bajo+1,valores.length-1)]-valores[bajo])*(i-bajo);};
  return {n:valores.length,p25:percentil(.25),mediana:percentil(.5),p75:percentil(.75)};
}
export function duracionCalendario(inicio:string,fin:string) {
  const a=new Date(`${inicio}T12:00:00Z`),b=new Date(`${fin}T12:00:00Z`);
  let meses=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();
  const ancla=new Date(a);ancla.setUTCMonth(a.getUTCMonth()+meses);
  if(ancla>b){meses--;ancla.setTime(a.getTime());ancla.setUTCMonth(a.getUTCMonth()+meses);}
  const dias=Math.round((b.getTime()-ancla.getTime())/86400000);
  return `${meses} ${meses===1?'mes':'meses'} y ${dias} ${dias===1?'día':'días'}`;
}

export function vencimientoFase(actuaciones:ActoFase[],inicio:string,siguiente?:string):string|undefined {
  return actuaciones.filter(a=>a.finTermino && a.fecha && a.fecha>=inicio && (!siguiente || a.fecha<siguiente))
    .sort((a,b)=>(b.fecha??'').localeCompare(a.fecha??''))[0]?.finTermino??undefined;
}

export function plazoFaseActual(tipo:string,actuaciones:ActoFase[],hoy:string):string|undefined {
  const ultima=lineaTemporal(tipo,actuaciones,hoy).at(-1);
  return ultima ? vencimientoFase(actuaciones,ultima.inicio) : undefined;
}
