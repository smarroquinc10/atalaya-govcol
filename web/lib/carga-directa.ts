import type { ResultadoConsulta } from './cartera';

type Resultados = Record<string, ResultadoConsulta>;
type Progreso = (radicado: string, resultado: ResultadoConsulta) => void;
const PAUSA = 'Se agotó el cupo de consultas. Las filas pendientes se conservan; intente mañana.';

function leerCapacidad(dato: unknown) {
  if (!dato || typeof dato !== 'object' || !('disponible' in dato) || !Number.isSafeInteger(dato.disponible) || Number(dato.disponible) < 0) throw Error('El cupo disponible no tiene un formato válido.');
  return dato;
}

export async function disponibilidadConsulta(pedir: typeof fetch = fetch, radicados: string[] = []) {
  const respuesta = await pedir('/api/consulta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ operacion: 'preparar', radicados }), signal: AbortSignal.timeout(15000) });
  if (!respuesta.ok) throw Error('No se pudo comprobar el cupo de consultas.');
  const dato = leerCapacidad(await respuesta.json());
  const resultados = leerRecientes('resultados' in dato ? dato.resultados : {}, radicados);
  return { disponible: Number(dato.disponible), mensaje: 'mensaje' in dato && typeof dato.mensaje === 'string' ? dato.mensaje : PAUSA, resultados };
}

function leerRecientes(dato: unknown, radicados: string[]): Resultados {
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) throw Error('Los resultados recientes no tienen un formato válido.');
  const resultados: Resultados = {};
  for (const [radicado, resultado] of Object.entries(dato)) {
    if (!radicados.includes(radicado)) continue;
    try{resultados[radicado] = leerReciente(resultado, radicado);}catch{ /* Esta fila se consultará de nuevo, sin bloquear las demás. */ }
  }
  return resultados;
}

function leerReciente(resultado: unknown, radicado: string): ResultadoConsulta {
  if (!resultado || typeof resultado !== 'object') throw Error('La consulta reciente no tiene un formato válido.');
  const dato = resultado as Record<string, unknown>;
  if (dato.ok !== true || dato.encontrado !== true || dato.reservado || dato.parcial || dato.radicado !== radicado) throw Error('La consulta reciente no es un resultado público completo.');
  return { ...dato, ok: true, radicado, pendiente: false };
}

async function consultarFila(radicado: string, pedir: typeof fetch, signal:AbortSignal): Promise<ResultadoConsulta> {
  try {
    const r = await pedir('/api/consulta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ radicado }), signal: AbortSignal.any([signal,AbortSignal.timeout(90000)]) });
    const dato: unknown = await r.json();
    if (!dato || typeof dato !== 'object' || !('ok' in dato) || typeof dato.ok !== 'boolean') throw Error('Respuesta inválida');
    return { ...dato, radicado, ok: r.ok && dato.ok, pendiente: r.status === 429 || r.status >= 500 || r.status === 408, ...(r.status===429?{cupoAgotado:true}:{}) };
  } catch {
    return { ok: false, pendiente:true, radicado, mensaje: 'No se pudo consultar la fuente. Revise su conexión o consulte el portal oficial.' };
  }
}

export function resumenCarga(radicados: string[], resultados: Resultados) {
  const terminados = radicados.filter(r => resultados[r] && !resultados[r].pendiente);
  const ok = terminados.filter(r => resultados[r].ok).length;
  return `${terminados.length} de ${radicados.length} procesos procesados; ${ok} consultas respondidas y ${terminados.length - ok} sin respuesta.`;
}

function mensajeCarga(resumen: string, pausa: boolean, motivo: string, hayMas: boolean) {
  if (pausa) return `Carga en pausa: ${resumen} ${motivo}`;
  return `Listo: ${resumen} Revise el estado de cada fila.${hayMas ? ' Pulse de nuevo para consultar la siguiente tanda.' : ''}`;
}

/** Una tanda conserva sus resultados; el cupo limita las solicitudes, no las filas importadas. */
export async function consultarCargaDirecta(radicados: string[], previos: Resultados, progreso: Progreso, pedir: typeof fetch = fetch, limite = 20, signal:AbortSignal = new AbortController().signal) {
  const resultados: Resultados = Object.fromEntries(radicados.filter(r => previos[r]).map(r => [r, previos[r]]));
  let pendientes = radicados.filter(r => !resultados[r] || resultados[r].pendiente);
  if (!pendientes.length) return { resultados, mensaje: `Listo: ${resumenCarga(radicados, resultados)}` };
  const capacidad = await disponibilidadConsulta(pedir, pendientes);
  for (const [radicado, resultado] of Object.entries(capacidad.resultados)) {
    resultados[radicado] = resultado;
    progreso(radicado, resultado);
  }
  pendientes = pendientes.filter(r => !resultados[r] || resultados[r].pendiente);
  const tanda = pendientes.slice(0, Math.min(limite, capacidad.disponible));
  let indice = 0, suspendido = false;
  const cancelacion=new AbortController();
  const combinado=AbortSignal.any([signal,cancelacion.signal]);
  async function trabajador() {
    while (indice < tanda.length && !suspendido && !combinado.aborted) {
      const radicado = tanda[indice++];
      progreso(radicado, { ok: false, pendiente: true, radicado, mensaje: 'Consultando la Rama Judicial' });
      const resultado = await consultarFila(radicado, pedir, combinado);
      resultados[radicado] = resultado;
      if (resultado.cupoAgotado){suspendido = true;cancelacion.abort();}
      progreso(radicado, resultado);
    }
  }
  await Promise.all([trabajador(), trabajador(), trabajador()]);
  const pausa = suspendido || capacidad.disponible < Math.min(limite, pendientes.length);
  const motivo = capacidad.mensaje || PAUSA;
  for (const radicado of pendientes.filter(r => !resultados[r] || resultados[r].pendiente)) {
    resultados[radicado] = { ok: false, pendiente: true, radicado, mensaje: pausa ? `En cola: ${motivo}` : 'En cola para la siguiente tanda.' };
    progreso(radicado, resultados[radicado]);
  }
  const resumen = resumenCarga(radicados, resultados);
  const mensaje = mensajeCarga(resumen, pausa, motivo, pendientes.length > tanda.length);
  return { resultados, mensaje };
}
