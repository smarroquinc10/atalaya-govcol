import type {Cuenta,Rol} from './cuentas';
export function perfilesHabilitados(cuenta:Cuenta):Rol[]{
 const solicitados=cuenta.perfiles??[cuenta.rol];
 return (['abogado','despacho_judicial','entidad_admin'] as Rol[]).filter(rol=>solicitados.includes(rol)&&(cuenta.ficticio===true||(rol!=='entidad_admin'&&(rol==='abogado'?cuenta.verificacion==='sirna':cuenta.verificacion==='correo_oficial'))));
}
export function seleccionarPerfil(cuenta:Cuenta,rol:Rol):Cuenta{
 if(!perfilesHabilitados(cuenta).includes(rol))throw Error('Este perfil no está habilitado para su cuenta.');
 return {...cuenta,rol,perfiles:perfilesHabilitados(cuenta)};
}
