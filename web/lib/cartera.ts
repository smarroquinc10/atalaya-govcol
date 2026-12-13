import { revisarLote, deshacerLote, type EventoRevision } from './revisiones';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { permite, cuentaDemo } from './cuentas';
import {procesosEntidad,guardarProcesosEntidad} from './entidades';
export interface Anexo { nombre: string; url: string; fecha?: string | null; lectura?: string }
export interface ActuacionConsulta {
  fechaEvento?:string|null; tipoEvento?:string|null; fuente?:string; consultado?:string; enlace?:string;
  sello?: {huella:string;capturado:string;anterior:string|null;fuente:string;url:string;version:string;contenido:string};
  decisiones?: {idExterno?:string|null;tipo:string|null;fecha:string|null}[]; vinculoEstimado?:boolean;
  codigoDespacho?: string | null; documentos?: number | null;
  idExterno?: string | null; anotacion?: string | null;
  orden: number | null; fecha: string | null; tipo: string | null;
  inicioTermino?: string | null; finTermino?: string | null; registrada?: string | null;
  conDocumentos: boolean; anexos?: Anexo[]; documentosUrl?: string | null;
}
export interface ResultadoConsulta {
  codigoDespacho?:string|null;
  cupoAgotado?:boolean;
  avisoSello?: string;
  tipo?: string | null; clase?: string | null; subclase?: string | null; ubicacion?: string | null; departamento?: string | null;
  parcial?: boolean; ultimoIntento?: string; ultimaConsultaExitosa?: string;
  fechaRadicacion?: string | null;
  demostracion?: boolean;
  reservado?: boolean; partes?: { rol: string | null; nombre: string | null }[]; etapa?: string | null;
  ok: boolean; mensaje?: string; pendiente?: boolean; encontrado?: boolean; radicado?: string;
  consultado?: string; fuente?: string; enlace?: string | null; despacho?: string | null;
  ultimaActuacion?: string | null; totalActuaciones?: number; actuaciones?: ActuacionConsulta[];
}
export interface NovedadLocal {
  fechaEvento?:string|null;tipoEvento?:string|null;
  decisiones?: ActuacionConsulta['decisiones'];
  sello?: ActuacionConsulta['sello'];
  codigoDespacho?: string | null; documentos?: number | null;
  demostracion?: boolean;
  consultado?: string;
  revisada?: boolean;
  anotacion?: string | null; huella?: string; estadoPublicacion?: "publicada" | "corregida" | "ya_no_publicada";
  historial?: { fecha: string; tipo: string; anotacion?: string | null; huella?: string }[];
  id: string; tipo: string; fecha: string; fuente: string; enlace: string; anexos: Anexo[];
  conDocumentos: boolean; leida: boolean; lectura?: string; documentosUrl?: string | null;
}
export interface ProcesoLocal {
  origenEntidad?:string;
  historialDespachos?: {nombre:string;observado:string}[];
  bitacora?: import('./revisiones').EventoRevision[];
  radicado: string; datos: Record<string, string>; resultado?: ResultadoConsulta; novedades: NovedadLocal[];
}
export const CLAVE_CARTERA = "atalaya.cartera.v1";
export function claveCartera() {
  const cuenta = cuentaDemo();
  return cuenta?.id ? `${CLAVE_CARTERA}.${cuenta.ficticio?'demo':'cuenta'}.${cuenta.id}` : CLAVE_CARTERA;
}
export const PORTAL_CPNU = "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion";
export const PORTAL_PUBLICACIONES = "https://publicacionesprocesales.ramajudicial.gov.co/";

export function urlSegura(v: unknown): v is string {
  if (typeof v !== "string") return false;
  if (/^\/demo\/anexos\/proceso-\d+\.pdf$/.test(v)) return true;
  try { const u = new URL(v); return u.protocol === "https:" && !u.username && !u.password; } catch { return false; }
}

export function estadoResultado(r?: ResultadoConsulta): string {
  if (r?.parcial) return `Consulta parcial / ${r.fuente?.includes('SAMAI') ? 'SAMAI' : 'La fuente'} no respondió por completo`;
  if (r?.reservado) return 'Reservado en la fuente oficial';
  if (!r || r.pendiente) return r?.mensaje || "Pendiente";
  if (!r.ok) return "Fuente no disponible para la consulta";
  return r.encontrado ? "Encontrado" : "Radicado no encontrado en esta fuente";
}

export function novedadesResultado(r: ResultadoConsulta): NovedadLocal[] {
  if (r.reservado) return [];
  return (r.actuaciones ?? []).map((a, i) => ({
    fechaEvento:a.fechaEvento,tipoEvento:a.tipoEvento,decisiones:a.decisiones, sello:a.sello, codigoDespacho:a.codigoDespacho, documentos:a.documentos,
    id: JSON.stringify([r.fuente, a.idExterno ?? a.orden ?? `sin-id:${i}`]), tipo: a.tipo ?? "Actuación", fecha: a.fecha ?? "Fecha no publicada",
    demostracion: r.demostracion, consultado: r.consultado, anotacion: a.anotacion, huella: bytesToHex(sha256(new TextEncoder().encode(JSON.stringify([a.fecha, a.tipo, a.anotacion, a.anexos, a.documentosUrl])))), estadoPublicacion: "publicada",
    fuente: r.fuente ?? "Fuente no indicada", enlace: urlSegura(r.enlace) ? r.enlace : PORTAL_CPNU,
    anexos: (a.anexos ?? []).filter(a => urlSegura(a.url)), conDocumentos: a.conDocumentos, leida: false,
    documentosUrl: urlSegura(a.documentosUrl) ? a.documentosUrl : null,
  }));
}

export function unirNovedades(previas: NovedadLocal[], nuevas: NovedadLocal[]): NovedadLocal[] {
  const mapa = new Map(previas.map(n => [n.id, n]));
  for (const nueva of nuevas) {
    const previa = mapa.get(nueva.id);
    const anexos = new Map((previa?.anexos ?? []).map(a => [a.url, a]));
    const cambio = nueva.anexos.some(a => !anexos.has(a.url));
    nueva.anexos.forEach(a => anexos.set(a.url, a));
    const corregida = !!previa?.huella && previa.huella !== nueva.huella;
    const reaparece=previa?.estadoPublicacion==='ya_no_publicada';
    const historial = [...(previa?.historial ?? [])];
    if (corregida && previa) historial.push({ fecha: previa.fecha, tipo: previa.tipo, anotacion: previa.anotacion, huella: previa.huella });
    mapa.set(nueva.id, { ...nueva, historial, revisada: previa ? previa.revisada && !cambio && !corregida && !reaparece : nueva.revisada, estadoPublicacion: corregida ? "corregida" : reaparece ? 'publicada' : previa?.estadoPublicacion ?? nueva.estadoPublicacion, anexos: [...anexos.values()], leida: previa ? previa.leida && !cambio && !corregida && !reaparece : false });
  }
  return [...mapa.values()];
}

export function unirCartera(previa: ProcesoLocal[], entradas: ProcesoLocal[]): ProcesoLocal[] {
  const clave=(p:ProcesoLocal)=>JSON.stringify([p.origenEntidad??null,p.radicado]);
  const mapa = new Map(previa.map(p => [clave(p), p]));
  for (const p of entradas) {
    const anterior = mapa.get(clave(p));
    const novedades=unirNovedades(anterior?.novedades??[],p.novedades);
    const r=p.resultado;
    const completa=r?.ok && !r.parcial && r.encontrado && r.totalActuaciones === r.actuaciones?.length;
    const recibidas=new Set(p.novedades.map(n=>n.id));
    const bitacora=[...new Map([...(anterior?.bitacora??[]),...(p.bitacora??[])].map(e=>[JSON.stringify(e),e])).values()];
    const resultado = r ? {...r,ultimaConsultaExitosa:r.ultimaConsultaExitosa ?? (r.fuente===anterior?.resultado?.fuente?anterior?.resultado?.ultimaConsultaExitosa:undefined)} : anterior?.resultado;
    mapa.set(clave(p), { ...anterior, ...p, bitacora, historialDespachos:historialDespachos(anterior,p), resultado, novedades: completa?novedades.map(n=>n.fuente===r.fuente&&!recibidas.has(n.id)&&n.estadoPublicacion!=='ya_no_publicada'?{...n,estadoPublicacion:'ya_no_publicada',revisada:false}:n):novedades });
  }
  return [...mapa.values()];
}

function historialDespachos(anterior:ProcesoLocal|undefined,nuevo:ProcesoLocal) {
  const historia=[...(anterior?.historialDespachos??[])];
  for(const p of [anterior,nuevo]) {
    const nombre=p?.resultado?.despacho;
    if(nombre && historia.at(-1)?.nombre!==nombre)historia.push({nombre,observado:p?.resultado?.consultado??p?.resultado?.ultimaConsultaExitosa??''});
  }
  return historia;
}

function esNovedad(v: unknown): v is NovedadLocal {
  if (!v || typeof v !== "object") return false;
  const n = v as NovedadLocal;
  return [n.id, n.tipo, n.fecha, n.fuente].every(x => typeof x === "string") && urlSegura(n.enlace) && typeof n.leida === "boolean" && Array.isArray(n.anexos) && n.anexos.every(a => a && typeof a.nombre === "string" && urlSegura(a.url));
}
function esProceso(v: unknown): v is ProcesoLocal {
  if (!v || typeof v !== "object") return false;
  const p = v as ProcesoLocal;
  return /^\d{23}$/.test(p.radicado) && p.datos !== null && typeof p.datos === "object" && Object.values(p.datos).every(v => typeof v === "string") && Array.isArray(p.novedades) && p.novedades.every(esNovedad);
}
export function parsearCartera(texto: string): ProcesoLocal[] {
  const valor: unknown = JSON.parse(texto);
  if (!Array.isArray(valor) || !valor.every(esProceso)) throw new Error("No se pudo leer la cartera guardada. No se sobrescribieron sus datos.");
  return valor.filter(p=>!p.resultado?.reservado);
}
export function estadoCartera(){
 const propios=parsearCartera(localStorage.getItem(claveCartera())??'[]');
 try {
  const personales=new Set(propios.map(p=>p.radicado));
  return {procesos:[...propios,...procesosEntidad(cuentaDemo()).filter(p=>!personales.has(p.radicado))],error:''};
 }catch{return {procesos:propios,error:'No se pudieron leer las asignaciones de entidad. Su cartera personal sigue disponible; los datos dañados no se sobrescribieron.'};}
}
export function textoCartera():string {return JSON.stringify(estadoCartera().procesos);}
export function leerCartera(): ProcesoLocal[] {return parsearCartera(textoCartera());}
function persistirCartera(cartera:ProcesoLocal[]){
 const c=cuentaDemo();
 const privados=cartera.filter(p=>!p.origenEntidad);
 localStorage.setItem(claveCartera(),JSON.stringify(privados));
 if(c)guardarProcesosEntidad(c,cartera.filter(p=>!!p.origenEntidad));
}

export function guardarCartera(entradas: ProcesoLocal[]) {
  exigirEscritura();
  const cartera = unirCartera(leerCartera(), entradas);
  persistirCartera(cartera);
  window.dispatchEvent(new Event("atalaya-cartera"));
}

export function marcarLeida(radicado: string, id: string) {
  exigirEscritura();
  const cartera = leerCartera().map(p => p.radicado !== radicado ? p : { ...p, novedades: p.novedades.map(n => n.id === id ? { ...n, leida: true } : n) });
  persistirCartera(cartera);
  window.dispatchEvent(new Event("atalaya-cartera"));
}

function exigirEscritura() {if(!cuentaDemo()) throw new Error('Inicie sesión para guardar en su cartera.');}

export function revisarSeleccion(seleccion:Record<string,string[]>, deshacer?:Record<string,EventoRevision[]>) {
  const cuenta=JSON.parse(localStorage.getItem('atalaya.demo.cuenta')??'null');
  if(cuenta && !permite(cuenta.rol,'revisar',{propio:true,asignado:true,misma_organizacion:true})) throw new Error('Su rol no permite marcar revisiones.');
  const autor=cuenta?.id??'demostracion';
  const fecha=new Date().toISOString(); const eventos:Record<string,EventoRevision[]>={};
  const cartera=leerCartera().map(p=>{
    if(!seleccion[p.radicado]) return p;
    const cambio=deshacer?deshacerLote(p.novedades,deshacer[p.radicado]??[],autor,fecha):revisarLote(p.novedades,seleccion[p.radicado],autor,'bandeja',fecha);
    eventos[p.radicado]=cambio.bitacora;
    return {...p,novedades:cambio.novedades,bitacora:[...(p.bitacora??[]),...cambio.bitacora]};
  });
  persistirCartera(cartera);window.dispatchEvent(new Event('atalaya-cartera'));return eventos;
}
