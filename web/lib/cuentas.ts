import * as matriz from "../data/permisos.json";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EstadoVerificacion } from './verificacion-profesional';
import {hoyBogota} from './fechas';

export type Rol = 'abogado' | 'despacho_judicial' | 'entidad_admin';
export interface Contexto { entidad_id?:string; entidad_recurso?:string; dependencia_id?:string; dependencia_recurso?:string; propio?: boolean; asignado?: boolean; equipo?: boolean; misma_organizacion?: boolean; reservado?: boolean; reserva_fuente?: boolean; revocado?: boolean; vence?: string }
export function permite(rol: string, accion: string, c: Contexto, hoy = hoyBogota()): boolean {
  if(rol==='despacho_judicial' && c.entidad_recurso) return false;
  if(c.dependencia_recurso && (!c.entidad_id || c.entidad_id!==c.entidad_recurso || (c.dependencia_id!==c.dependencia_recurso && rol!=='entidad_admin'))) return false;
  if(c.revocado || c.reserva_fuente || (c.vence && c.vence < hoy)) return false;
  if(c.misma_organizacion !== true) return false;
  if(c.reservado && !c.asignado && !c.propio) return false;
  const alcance = (matriz as Record<string,Record<string,string>>)[rol]?.[accion];
  return ({propios:!!c.propio,asignados:!!c.asignado,equipo:!!c.equipo,organizacion:true,entidad:!!c.entidad_id && c.entidad_id===c.entidad_recurso} as Record<string,boolean>)[alcance] ?? false;
}
export const PERFILES = {abogado:['Abogado','Organice sus procesos.'],entidad_admin:['Entidad','Organice los procesos de sus dependencias.'],despacho_judicial:['Juzgado (Rama Judicial)','Consulte los procesos a cargo de su despacho.']} as const;
export interface Registro { nombre:string; correo:string; perfil:keyof typeof PERFILES; organizacion?:string; ciudad?:string; participacion?:string; autoriza:boolean; rolOrganizacion?:Rol; tarjeta?:string; codigoDespacho?:string }
export interface Cuenta { id:string; nombre:string; correo:string; rol:Rol; perfiles?:Rol[]; organizacion?:string; organizacionId?:string; autorizadoEn:string; verificacion?:EstadoVerificacion; ficticio?:boolean; tarjeta?:string; codigoDespacho?:string }
export function validarRegistro(d: Registro): string[] {
  const errores: string[] = [];
  if(!d.nombre.trim()) errores.push('Escriba su nombre.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) errores.push('Revise su correo.');
  if(!(d.perfil in PERFILES)) errores.push('Elija un perfil.');
  errores.push(...validarProfesional(d));
  if(!d.autoriza) errores.push('Autorice el tratamiento de datos para continuar.');
  return errores;
}
function validarProfesional(d:Registro):string[] {
  if(d.perfil==='entidad_admin' && !d.organizacion?.trim()) return ['Elija o escriba el nombre de la entidad.'];
  if(d.perfil==='abogado' && !d.tarjeta?.trim()) return ['Escriba su tarjeta profesional.'];
  if(d.perfil==='despacho_judicial' && !/^\d{12}$/.test(d.codigoDespacho??'')) return ['Escriba el código de despacho de 12 dígitos.'];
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
  async entrar(correo:string) { if(!correo.endsWith('@example.com')) throw new Error('Las cuentas locales usan correos @example.com.'); }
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
export function clavePrivada(base:string,cuenta:Cuenta|null=cuentaDemo()):string {return cuenta?`${base}${cuenta.ficticio?'.demo':''}.cuenta.${cuenta.id}`:base;}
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
export function registrarDemo(d:Registro,verificacion:EstadoVerificacion='pendiente'):Cuenta {
  const errores=validarRegistro(d); if(errores.length) throw new Error(errores.join(' '));
  if(!d.correo.endsWith('@example.com')) throw new Error('Las cuentas locales usan correos @example.com.');
  const correo=d.correo.trim().toLowerCase();
  const guardadas=cuentasLocales();
  if(guardadas.some(c=>c.correo===correo)) throw new Error('Este correo ya tiene cuenta. Ingrese con él.');
  const cuenta:Cuenta={id:correo,nombre:d.nombre.trim(),correo,rol:d.perfil,organizacion:d.organizacion,organizacionId:d.organizacion ? `organizacion:${correo}`:undefined,autorizadoEn:new Date().toISOString(),verificacion,ficticio:true,tarjeta:d.tarjeta,codigoDespacho:d.codigoDespacho};
  localStorage.setItem(CLAVE_CUENTAS,JSON.stringify([...guardadas,cuenta]));activarCuenta(cuenta); return cuenta;
}
