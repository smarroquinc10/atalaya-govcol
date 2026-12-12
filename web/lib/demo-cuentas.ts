import semilla from '../data/semilla.json';
import { CLAVE_CUENTA, type Cuenta, type Rol } from './cuentas';
import { guardarCartera, novedadesResultado } from './cartera';
export const USUARIOS_DEMO=semilla.usuarios;
export function entrarDemo(id:string) {
  const usuario=semilla.usuarios.find(u=>u.id===id);if(!usuario)throw new Error('Usuario de demostración desconocido.');
  const cuenta:Cuenta={...usuario,rol:usuario.rol as Rol,autorizadoEn:new Date().toISOString()};
  localStorage.setItem(CLAVE_CUENTA,JSON.stringify(cuenta));
  guardarCartera(semilla.carteras.filter(p=>p.usuario_id===id).map(p=>{
    const resultado={demostracion:true,ok:true,encontrado:true,radicado:p.radicado,fuente:p.fuente,despacho:p.despacho,consultado:semilla.fecha_corte,ultimaActuacion:p.actuaciones.at(-1)?.fecha,enlace:'https://example.com/expediente',actuaciones:p.actuaciones.map(a=>({...a,idExterno:a.id,orden:null,conDocumentos:true,anexos:[{nombre:'Documento ficticio de demostración',url:p.documento}]}))};
    return {radicado:p.radicado,datos:{alias:`Ejemplo · ${p.tipo}`,ciudad:p.ciudad,'tipo de proceso':p.tipo,'responsable (correo)':usuario.correo,'fecha de cierre':p.fecha_cierre},resultado,novedades:novedadesResultado(resultado)};
  }));
  window.location.assign(usuario.rol==='ciudadano'?'/consulta':'/bandeja');
}
