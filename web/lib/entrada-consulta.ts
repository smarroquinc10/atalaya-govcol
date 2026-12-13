import {leerCuerpoLimitado} from './seguridad-consulta';

export class EntradaInvalida extends Error {}

export async function cuerpoConsulta(request:Request):Promise<Record<string,unknown>> {
  try {
    const dato:unknown=JSON.parse(await leerCuerpoLimitado(request));
    if(!dato || typeof dato!=='object' || Array.isArray(dato)) throw new Error();
    return dato as Record<string,unknown>;
  } catch {throw new EntradaInvalida('Solicitud no válida');}
}

export function textoEntrada(v:unknown):string {
  if(typeof v!=='string') throw new EntradaInvalida('Filtros no válidos');
  return v;
}
