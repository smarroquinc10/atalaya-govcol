/*
  Consulta en vivo de un radicado contra la API de Croma (Rama Judicial).
  - No guarda nada: ni el radicado ni la respuesta.
  - Devuelve solo despacho, fechas y actuaciones. Omite partes, documentos de identidad
    y nombres de funcionarios para minimizar datos personales.
  - La clave vive en CROMA_API_KEY (variable de entorno) y nunca se envía al navegador.
*/

const CROMA_URL = "https://api.croma.run/co/rama-judicial/cases-by-radicado/v1";

type Json = Record<string, unknown>;

function texto(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

function error(status: number, mensaje: string) {
  return Response.json({ ok: false, mensaje }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let cuerpo: Json;
  try {
    cuerpo = (await request.json()) as Json;
  } catch {
    return error(400, "La solicitud no es válida. Envía el radicado en el campo «radicado».");
  }

  const radicado = String(cuerpo.radicado ?? cuerpo.registration_number ?? "").replace(/\D/g, "");
  if (!/^\d{23}$/.test(radicado)) {
    return error(422, `El radicado debe tener 23 dígitos. Recibimos ${radicado.length}.`);
  }

  const clave = process.env.CROMA_API_KEY;
  if (!clave) {
    return error(503, "La consulta en vivo no está habilitada en esta demostración.");
  }

  let r: Response;
  try {
    r = await fetch(CROMA_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ registration_number: radicado }),
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });
  } catch (e) {
    const nombre = e instanceof Error ? e.name : "Error";
    const causa = e instanceof Error && e.cause && typeof e.cause === "object" && "code" in e.cause ? String((e.cause as { code: unknown }).code) : "";
    console.error(`[api/consulta] fallo de red: ${nombre} ${causa}`.trim());
    if (nombre === "TimeoutError" || nombre === "AbortError") {
      return error(504, "La fuente no respondió a tiempo. Intenta de nuevo o consulta directamente en la Consulta de Procesos de la Rama Judicial.");
    }
    return error(502, "No fue posible conectar con el servicio de consulta. Intenta de nuevo o consulta directamente en la Consulta de Procesos de la Rama Judicial.");
  }

  if (!r.ok) console.error(`[api/consulta] la fuente respondió ${r.status}`);
  if (r.status === 429) return error(429, "Se alcanzó el límite de consultas por ahora. Intenta más tarde.");
  if (r.status === 401 || r.status === 403) return error(502, "El servicio de consulta rechazó la credencial configurada.");
  if (!r.ok) return error(502, "La fuente devolvió un error. Consulta directamente en la Consulta de Procesos de la Rama Judicial.");

  const json = (await r.json().catch(() => null)) as { data?: Json } | null;
  const data = json?.data;
  if (!data) return error(502, "La respuesta de la fuente llegó vacía o en un formato inesperado.");

  const consultado = new Date().toISOString();

  if (data.found === false) {
    return Response.json(
      { ok: true, encontrado: false, radicado, consultado, fuente: "Consulta de Procesos Nacional Unificada, vía Croma" },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const casos = Array.isArray(data.cases) ? (data.cases as Json[]) : [];
  const principal = (data.primary_case as Json | undefined) ?? casos[0] ?? {};
  const acciones = Array.isArray(data.actions) ? (data.actions as Json[]) : [];

  const resultado = {
    ok: true,
    encontrado: true,
    radicado,
    consultado,
    fuente: "Consulta de Procesos Nacional Unificada, vía Croma",
    enlace: "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion",
    reservado: principal.is_private === true,
    despacho: texto(principal.court),
    departamento: texto(principal.department),
    tipo: texto(casos[0]?.proceeding_type),
    clase: texto(casos[0]?.proceeding_class),
    fechaRadicacion: texto(principal.start_date),
    ultimaActuacion: texto(principal.last_action_date),
    totalActuaciones: typeof (data.pagination as Json | undefined)?.total === "number" ? (data.pagination as Json).total : acciones.length,
    actuaciones: acciones.slice(0, 40).map((a) => ({
      orden: typeof a.sequence === "number" ? a.sequence : null,
      fecha: texto(a.action_date),
      tipo: texto(a.action_type),
      anotacion: texto(a.note),
      inicioTermino: texto(a.start_date),
      finTermino: texto(a.end_date),
      registrada: texto(a.registered_date),
      conDocumentos: a.has_documents === true,
    })),
  };

  return Response.json(resultado, { headers: { "Cache-Control": "no-store" } });
}
