import { cuentaDemo, type Cuenta } from './cuentas';
import { accionRetiro } from './acceso';
import { claveCartera, leerCartera, parsearCartera } from './cartera';
export function retirarProceso(radicado:string):string {
  const cuenta=cuentaDemo();const accion=accionRetiro(cuenta?.rol??'');
  if(!cuenta || !accion) throw new Error('Su perfil no permite retirar procesos.');
  if(accion==='eliminar') {
    const personales=parsearCartera(localStorage.getItem(claveCartera())??'[]');
    if(!personales.some(p=>p.radicado===radicado)&&leerCartera().some(p=>p.radicado===radicado&&p.origenEntidad))throw Error('Solicite al administrador de la entidad que retire esta asignación.');
    localStorage.setItem(claveCartera(),JSON.stringify(personales.filter(p=>p.radicado!==radicado)));
    window.dispatchEvent(new Event('atalaya-cartera'));return 'Radicado eliminado de la cartera local.';
  }
  if(!leerCartera().some(p=>p.radicado===radicado)) throw new Error('El proceso no está en su cartera.');
  return solicitarRetiro(cuenta,radicado);
}
function solicitarRetiro(cuenta:Cuenta,radicado:string):string {
  const clave=`atalaya.demo.retiros.${cuenta.organizacionId??cuenta.id}`;
  const solicitudes=JSON.parse(localStorage.getItem(clave)??'[]') as {radicado:string;correo:string}[];
  if(!solicitudes.some(s=>s.radicado===radicado && s.correo===cuenta.correo)) localStorage.setItem(clave,JSON.stringify([...solicitudes,{radicado,correo:cuenta.correo}]));
  return 'Solicitud de retiro registrada en este navegador. No se ha eliminado el proceso.';
}
