import {catalogo} from './catalogo';
import {activarCuenta,cuentasLocales,cuentaDemo,type Cuenta} from './cuentas';
import {buscarCuenta} from './acceso';
import {claveCartera,novedadesResultado,type ResultadoConsulta} from './cartera';
import {AVISO_ENTIDAD,claveEntidad,leerEntidades,guardarEntidad,crearEstadoEntidad,cambiarDependencia,asignarAbogado,asignarProceso,type EstadoEntidad} from './entidades';
export const USUARIOS_DEMO:(Cuenta&{descripcion:string})[]=[
 {id:'entidad-ejemplo',nombre:'Entidad pública de ejemplo',organizacion:'Entidad pública de ejemplo',organizacionId:'entidad-ejemplo',correo:'entidad@example.com',rol:'entidad_admin',perfiles:['entidad_admin'],autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'entidad-abogado-1',nombre:'Abogado de ejemplo de Dirección Jurídica',correo:'juridica@example.com',rol:'abogado',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'entidad-abogado-2',nombre:'Abogado de ejemplo de Seccional Caldas',correo:'caldas@example.com',rol:'abogado',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'entidad-abogado-3',nombre:'Segundo abogado de Dirección Jurídica',correo:'juridica2@example.com',rol:'abogado',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'entidad-abogado-4',nombre:'Segundo abogado de Seccional Caldas',correo:'caldas2@example.com',rol:'abogado',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:AVISO_ENTIDAD},
 {id:'abogado-ejemplo',nombre:'Cuenta de ejemplo Abogado',correo:'abogado1@example.com',rol:'abogado',perfiles:['abogado'],autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:'Procesos públicos; no acredita representación en ellos.'},
 {id:'despacho-ejemplo',nombre:'Cuenta de ejemplo Juzgado (Rama Judicial)',correo:'despacho@example.com',rol:'despacho_judicial',perfiles:['despacho_judicial'],codigoDespacho:'170013103005',autorizadoEn:'2026-12-12T00:00:00Z',ficticio:true,descripcion:'Juzgado 005 Civil del Circuito de Manizales. No acredita identidad del despacho.'}
];
export function procesosDemo(id:string){
 const despacho=id==='despacho-ejemplo';
 return catalogo.casos.filter(c=>!despacho||c.codigoDespacho==='170013103005').map(c=>{
 const resultado:ResultadoConsulta=c.resultado?{...c.resultado,codigoDespacho:c.codigoDespacho,ultimaConsultaExitosa:c.resultado.ok?c.resultado.consultado:undefined}:{ok:false,pendiente:true,radicado:c.radicado,fuente:c.radicado.slice(5,7)==='33'?'SAMAI':'CPNU',mensaje:'Pendiente de consulta en vivo'};
 return {radicado:c.radicado,datos:{origen:despacho?'despacho':'registrado','tipo de proceso':c.codigoDespacho==='170013103005'?'civil':'otro'},resultado,novedades:novedadesResultado(resultado).map(n=>({...n,revisada:true}))};
 });
}
function sembrarCuenta(cuenta:Cuenta){
 if(cuenta.id.startsWith('entidad-')){sembrarEntidad();return;}
 if(!USUARIOS_DEMO.some(c=>c.id===cuenta.id)||localStorage.getItem(claveCartera())!==null)return;
 localStorage.setItem(claveCartera(),JSON.stringify(procesosDemo(cuenta.id)));
 window.dispatchEvent(new Event('atalaya-cartera'));
}
const DEPENDENCIAS_DEMO=[['juridica','Dirección Jurídica',['juridica@example.com','juridica2@example.com']],['caldas','Seccional Caldas',['caldas@example.com','caldas2@example.com']]] as const;
const MIEMBROS_DEMO=DEPENDENCIAS_DEMO.flatMap(([id,,correos])=>correos.map(correo=>({id,correo})));
function completarEquipo(estado:EstadoEntidad,cuenta:Cuenta){
 for(const [id,nombre,correos] of DEPENDENCIAS_DEMO){
  if(!estado.dependencias.some(d=>d.id===id))estado=cambiarDependencia(estado,cuenta,id,nombre);
  for(const correo of correos)if(!estado.miembros.some(m=>m.correo===correo))estado=asignarAbogado(estado,cuenta,id,correo,USUARIOS_DEMO.find(c=>c.correo===correo)?.id);
 }
 return estado;
}
function completarAsignaciones(estado:EstadoEntidad,cuenta:Cuenta){
 procesosDemo(cuenta.id).filter(p=>p.resultado.ok).forEach((proceso,i)=>{
  if(estado.asignaciones.some(a=>a.proceso.radicado===proceso.radicado))return;
  const {id,correo}=MIEMBROS_DEMO[i%MIEMBROS_DEMO.length];estado=asignarProceso(estado,cuenta,id,correo,proceso);
 });
 return estado;
}
function completarAbogadosSinProcesos(estado:EstadoEntidad,cuenta:Cuenta){
 // Migre también la siembra anterior de dos abogados, conservando los datos de cada proceso.
 for(const {id,correo} of MIEMBROS_DEMO){
  if(estado.asignaciones.some(a=>a.correo===correo))continue;
  const cedible=estado.asignaciones.find(a=>a.dependenciaId===id&&estado.asignaciones.filter(b=>b.correo===a.correo).length>1);
  if(cedible)estado=asignarProceso(estado,cuenta,id,correo,cedible.proceso);
 }
 return estado;
}
export function sembrarEntidad(){
 const cuenta=USUARIOS_DEMO.find(c=>c.id==='entidad-ejemplo')!;
 const previo=leerEntidades(cuenta).find(e=>e.id===cuenta.organizacionId);
 const marca=claveEntidad(cuenta,'sembrado.v1');
 if(previo&&localStorage.getItem(marca))return;
 const equipo=completarEquipo(previo??crearEstadoEntidad(cuenta),cuenta);
 const estado=completarAbogadosSinProcesos(completarAsignaciones(equipo,cuenta),cuenta);
 if(JSON.stringify(previo)!==JSON.stringify(estado))guardarEntidad(estado,cuenta);
 localStorage.setItem(marca,'1');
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
