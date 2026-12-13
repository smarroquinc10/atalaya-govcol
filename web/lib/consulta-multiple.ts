import * as XLSX from 'xlsx';
import {validarFilas, type FilaCarga} from './carga';
import type {ResultadoConsulta} from './cartera';

export function leerEntrada(texto:string):FilaCarga[] {
  return validarFilas(texto.split(/\r\n|[\n\r\t,;]/).map(radicado=>({radicado:radicado.trim()})));
}
const cabecera=(v:unknown)=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function columnaRadicado(matriz:unknown[][]) {
  for(let fila=0;fila<matriz.length;fila++) {
    const columna=matriz[fila].findIndex(v=>['radicado','radicacion','numero de radicado','numero de radicacion'].includes(cabecera(v)));
    if(columna>=0)return {columna,inicio:fila+1};
  }
  const ancho=Math.max(0,...matriz.map(f=>f.length));
  for(let columna=0;columna<ancho;columna++) {
    if(matriz.some(f=>/^\d{23}$/.test(String(f[columna]??'').trim())))return {columna,inicio:0};
  }
  throw new Error('No encontramos radicados de 23 dígitos. Revise que Excel conserve la columna como texto.');
}
export function leerExcelConsulta(bytes:ArrayBuffer,csv=false):FilaCarga[] {
  const libro=XLSX.read(bytes,{type:'array',raw:csv});
  const matriz=XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets[libro.SheetNames[0]],{header:1,defval:'',blankrows:true});
  const {columna,inicio}=columnaRadicado(matriz);
  return validarFilas(matriz.slice(inicio).map(f=>({radicado:f[columna]})),inicio+1).map(f=>({...f,datos:{radicado:f.radicado}}));
}
export async function consultarTanda(radicados:string[],consultar:(r:string)=>Promise<ResultadoConsulta>,actualizar:(r:string,estado:string,resultado?:ResultadoConsulta)=>void) {
  const tanda=radicados.slice(0,20);let indice=0;
  tanda.forEach(r=>actualizar(r,'En cola'));
  async function trabajador() {
    while(indice<tanda.length) {
      const r=tanda[indice++];actualizar(r,'Consultando');
      try {const resultado=await consultar(r);actualizar(r,resultado.ok?'Consultado':'No se pudo consultar',resultado);}
      catch {actualizar(r,'No se pudo consultar',{ok:false,radicado:r,fuente:'CPNU / SAMAI',mensaje:'No pudimos consultar la fuente. Esto no significa que no haya novedades.'});}
    }
  }
  await Promise.all(Array.from({length:3},()=>trabajador()));
  return {pendientes:radicados.slice(20)};
}
