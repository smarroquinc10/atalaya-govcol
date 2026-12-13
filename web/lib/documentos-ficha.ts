import {esFuenteSamai} from './fuentes';
import type {ActuacionConsulta} from './cartera';
import {oficial} from './seguridad-consulta';

export interface DocumentoPublicado {nombre:string;url:string;fecha?:string|null;sello?:ActuacionConsulta['sello'];avisoSello?:string}
export interface EstadoPublicado {url:string;titulo:string;numero?:string;avisoSello?:string;fechaEstado?:string|null;fechaPublicacion?:string|null;nota?:string;sello?:ActuacionConsulta['sello'];documentos:DocumentoPublicado[]}
export interface RespuestaDocumental {consultado?:string;estados?:EstadoPublicado[];documentos?:DocumentoPublicado[];mensaje?:string;parcial?:boolean;avisoSello?:string}
export interface PedidoDocumental {radicado:string;despacho:string;fechas:string[];url?:string}
export const esEstado=(a:ActuacionConsulta)=>/fijaci[oó]n(?: en| de)? estado/i.test(a.tipo??'');
function fechasDocumentales(a:ActuacionConsulta) {
 return [...new Set([a.fecha,a.fechaEvento].filter((f):f is string=>!!f).map(f=>f.slice(0,10)))];
}
export function despachoDocumental(codigo:string|null|undefined) {
 return /^\d{12}$/.test(codigo??'')?codigo!:'';
}
export function pedidoDocumental(a:ActuacionConsulta,radicado:string,fuente=''):PedidoDocumental|null {
 const samai=esFuenteSamai(a.fuente??fuente);
 const despacho=despachoDocumental(a.codigoDespacho);
 if(samai)return a.documentosUrl?{radicado,despacho,fechas:[],url:a.documentosUrl}:null;
 const fechas=fechasDocumentales(a);
 if(!despacho||!esEstado(a)||!fechas.length)return null;
 return {radicado,despacho,fechas};
}
export function planDocumentos(actos:ActuacionConsulta[],radicado:string,fuente:string) {
 const pedidos=[...actos].sort((a,b)=>(b.fecha??'').localeCompare(a.fecha??''))
  .map(a=>pedidoDocumental(a,radicado,a.fuente??fuente)).filter((p):p is PedidoDocumental=>p!==null);
 return [...new Map(pedidos.map(p=>[claveDocumental(p),p])).values()].slice(0,3);
}
type Almacen=Pick<Storage,'getItem'|'setItem'>;
function validarRespuesta(valor:unknown):RespuestaDocumental {
 if(!valor||typeof valor!=='object')throw Error('La fuente devolvió una respuesta que no pudimos leer.');
 const r=valor as RespuestaDocumental;
 const documentos=(ds:DocumentoPublicado[])=>Array.isArray(ds)&&ds.every(d=>typeof d.nombre==='string'&&typeof d.url==='string'&&oficial(d.url));
 if(r.estados!==undefined) {
  if(!Array.isArray(r.estados)||!r.estados.every(e=>documentos(e.documentos)))throw Error('No se pudo leer el listado oficial.');
 } else if(!r.documentos||!documentos(r.documentos))throw Error('No se pudo leer el listado oficial.');
 return r;
}
export const VIGENCIA_DOCUMENTOS=15*60*1000;
type EntradaCache={datos:RespuestaDocumental;guardado:number};
function vigente(entrada:EntradaCache|undefined,ahora:number) {
 return entrada && ahora>=entrada.guardado && ahora-entrada.guardado<VIGENCIA_DOCUMENTOS;
}
function leerCache(almacen:()=>Almacen|undefined,clave:string,ahora:number) {
 try {
  const texto=almacen()?.getItem(clave);const entrada:EntradaCache|undefined=texto?JSON.parse(texto):undefined;
  if(!vigente(entrada,ahora))return undefined;
  const datos=validarRespuesta(entrada!.datos);return datos.parcial?undefined:entrada;
 }catch{return undefined;}
}
export function crearConsultaDocumental(fetcher:typeof fetch=fetch,almacen:()=>Almacen|undefined=()=>undefined,reloj=Date.now) {
 let cola:Promise<unknown>=Promise.resolve();let cupoHasta=0;
 const pendientes=new Map<string,Promise<RespuestaDocumental>>();
 const memoria=new Map<string,EntradaCache>();
 return (ruta:string,cuerpo:Record<string,string>,actualizar=false):Promise<RespuestaDocumental>=>{
  const clave='atalaya.documentos.v2.'+JSON.stringify([ruta,cuerpo.radicado,cuerpo.despacho,cuerpo.fecha,cuerpo.url]);
  const previa=pendientes.get(clave);if(previa)return previa;
  const tarea=cola.catch(()=>{}).then(async()=>{
   const cache=memoria.get(clave)??leerCache(almacen,clave,reloj());
   if(!actualizar&&vigente(cache,reloj()))return cache!.datos;
   if(reloj()<cupoHasta)throw Error('Se alcanzó el cupo de consultas. Puede abrir la fuente oficial.');
   const r=await fetcher(ruta,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cuerpo),signal:AbortSignal.timeout(60000)}).catch(()=>{throw Error('El portal no respondió. Puede consultar los documentos en la fuente oficial.');});
   if(r.status===429){cupoHasta=reloj()+60000;throw Error('Se alcanzó el cupo de consultas. Puede abrir la fuente oficial.');}
   if(!r.ok)throw Error('El portal no respondió. Puede consultar los documentos en la fuente oficial.');
   const datos={...validarRespuesta(await r.json().catch(()=>null)),consultado:new Date(reloj()).toISOString()};
   const entrada={datos,guardado:reloj()};
   // Solo metadatos y enlaces públicos; nunca se descargan los archivos.
   if(!datos.parcial&&((datos.estados?.length??0)+(datos.documentos?.length??0)>0)) {
    memoria.set(clave,entrada);
    try{almacen()?.setItem(clave,JSON.stringify(entrada));}catch{/* La consulta funciona sin almacenamiento. */}
   } else {
    memoria.delete(clave);
    try{almacen()?.setItem(clave,'null');}catch{/* Sin almacenamiento. */}
   }
   return datos;
  });
  pendientes.set(clave,tarea);cola=tarea;
  void tarea.then(()=>pendientes.delete(clave),()=>pendientes.delete(clave));
  return tarea;
 };
}
export const consultaDocumental=crearConsultaDocumental((...args)=>fetch(...args),()=>typeof sessionStorage==='undefined'?undefined:sessionStorage);
export interface VistaDocumental {ocupado:boolean;datos:RespuestaDocumental[];mensaje:string;consultado:boolean;consultadoEn?:number}
export const SIN_DOCUMENTOS:VistaDocumental={ocupado:false,datos:[],mensaje:'',consultado:false};
const vistas=new Map<string,VistaDocumental>();const oyentes=new Set<()=>void>();
export const claveDocumental=(p:PedidoDocumental)=>JSON.stringify(p.url?[p.radicado,p.url]:[p.radicado,p.despacho,p.fechas]);
export const verDocumentos=(clave:string)=>vistas.get(clave)??SIN_DOCUMENTOS;
export function escucharDocumentos(fn:()=>void){oyentes.add(fn);return()=>{oyentes.delete(fn);};}
function publicar(clave:string,vista:VistaDocumental){vistas.set(clave,vista);oyentes.forEach(fn=>fn());}
export async function cargarDocumentos(p:PedidoDocumental,actualizar=false) {
 const clave=claveDocumental(p);const previa=verDocumentos(clave);if(previa.ocupado||(!actualizar&&previa.consultado&&Date.now()-(previa.consultadoEn??0)<VIGENCIA_DOCUMENTOS))return;
 publicar(clave,{...SIN_DOCUMENTOS,ocupado:true,mensaje:'Consultando documentos en la fuente oficial…'});
 const datos:RespuestaDocumental[]=[];const avisos:string[]=[];
 const cuerpos=p.url?[{url:p.url,radicado:p.radicado}]:p.fechas.map(fecha=>({fecha,despacho:p.despacho,radicado:p.radicado}));
 for(const cuerpo of cuerpos) {
  try{datos.push(await consultaDocumental(p.url?'/api/documentos-samai':'/api/publicaciones',cuerpo,actualizar));}
  catch(e){avisos.push(e instanceof Error?e.message:'El portal no respondió. Abra la fuente oficial.');}
 }
 publicar(clave,{ocupado:false,datos,mensaje:[...new Set(avisos)].join(' '),consultadoEn:Math.min(Date.now(),...datos.map(d=>Date.parse(d.consultado??'')).filter(Number.isFinite)),consultado:avisos.length===0&&!datos.some(d=>d.parcial)});
}
