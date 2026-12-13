function reutilizable(respuesta: Response, dato: Record<string, unknown>) {
  return respuesta.ok && dato.ok === true && dato.encontrado === true && !dato.reservado && !dato.parcial;
}

/** Reutiliza únicamente resultados públicos completos durante cinco minutos.
 * Conserva la fecha y el sello originales; nunca almacena reservas ni errores.
 * El límite acota la memoria de cada instancia del servidor.
 */
export function crearConsultasRecientes(ahora = Date.now, vigencia = 300_000) {
  const entradas = new Map<string, { vence: number; respuesta: Promise<Response>; completa?: boolean }>();
  async function recuperar(clave: string): Promise<Response | undefined> {
    const entrada = entradas.get(clave);
    if (!entrada || !entrada.completa || entrada.vence <= ahora()) return;
    try {
      const respuesta = await entrada.respuesta;
      const dato = await respuesta.clone().json();
      if (entrada.vence > ahora() && reutilizable(respuesta, dato)) return respuesta.clone();
    } catch { /* Una consulta fallida no es un resultado reutilizable. */ }
  }
  async function consultar(clave: string, cargar: () => Promise<Response>): Promise<Response> {
    for (const [id, entrada] of entradas) if (entrada.vence <= ahora()) entradas.delete(id);
    const previa = entradas.get(clave);
    if (previa) {
      const respuesta=await previa.respuesta;
      if(reutilizable(respuesta,await respuesta.clone().json()))return respuesta.clone();
    }
    if (entradas.size >= 100) entradas.delete(entradas.keys().next().value!);
    const entrada: {vence:number;respuesta:Promise<Response>;completa?:boolean} = { vence: ahora() + vigencia, respuesta: Promise.resolve().then(cargar) };
    entradas.set(clave, entrada);
    try {
      const respuesta = await entrada.respuesta;
      const dato = await respuesta.clone().json();
      entrada.completa=true;
      if (!reutilizable(respuesta, dato)) {
        if (entradas.get(clave) === entrada) entradas.delete(clave);
      }
      return respuesta.clone();
    } catch (error) {
      if (entradas.get(clave) === entrada) entradas.delete(clave);
      throw error;
    }
  }
  return Object.assign(consultar, { recuperar });
}
