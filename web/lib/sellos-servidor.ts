import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import type {ResultadoConsulta} from './cartera';
const VERSION='nfc-v2';
function normalizar(v:unknown):unknown {
  if(typeof v==='string')return v.normalize('NFC').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200d\ufeff]/g,'').replace(/\s+/g,' ').trim();
  if(Array.isArray(v))return v.map(normalizar);
  if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([,v])=>v!==undefined).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>[k,normalizar(v)]));
  return v;
}
export const canonico=(v:unknown)=>JSON.stringify(normalizar(v));
const hash=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
export interface SelloCaptura {huella:string;anterior:string|null;capturado:string;fuente:string;url:string;version:string;contenido:string}
export function crearRegistroSellos(archivo:string) {
  mkdirSync(dirname(archivo),{recursive:true});const db=new DatabaseSync(archivo);
  db.exec('PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS sello(orden INTEGER PRIMARY KEY,proceso TEXT NOT NULL,huella TEXT NOT NULL UNIQUE,datos TEXT NOT NULL); CREATE INDEX IF NOT EXISTS sello_proceso ON sello(proceso,orden);');
  function capturar(proceso:string,datos:unknown,fuente:string,url:string,capturado=new Date().toISOString()):SelloCaptura {
    db.exec('BEGIN IMMEDIATE');
    try {
      const anterior=db.prepare('SELECT huella FROM sello WHERE proceso=? ORDER BY orden DESC LIMIT 1').get(hash(proceso));
      const contenido=canonico({version:VERSION,proceso:hash(proceso),datos});
      const sello={anterior:anterior?String(anterior.huella):null,capturado,fuente,url,version:VERSION,contenido};
      const resultado={...sello,huella:hash(canonico(sello))};
      db.prepare('INSERT INTO sello(proceso,huella,datos) VALUES(?,?,?)').run(hash(proceso),resultado.huella,JSON.stringify(resultado));db.exec('COMMIT');return resultado;
    }catch(e){db.exec('ROLLBACK');throw e;}
  }
  function buscar(huella:string):SelloCaptura|null {const r=db.prepare('SELECT datos FROM sello WHERE huella=?').get(huella);return r?JSON.parse(String(r.datos)):null;}
  return {capturar,buscar,cerrar:()=>db.close()};
}
export function registroConfigurado() {
  if(avisoConfiguracionSellos())throw Error('Registro persistente de sellos no configurado');
  return crearRegistroSellos(process.env.ATALAYA_SELLOS_DB??resolve('.atalaya','sellos.sqlite'));
}
export function avisoConfiguracionSellos():string|undefined {
  return !process.env.ATALAYA_SELLOS_DB && process.env.NODE_ENV==='production'?'sin sello: almacenamiento no configurado':undefined;
}
export function avisoSinSello():string {
  return avisoConfiguracionSellos()??'sin sello: almacenamiento no disponible';
}
export function sellarColeccion<T>(datos:T[],contexto:(dato:T)=>{proceso:string;fuente:string;url:string},registro?:ReturnType<typeof crearRegistroSellos>):(T&{sello?:SelloCaptura;avisoSello?:string})[] {
  let r:ReturnType<typeof crearRegistroSellos>;
  try {r=registro??registroConfigurado();}catch{return datos.map(d=>({...d,sello:undefined,avisoSello:avisoSinSello()}));}
  try {return datos.map(d=>{const c=contexto(d);return {...d,sello:r.capturar(c.proceso,d,c.fuente,c.url)};});}
  finally {if(!registro)r.cerrar();}
}
export function sellarResultado<T extends ResultadoConsulta>(resultado:T):T {
  if(resultado.reservado||!resultado.actuaciones?.length)return resultado;
  let registro:ReturnType<typeof registroConfigurado>;
  try {registro=registroConfigurado();}catch{return {...resultado,avisoSello:avisoSinSello()};}
  try {return {...resultado,actuaciones:resultado.actuaciones.map(a=>({...a,sello:registro.capturar(resultado.radicado??'',a,resultado.fuente??'',a.documentosUrl??resultado.enlace??'',resultado.consultado)}))};}finally{registro.cerrar();}
}
