import { validarFilas, type FilaCarga } from './carga';
import type { ResultadoConsulta } from './cartera';

type Registro = Record<string, unknown>;
const objeto = (v: unknown): v is Registro => !!v && typeof v === 'object' && !Array.isArray(v);

function datosFila(v: unknown): Registro {
  if (!objeto(v) || !objeto(v.datos) || typeof v.radicado !== 'string') throw Error('No se pudo leer la carga guardada.');
  return { ...v.datos, radicado: v.radicado };
}

function resultadoValido(v: unknown): v is ResultadoConsulta {
  if (!objeto(v) || typeof v.ok !== 'boolean' || v.reservado) return false;
  const textos = ['radicado', 'mensaje', 'despacho', 'fuente', 'consultado', 'ultimaActuacion', 'enlace'];
  if (!textos.every(k => v[k] == null || typeof v[k] === 'string')) return false;
  if (v.actuaciones !== undefined && (!Array.isArray(v.actuaciones) || !v.actuaciones.every(objeto))) return false;
  return ['pendiente', 'parcial', 'encontrado'].every(k => v[k] === undefined || typeof v[k] === 'boolean');
}

export function restaurarCarga(texto: string | null): { filas: FilaCarga[]; resultados: Record<string, ResultadoConsulta> } {
  if (!texto) return { filas: [], resultados: {} };
  const dato: unknown = JSON.parse(texto);
  if (!objeto(dato) || !Array.isArray(dato.filas) || dato.filas.length > 300) throw Error('No se pudo leer la carga guardada.');
  const filas = validarFilas(dato.filas.map(datosFila));
  const validas = new Set(filas.filter(f => f.estado === 'valida').map(f => f.radicado));
  const resultados = Object.fromEntries(Object.entries(objeto(dato.resultados) ? dato.resultados : {}).filter((entrada): entrada is [string, ResultadoConsulta] => validas.has(entrada[0]) && resultadoValido(entrada[1])));
  for (const [radicado, resultado] of Object.entries(resultados)) {
    if (resultado.pendiente) resultados[radicado] = { ...resultado, mensaje: 'En cola: pendiente de reanudar.' };
  }
  return { filas, resultados };
}

export function fusionarResultados(previos:Record<string,ResultadoConsulta>,nuevos:Record<string,ResultadoConsulta>){
 const fusion={...previos};
 for(const [radicado,resultado] of Object.entries(nuevos)){
  if(resultado.pendiente&&fusion[radicado]?.ok&&!fusion[radicado].pendiente)continue;
  fusion[radicado]=resultado;
 }
 return fusion;
}
