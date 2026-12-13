import type { ResultadoConsulta } from './cartera';

type Resultados = Record<string, ResultadoConsulta>;
type Progreso = (radicado: string, resultado: ResultadoConsulta) => void;
const PAUSA = 'Se agotó el cupo de consultas. Las filas pendientes se conservan; intente mañana.';

function leerCapacidad(dato: unknown) {
  if (!dato || typeof dato !== 'object' || !('disponible' in dato) || !Number.isSafeInteger(dato.disponible) || Number(dato.disponible) < 0) throw Error('El cupo disponible no tiene un formato válido.');
  return dato;
}

export async function disponibilidadConsulta(pedir: typeof fetch = fetch) {
  const respuesta = await pedir('/api/consulta', { signal: AbortSignal.timeout(15000) });
  if (!respuesta.ok) throw Error('No se pudo comprobar el cupo de consultas.');
  const dato = leerCapacidad(await respuesta.json());
  return { disponible: Number(dato.disponible), mensaje: 'mensaje' in dato && typeof dato.mensaje === 'string' ? dato.mensaje : PAUSA };
}

async function consultarFila(radicado: string, pedir: typeof fetch): Promise<ResultadoConsulta> {
  try {
    const r = await pedir('/api/consulta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ radicado }), signal: AbortSignal.timeout(90000) });
    const dato: unknown = await r.json();
    if (!dato || typeof dato !== 'object' || !('ok' in dato) || typeof dato.ok !== 'boolean') throw Error('Respuesta inválida');
    return { ...dato, radicado, ok: r.ok && dato.ok, pendiente: r.status === 429 };
  } catch {
    return { ok: false, radicado, mensaje: 'No se pudo consultar la fuente. Revise su conexión o consulte el portal oficial.' };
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
export async function consultarCargaDirecta(radicados: string[], previos: Resultados, progreso: Progreso, pedir: typeof fetch = fetch, limite = 20) {
  const resultados: Resultados = Object.fromEntries(radicados.filter(r => previos[r]).map(r => [r, previos[r]]));
  const pendientes = radicados.filter(r => !resultados[r] || resultados[r].pendiente);
  if (!pendientes.length) return { resultados, mensaje: `Listo: ${resumenCarga(radicados, resultados)}` };
  const capacidad = await disponibilidadConsulta(pedir);
  const tanda = pendientes.slice(0, Math.min(limite, capacidad.disponible));
  let indice = 0, suspendido = false;
  async function trabajador() {
    while (indice < tanda.length && !suspendido) {
      const radicado = tanda[indice++];
      progreso(radicado, { ok: false, pendiente: true, radicado, mensaje: 'Consultando la Rama Judicial' });
      const resultado = await consultarFila(radicado, pedir);
      resultados[radicado] = resultado;
      if (resultado.pendiente) suspendido = true;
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
