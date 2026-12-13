import * as matriz from "../data/permisos.json";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EstadoVerificacion } from './verificacion-profesional';
import {hoyBogota} from './fechas';

export type Rol = keyof typeof matriz;
export interface Contexto { propio?: boolean; asignado?: boolean; equipo?: boolean; misma_organizacion?: boolean; reservado?: boolean; reserva_fuente?: boolean; revocado?: boolean; vence?: string }
export function permite(rol: string, accion: string, c: Contexto, hoy = hoyBogota()): boolean {
  if(c.revocado || c.reserva_fuente || (c.vence && c.vence < hoy)) return false;
  if(c.misma_organizacion === false && !['ciudadano','abogado_independiente'].includes(rol)) return false;
  if(c.reservado && !c.asignado && !['socio','jefe_juridico','director_legal','docente_supervisor'].includes(rol)) return false;
  const alcance = (matriz as Record<string,Record<string,string>>)[rol]?.[accion];
  return ({propios:!!c.propio,asignados:!!c.asignado,equipo:!!c.equipo,organizacion:c.misma_organizacion !== false} as Record<string,boolean>)[alcance] ?? false;
}
export const PERFILES = {
  despacho_judicial: ['Despacho judicial','Consulte el consolidado y las solicitudes de acceso.'],
  ciudadano: ['Ciudadano','Consulte sus procesos y siga sus movimientos.'],
  abogado_independiente: ['Abogado independiente','Organice su cartera y revise las novedades.'],
  firma: ['Firma de abogados','Asigne procesos y coordine a su equipo.'],
  entidad_publica: ['Entidad pública','Mantenga la cartera institucional con responsables y suplentes.'],
  empresa: ['Empresa','Reúna el seguimiento de su equipo jurídico.'],
  consultorio: ['Consultorio jurídico','Supervise la cartera y el relevo de estudiantes.'],
} as const;
export interface Registro { nombre:string; correo:string; perfil:keyof typeof PERFILES; organizacion?:string; ciudad?:string; participacion?:string; autoriza:boolean; rolOrganizacion?:Rol; tarjeta?:string; codigoDespacho?:string }
export interface Cuenta { id:string; nombre:string; correo:string; rol:Rol; organizacion?:string; organizacionId?:string; autorizadoEn:string; verificacion?:EstadoVerificacion; ficticio?:boolean; tarjeta?:string; codigoDespacho?:string }
export const ROLES_ORGANIZACION:Record<string,Rol[]>={firma:['socio','asociado','dependiente_judicial','auditor'],entidad_publica:['jefe_juridico','abogado_planta','contratista','auditor']};
const ROLES_EQUIPO:Record<string,Rol[]>={
  firma:[...ROLES_ORGANIZACION.firma,'administrador','practicante','cliente_invitado'],
  entidad_publica:[...ROLES_ORGANIZACION.entidad_publica,'administrador_entidad','secretario_tecnico'],
  empresa:['director_legal','abogado_interno','firma_externa','auditor','cliente_invitado'],
  consultorio:['docente_supervisor','estudiante','auditor','cliente_invitado'],
};
export function rolesMiembros(cuenta:Cuenta):Rol[] {
  const tipos:Record<string,string>={socio:'firma',jefe_juridico:'entidad_publica',director_legal:'empresa',docente_supervisor:'consultorio'};
  return ROLES_EQUIPO[tipos[cuenta.rol]]??[];
}
export interface Miembro { id:string; correo:string; rol:Rol; suplente?:string; vence?:string; revocado?:boolean }
export function validarRegistro(d: Registro): string[] {
  const errores: string[] = [];
  if(!d.nombre.trim()) errores.push('Escriba su nombre.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) errores.push('Revise su correo.');
  if(!(d.perfil in PERFILES)) errores.push('Elija un perfil.');
  if(!['ciudadano','abogado_independiente','despacho_judicial'].includes(d.perfil) && !d.organizacion?.trim()) errores.push('Escriba el nombre de la organización.');
  errores.push(...validarProfesional(d));
  if(d.perfil==='ciudadano' && (!d.ciudad || !d.participacion)) errores.push('Elija su ubicación y cómo participa.');
  if(!d.autoriza) errores.push('Autorice el tratamiento de datos para continuar.');
  return errores;
}
function validarProfesional(d:Registro):string[] {
  if(d.perfil==='abogado_independiente' && !d.tarjeta?.trim()) return ['Escriba su tarjeta profesional ficticia.'];
  if(d.perfil==='despacho_judicial' && !/^\d{12}$/.test(d.codigoDespacho??'')) return ['Escriba el código de despacho de 12 dígitos.'];
  const roles=ROLES_ORGANIZACION[d.perfil];
  if(roles && !roles.includes(d.rolOrganizacion as Rol)) return ['Elija su rol en la organización.'];
  return [];
}
export type TablaPrivada = 'carteras' | 'terminos_usuario' | 'revisiones_usuario';
export interface RepositorioCuentas {
  modo:'demo'|'supabase';
  entrar(correo:string):Promise<void>;
  listar(tabla:TablaPrivada):Promise<Record<string,unknown>[]>;
  guardar(tabla:TablaPrivada, fila:Record<string,unknown>):Promise<void>;
}
export class RepositorioLocal implements RepositorioCuentas {
  readonly modo='demo' as const;
  constructor(private usuario:string, private almacen:Storage) {}
  async entrar(correo:string) { if(!correo.endsWith('@example.com')) throw new Error('Use un correo @example.com en la demostración.'); }
  private clave(tabla:TablaPrivada) { return `atalaya.demo.${this.usuario}.${tabla}`; }
  async listar(tabla:TablaPrivada) { return JSON.parse(this.almacen.getItem(this.clave(tabla)) ?? '[]') as Record<string,unknown>[]; }
  async guardar(tabla:TablaPrivada, fila:Record<string,unknown>) {
    if(typeof fila.id !== 'string' || !fila.id) throw new Error('Falta el identificador.');
    const filas=await this.listar(tabla); const mapa=new Map(filas.map(f=>[f.id,f])); mapa.set(fila.id,fila);
    this.almacen.setItem(this.clave(tabla),JSON.stringify([...mapa.values()]));
  }
}
export class RepositorioSupabase implements RepositorioCuentas {
  readonly modo='supabase' as const;
  constructor(private cliente:SupabaseClient) {}
  async entrar(correo:string) { const {error}=await this.cliente.auth.signInWithOtp({email:correo,options:{shouldCreateUser:false,emailRedirectTo:window.location.origin+'/crear-cuenta'}}); if(error) throw new Error(error.message); }
  async listar(tabla:TablaPrivada) { const {data,error}=await this.cliente.from(tabla).select('*'); if(error) throw new Error(error.message); return data ?? []; }
  async guardar(tabla:TablaPrivada,fila:Record<string,unknown>) {
    const {data,error:authError}=await this.cliente.auth.getUser(); if(authError || !data.user) throw new Error('Ingrese con su enlace de correo.');
    const {error}=await this.cliente.from(tabla).upsert({...fila,usuario_id:data.user.id}); if(error) throw new Error(error.message);
  }
}
export function repositorio(usuario:string, almacen:Storage):RepositorioCuentas {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL; const clave=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && clave ? new RepositorioSupabase(createClient(url,clave,{auth:{persistSession:false}})) : new RepositorioLocal(usuario,almacen);
}
export const CLAVE_CUENTA='atalaya.demo.cuenta';
export function cuentaDemo():Cuenta|null { return parsearCuenta(localStorage.getItem(CLAVE_CUENTA)); }
export function clavePrivada(base:string,cuenta:Cuenta|null=cuentaDemo()):string {return cuenta?`${base}.cuenta.${cuenta.id}`:base;}
export function parsearCuenta(texto:string|null):Cuenta|null {
  try {const c=JSON.parse(texto??'null');return c && typeof c.id==='string' && typeof c.correo==='string' && Object.hasOwn(matriz,c.rol)?c:null;} catch {return null;}
}
export const CLAVE_CUENTAS='atalaya.demo.cuentas';
export function cuentasLocales():Cuenta[] {
  const lista:unknown=JSON.parse(localStorage.getItem(CLAVE_CUENTAS)??'[]');
  if(!Array.isArray(lista)) throw new Error('No se pudieron leer las cuentas guardadas.');
  return lista.map(c=>parsearCuenta(JSON.stringify(c))).filter((c):c is Cuenta=>c!==null);
}
export function activarCuenta(cuenta:Cuenta) {
  localStorage.setItem(CLAVE_CUENTA,JSON.stringify(cuenta));
  window.dispatchEvent(new Event('atalaya-cuentas')); window.dispatchEvent(new Event('atalaya-cartera'));
}
export function cerrarSesion() {localStorage.removeItem(CLAVE_CUENTA);window.dispatchEvent(new Event('atalaya-cuentas'));window.dispatchEvent(new Event('atalaya-cartera'));}
export function claveMiembros(cuenta:Cuenta):string { return `atalaya.demo.miembros.${cuenta.organizacionId}`; }
export function guardarMiembros(cuenta:Cuenta, miembros:Miembro[]) {
  if(!cuenta.organizacionId || !permite(cuenta.rol,'administrar_miembros',{})) throw new Error('Su rol no permite administrar miembros.');
  const roles=rolesMiembros(cuenta);
  if(miembros.some(m=>!m.correo.endsWith('@example.com') || !roles.includes(m.rol))) throw new Error('Revise el correo ficticio y el rol de la organización.');
  localStorage.setItem(claveMiembros(cuenta),JSON.stringify(miembros));window.dispatchEvent(new Event('atalaya-cuentas'));
}
export function registrarDemo(d:Registro,verificacion:EstadoVerificacion='pendiente'):Cuenta {
  const errores=validarRegistro(d); if(errores.length) throw new Error(errores.join(' '));
  if(!d.correo.endsWith('@example.com')) throw new Error('Use un correo @example.com en la demostración.');
  const roles:Record<string,Rol>={firma:'socio',entidad_publica:'jefe_juridico',empresa:'director_legal',consultorio:'docente_supervisor'};
  const correo=d.correo.trim().toLowerCase();
  const guardadas=cuentasLocales();
  if(guardadas.some(c=>c.correo===correo)) throw new Error('Este correo ya tiene cuenta. Ingrese con él.');
  const cuenta:Cuenta={id:correo,nombre:d.nombre.trim(),correo,rol:(ROLES_ORGANIZACION[d.perfil] ? d.rolOrganizacion! : roles[d.perfil] ?? d.perfil as Rol),organizacion:d.organizacion,organizacionId:d.organizacion ? `organizacion:${correo}`:undefined,autorizadoEn:new Date().toISOString(),verificacion,ficticio:true,tarjeta:d.tarjeta,codigoDespacho:d.codigoDespacho};
  localStorage.setItem(CLAVE_CUENTAS,JSON.stringify([...guardadas,cuenta]));activarCuenta(cuenta); return cuenta;
}
