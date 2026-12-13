import * as datosSemilla from '../data/semilla.json';
const semilla = ((datosSemilla as unknown as { default?: typeof datosSemilla }).default ?? datosSemilla);
import { activarCuenta, cuentasLocales, cuentaDemo, type Cuenta } from './cuentas';
import { buscarCuenta, rutaInicial } from './acceso';
import { claveCartera, novedadesResultado } from './cartera';

export const USUARIOS_DEMO: (Cuenta & {descripcion:string})[] = [
  {id:'ciudadano-demo',nombre:'Ciudadano de ejemplo',correo:'ciudadano@example.com',rol:'ciudadano',descripcion:'Consulta por número y seguimiento sencillo de sus procesos.'},
  {id:'abogado-demo-1',nombre:'Abogado independiente ficticio',correo:'abogado1@example.com',rol:'abogado_independiente',descripcion:'Bandeja, cartera, carga masiva, términos y revisión.'},
  {id:'socio-demo',nombre:'Socia de ejemplo',correo:'socia@example.com',rol:'socio',organizacion:'Firma Ficticia',organizacionId:'firma-demo',descripcion:'Toda la cartera, panel del equipo y eliminación de radicados.'},
  {id:'abogado-demo-2',nombre:'Asociado de ejemplo',correo:'abogado2@example.com',rol:'asociado',organizacion:'Firma Ficticia',organizacionId:'firma-demo',descripcion:'Procesos asignados y solicitudes de retiro.'},
  {id:'jefe-demo',nombre:'Jefe jurídico ficticio',correo:'jefe@example.com',rol:'jefe_juridico',organizacion:'Entidad Ficticia',organizacionId:'entidad-demo',descripcion:'Cartera institucional y administración del equipo.'},
  {id:'auditor-demo',nombre:'Auditor de ejemplo',correo:'auditor@example.com',rol:'auditor',organizacion:'Firma Ficticia',organizacionId:'firma-demo',descripcion:'Consulta de cartera y agenda en modo de solo lectura.'},
  {id:'despacho-demo',nombre:'Despacho de ejemplo',correo:'despacho@example.com',rol:'despacho_judicial',organizacion:'Despacho Ficticio de Ejemplo 1',codigoDespacho:'000003103000',descripcion:'Consolidado, verificador simulado y solicitudes de acceso.'},
  {id:'abogado-demo-3',nombre:'Abogado de planta ficticio',correo:'abogado3@example.com',rol:'abogado_planta',organizacion:'Entidad Ficticia',organizacionId:'entidad-demo',descripcion:'Procesos asignados de la entidad y registro de términos.'},
].map(u=>({...u,rol:u.rol as Cuenta['rol'],autorizadoEn:'2026-12-12T00:00:00Z',verificacion:'pendiente',ficticio:true}));

export function procesosDemo(id: string, correo = '') {
  return semilla.carteras.filter(p=>p.usuario_id===id).map(p=>{
    const resultado={demostracion:true,ok:true,encontrado:true,radicado:p.radicado,fuente:p.fuente,despacho:p.despacho,fechaRadicacion:p.fecha_inicio,etapa:p.fase,consultado:semilla.fecha_corte,ultimaActuacion:p.actuaciones.at(-1)?.fecha,enlace:'https://example.com/expediente',actuaciones:p.actuaciones.map(a=>({...a,idExterno:a.id,orden:null,conDocumentos:true,anexos:[{nombre:'Documento ficticio de demostración',url:p.documento}]}))};
    return {radicado:p.radicado,datos:{alias:`Ejemplo · ${p.tipo}`,ciudad:p.ciudad,'tipo de proceso':p.tipo,'responsable (correo)':correo,'fecha de cierre':p.fecha_cierre,'fecha de inicio':p.fecha_inicio,'fin estimado':p.fin_estimado,estimacion:p.estimacion},resultado,novedades:novedadesResultado(resultado)};
  });
}
function sembrarCuenta(cuenta:Cuenta) {
  if(localStorage.getItem(claveCartera())!==null) return;
  const origen:Record<string,string>={'socio-demo':'abogado-demo-1','jefe-demo':'abogado-demo-3','auditor-demo':'abogado-demo-1'};
  const cartera=procesosDemo(origen[cuenta.id]??cuenta.id, cuenta.correo);
  localStorage.setItem(claveCartera(),JSON.stringify(cartera));
  window.dispatchEvent(new Event('atalaya-cartera'));
}
export function iniciarCuenta(cuenta:Cuenta):string {activarCuenta(cuenta);sembrarCuenta(cuenta);return rutaInicial(cuenta.rol);}
export function entrarDemo(id:string) {
  const cuenta=USUARIOS_DEMO.find(u=>u.id===id);if(!cuenta) throw new Error('Usuario de demostración desconocido.');
  window.location.assign(iniciarCuenta(cuenta));
}
export function ingresarCorreo(correo:string):string {
  const actual=cuentaDemo();
  const cuenta=buscarCuenta(correo,[...cuentasLocales(),...(actual?[actual]:[]),...USUARIOS_DEMO]);
  if(!cuenta) throw new Error('No encontramos este correo. Cree una cuenta o explore con datos ficticios.');
  return iniciarCuenta(cuenta);
}
