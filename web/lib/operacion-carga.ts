import {claveCartera} from './cartera';
function leerIdentidad(){try{return localStorage.getItem(CLAVE_CUENTA);}catch{return null;}}
function claveDisponible(){try{return claveCartera()+'.cola';}catch{return 'atalaya.carga.sin-almacen';}}
import {CLAVE_CUENTA} from './cuentas';

/** La identidad se captura antes del primer await y se comprueba al recibir. */
export function crearOperacionCarga(signal:AbortSignal) {
 const identidad=leerIdentidad();
 const clave=claveDisponible();
 const token=tokenConsulta();
 function comprobar(){
  if(signal.aborted||leerIdentidad()!==identidad)throw new DOMException('La sesión cambió. La carga anterior se detuvo.','AbortError');
 }
 const pedir:typeof fetch=async(input,opciones)=>{
  comprobar();
  const headers=new Headers(opciones?.headers);headers.set('x-consulta-sesion',token);
  const respuesta=await fetch(input,{...opciones,headers,signal:AbortSignal.any([signal,...(opciones?.signal?[opciones.signal]:[])])});
  comprobar();return respuesta;
 };
 return {clave,comprobar,pedir,signal};
}

let ultimaIdentidad:string|null|undefined;
let ultimoToken='';
function tokenGuardado(identidad:string|null){
 try{
  const dato=JSON.parse(sessionStorage.getItem('atalaya.consulta.sesion')??'null');
  if(dato?.identidad===identidad && typeof dato.token==='string' && /^[a-f0-9-]{36}$/.test(dato.token))return dato.token as string;
 }catch{/* Si el almacenamiento no está disponible, se conserva el token en memoria. */}
 return null;
}
/** La sesión de la pestaña sobrevive a recargas; cambia con la cuenta activa. */
export function tokenConsulta(){
 const identidad=leerIdentidad();
 if(!ultimoToken||identidad!==ultimaIdentidad){
  ultimoToken=ultimaIdentidad===undefined?tokenGuardado(identidad)??crypto.randomUUID():crypto.randomUUID();
  ultimaIdentidad=identidad;
  try{sessionStorage.setItem('atalaya.consulta.sesion',JSON.stringify({identidad,token:ultimoToken}));}catch{/* La consulta sigue disponible sin almacenamiento. */}
 }
 return ultimoToken;
}
