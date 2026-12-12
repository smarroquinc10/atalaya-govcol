import { plantillas, reglas } from "../data/reglas-fases.json";
import { normalizarBusqueda } from "./radicado";

export const PLANTILLAS: Record<string, string[]> = plantillas;
const REGLAS: Record<string, string[]> = reglas;
export interface ActoFase { id?: string; fecha?: string | null; tipo?: string | null }
export interface Segmento { fase: string; inicio: string; fin: string; dias: number; actuacion?: string }
export interface Muestra { proceso: string; tipo: string; fase: string; dias: number }
export const AVISO_FASE = "Fase estimada a partir de las actuaciones; verifíquela en el expediente";
export function reconocer(tipo: string, texto: string): string | null {
  const normal = normalizarBusqueda(texto);
  return [...(PLANTILLAS[tipo] ?? [])].reverse().find(f => (REGLAS[f] ?? [normalizarBusqueda(f)]).some(p => normal.includes(p))) ?? null;
}
export function estimarFase(tipo: string, actuaciones: ActoFase[], etapa?: string | null): string | null {
  if (etapa) return reconocer(tipo, etapa);
  for (const a of [...actuaciones].sort((a,b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""))) {
    const fase = reconocer(tipo, a.tipo ?? ""); if (fase) return fase;
  }
  return null;
}
export function lineaTemporal(tipo: string, actuaciones: ActoFase[], hoy: string): Segmento[] {
  const hitos: Segmento[] = [];
  for (const a of [...actuaciones].sort((a,b)=>(a.fecha ?? "").localeCompare(b.fecha ?? ""))) {
    const fase = reconocer(tipo,a.tipo ?? "");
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
