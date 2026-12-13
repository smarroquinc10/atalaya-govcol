import * as catalogo from '../data/casos-reales.json';
import {activarCuenta,cuentasLocales,cuentaDemo,type Cuenta} from './cuentas';
import {buscarCuenta} from './acceso';
import {claveCartera,novedadesResultado,type ResultadoConsulta} from './cartera';
import {AVISO_ENTIDAD,leerEntidades,guardarEntidad,crearEstadoEntidad,cambiarDependencia,asignarAbogado,asignarProceso} from './entidades';
export const USUARIOS_DEMO:(Cuenta&{descripcion:string})[]=[
 {id:'entidad-ejemplo',nombre:'Entidad pública de ejemplo',organizacion:'Entidad pública de ejemplo',organizacionId:'entidad-ejemplo',correo:'entidad@example.com',rol:'entidad_admin',perfiles:['entidad_admin'],autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'entidad-abogado-1',nombre:'Abogado de ejemplo de Dirección Jurídica',correo:'juridica@example.com',rol:'abogado',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'entidad-abogado-2',nombre:'Abogado de ejemplo de Seccional Caldas',correo:'caldas@example.com',rol:'abogado',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'abogado-ejemplo',nombre:'Cuenta de ejemplo Abogado',correo:'abogado1@example.com',rol:'abogado',perfiles:['abogado'],autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:'Procesos públicos; no acredita representación en ellos.'},
 {id:'despacho-ejemplo',nombre:'Cuenta de ejemplo Juzgado (Rama Judicial)',correo:'despacho@example.com',rol:'despacho_judicial',perfiles:['despacho_judicial'],codigoDespacho:'170013103005',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:'Juzgado 005 Civil del Circuito de Manizales. No acredita identidad del despacho.'}
];
export function procesosDemo(id:string){
 const despacho=id==='despacho-ejemplo';
 return catalogo.casos.filter(c=>!despacho||c.codigoDespacho==='170013103005').map(c=>{
 const resultado:ResultadoConsulta=c.resultado??{ok:false,pendiente:true,radicado:c.radicado,fuente:c.radicado.slice(5,7)==='33'?'SAMAI':'CPNU',mensaje:'Pendiente de consulta en vivo'};
 return {radicado:c.radicado,datos:{origen:despacho?'despacho':'registrado','tipo de proceso':c.codigoDespacho==='170013103005'?'civil':'otro'},resultado,novedades:novedadesResultado(resultado).map(n=>({...n,revisada:true}))};
 });
}
function sembrarCuenta(cuenta:Cuenta){
 if(cuenta.id.startsWith('entidad-')){sembrarEntidad();return;}
 if(!USUARIOS_DEMO.some(c=>c.id===cuenta.id)||localStorage.getItem(claveCartera())!==null)return;
 localStorage.setItem(claveCartera(),JSON.stringify(procesosDemo(cuenta.id)));
 window.dispatchEvent(new Event('atalaya-cartera'));
}
function sembrarEntidad(){
 const cuenta=USUARIOS_DEMO.find(c=>c.id==='entidad-ejemplo')!;
 if(leerEntidades().some(e=>e.id===cuenta.organizacionId))return;
 let estado=crearEstadoEntidad(cuenta);
 const dependencias=[['juridica','Dirección Jurídica','juridica@example.com'],['caldas','Seccional Caldas','caldas@example.com']];
 for(const [id,nombre,correo] of dependencias){estado=cambiarDependencia(estado,cuenta,id,nombre);estado=asignarAbogado(estado,cuenta,id,correo);}
 procesosDemo(cuenta.id).forEach((proceso,i)=>{const [id,,correo]=dependencias[i%2];estado=asignarProceso(estado,cuenta,id,correo,proceso);});
 guardarEntidad(estado,cuenta);
}
export function iniciarCuenta(cuenta:Cuenta):string{
 activarCuenta(cuenta);sembrarCuenta(cuenta);
 return '/seleccionar-perfil';
}
export function entrarDemo(id:string){const cuenta=USUARIOS_DEMO.find(u=>u.id===id);if(!cuenta)throw Error('Cuenta de ejemplo desconocida.');window.location.assign(iniciarCuenta(cuenta));}
export function ingresarCorreo(correo:string):string{
 const actual=cuentaDemo();const cuenta=buscarCuenta(correo,[...cuentasLocales(),...(actual?[actual]:[]),...USUARIOS_DEMO]);
 if(!cuenta)throw Error('No encontramos este correo. Cree una cuenta o use una cuenta de ejemplo.');
 return iniciarCuenta(cuenta);
}
