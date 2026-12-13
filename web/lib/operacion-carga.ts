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
/** Token en memoria por sesión de navegador; cambia con la cuenta activa. */
export function tokenConsulta(){
 const identidad=leerIdentidad();
 if(!ultimoToken||identidad!==ultimaIdentidad){ultimaIdentidad=identidad;ultimoToken=crypto.randomUUID();}
 return ultimoToken;
}
