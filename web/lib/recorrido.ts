import {activarCuenta,cerrarSesion,cuentaDemo,type Rol} from './cuentas';
import {USUARIOS_DEMO,procesosDemo,sembrarEntidad} from './demo-cuentas';
import {CLAVE_CARTERA,parsearCartera} from './cartera';
import {claveEntidad} from './entidades';
import {rutaInicial} from './acceso';

export const PERFILES_RECORRIDO = [
 {rol:'ciudadano',nombre:'Ciudadano',id:null},
 {rol:'abogado',nombre:'Abogado',id:'abogado-ejemplo'},
 {rol:'entidad_admin',nombre:'Entidad',id:'entidad-ejemplo'},
 {rol:'despacho_judicial',nombre:'Juzgado (Rama Judicial)',id:'despacho-ejemplo'},
] as const;
export type PerfilRecorrido=Rol|'ciudadano';
const clave=(id:string)=>`${CLAVE_CARTERA}.demo.${id}`;

function completarCartera(id:string){
 const anterior=localStorage.getItem(clave(id));
 const guardados=parsearCartera(anterior??'[]');
 const faltantes=procesosDemo(id).filter(p=>!guardados.some(g=>g.radicado===p.radicado));
 if(faltantes.length)localStorage.setItem(clave(id),JSON.stringify([...guardados,...faltantes]));
}
const VERSION_RECORRIDO='atalaya.recorrido.sembrado.v2';
export function asegurarRecorrido(){
 sembrarEntidad();
 if(localStorage.getItem(VERSION_RECORRIDO))return;
 for(const id of ['abogado-ejemplo','despacho-ejemplo'])completarCartera(id);
 localStorage.setItem(VERSION_RECORRIDO,'1');
 window.dispatchEvent(new Event('atalaya-cartera'));
}
export function cambiarPerfilRecorrido(rol:PerfilRecorrido):string{
 const perfil=PERFILES_RECORRIDO.find(p=>p.rol===rol);
 if(!perfil)throw Error('Elija un perfil del recorrido.');
 asegurarRecorrido();
 if(!perfil.id){cerrarSesion();return '/consulta';}
 activarCuenta(USUARIOS_DEMO.find(c=>c.id===perfil.id)!);
 return rutaInicial(rol);
}
export function reiniciarRecorrido(){
 const privadas=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));
 for(const k of privadas){
  if(k?.startsWith('atalaya.entidades.v2.recorrido.')&&k.endsWith('.entidad-ejemplo'))localStorage.removeItem(k);
  if(k?.startsWith('atalaya.')&&USUARIOS_DEMO.some(c=>k.endsWith(`.demo.cuenta.${c.id}`)))localStorage.removeItem(k);
 }
 for(const c of USUARIOS_DEMO){
  localStorage.removeItem(clave(c.id));
  localStorage.removeItem(clave(c.id)+'.cola');
  localStorage.removeItem(claveEntidad(c,'entidad-ejemplo'));
  localStorage.removeItem(claveEntidad(c,'indice'));
  localStorage.removeItem(claveEntidad(c,'sembrado.v1'));
  localStorage.removeItem(`atalaya.bienvenida.v2.${c.id}`);
 }
 localStorage.removeItem(VERSION_RECORRIDO);
 const actual=cuentaDemo();
 if(actual?.ficticio&&USUARIOS_DEMO.some(c=>c.id===actual.id))cerrarSesion();
 asegurarRecorrido();
 return '/consulta';
}
