import * as matriz from "../data/permisos.json";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Rol = keyof typeof matriz;
export interface Contexto { propio?: boolean; asignado?: boolean; equipo?: boolean; misma_organizacion?: boolean; reservado?: boolean; reserva_fuente?: boolean; revocado?: boolean; vence?: string }
export function permite(rol: string, accion: string, c: Contexto, hoy = new Date().toISOString().slice(0,10)): boolean {
  if(c.revocado || c.reserva_fuente || (c.vence && c.vence < hoy)) return false;
  if(c.misma_organizacion === false && !['ciudadano','abogado_independiente'].includes(rol)) return false;
  if(c.reservado && !c.asignado && !['socio','jefe_juridico','director_legal','docente_supervisor'].includes(rol)) return false;
  const alcance = (matriz as Record<string,Record<string,string>>)[rol]?.[accion];
  return ({propios:!!c.propio,asignados:!!c.asignado,equipo:!!c.equipo,organizacion:c.misma_organizacion !== false} as Record<string,boolean>)[alcance] ?? false;
}
export const PERFILES = {
  ciudadano: ['Ciudadano','Consulte sus procesos y siga sus movimientos.'],
  abogado_independiente: ['Abogado independiente','Organice su cartera y revise las novedades.'],
  firma: ['Firma de abogados','Asigne procesos y coordine a su equipo.'],
  entidad_publica: ['Entidad pública','Mantenga la cartera institucional con responsables y suplentes.'],
  empresa: ['Empresa','Reúna el seguimiento de su equipo jurídico.'],
  consultorio: ['Consultorio jurídico','Supervise la cartera y el relevo de estudiantes.'],
} as const;
export interface Registro { nombre:string; correo:string; perfil:keyof typeof PERFILES; organizacion?:string; ciudad?:string; participacion?:string; autoriza:boolean }
export interface Cuenta { id:string; nombre:string; correo:string; rol:Rol; organizacion?:string; organizacionId?:string; autorizadoEn:string }
export interface Miembro { id:string; correo:string; rol:Rol; suplente?:string; vence?:string; revocado?:boolean }
export function validarRegistro(d: Registro): string[] {
  const errores: string[] = [];
  if(!d.nombre.trim()) errores.push('Escriba su nombre.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) errores.push('Revise su correo.');
  if(!(d.perfil in PERFILES)) errores.push('Elija un perfil.');
  if(!['ciudadano','abogado_independiente'].includes(d.perfil) && !d.organizacion?.trim()) errores.push('Escriba el nombre de la organización.');
  if(d.perfil==='ciudadano' && (!d.ciudad || !d.participacion)) errores.push('Elija su ubicación y cómo participa.');
  if(!d.autoriza) errores.push('Autorice el tratamiento de datos para continuar.');
  return errores;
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
export function cuentaDemo():Cuenta|null { return JSON.parse(localStorage.getItem(CLAVE_CUENTA) ?? 'null'); }
export function claveMiembros(cuenta:Cuenta):string { return `atalaya.demo.miembros.${cuenta.organizacionId}`; }
export function guardarMiembros(cuenta:Cuenta, miembros:Miembro[]) {
  if(!cuenta.organizacionId || !permite(cuenta.rol,'administrar_miembros',{})) throw new Error('Su rol no permite administrar miembros.');
  if(miembros.some(m=>!m.correo.endsWith('@example.com') || !(m.rol in matriz))) throw new Error('Revise el correo ficticio y el rol.');
  localStorage.setItem(claveMiembros(cuenta),JSON.stringify(miembros));window.dispatchEvent(new Event('atalaya-cuentas'));
}
export function registrarDemo(d:Registro):Cuenta {
  const errores=validarRegistro(d); if(errores.length) throw new Error(errores.join(' '));
  if(!d.correo.endsWith('@example.com')) throw new Error('Use un correo @example.com en la demostración.');
  const roles:Record<string,Rol>={firma:'socio',entidad_publica:'jefe_juridico',empresa:'director_legal',consultorio:'docente_supervisor'};
  const cuenta:Cuenta={id:d.correo.toLowerCase(),nombre:d.nombre.trim(),correo:d.correo.toLowerCase(),rol:roles[d.perfil] ?? d.perfil as Rol,organizacion:d.organizacion,organizacionId:d.organizacion ? crypto.randomUUID():undefined,autorizadoEn:new Date().toISOString()};
  localStorage.setItem(CLAVE_CUENTA,JSON.stringify(cuenta)); return cuenta;
}
