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

/*
  Protección del cupo de Croma (cada consulta en vivo cuesta créditos):
  - solo se aceptan llamadas desde la propia página (mismo origen);
  - máximo LIMITE_IP consultas por IP y LIMITE_DIA por instancia cada 24 horas.
  Los contadores viven en memoria de la instancia: es una barrera para la demostración,
  no un control definitivo. En el piloto se reemplaza por un limitador persistente.
*/
const LIMITE_IP = 3;
const LIMITE_DIA = Number(process.env.ATALAYA_LIMITE_DIA ?? 20);
const VENTANA_MS = 24 * 60 * 60 * 1000;
const porIp = new Map<string, { n: number; desde: number }>();
let global = { n: 0, desde: Date.now() };

function mismoOrigen(request: Request): boolean {
  const sitio = request.headers.get("sec-fetch-site");
  if (sitio && sitio !== "same-origin") return false;
  const origen = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origen || !host) return false;
  try {
    return new URL(origen).host === host;
  } catch {
    return false;
  }
}

function dentroDelCupo(ip: string): boolean {
  const ahora = Date.now();
  if (ahora - global.desde > VENTANA_MS) global = { n: 0, desde: ahora };
  const reg = porIp.get(ip);
  const actual = !reg || ahora - reg.desde > VENTANA_MS ? { n: 0, desde: ahora } : reg;
  if (global.n >= LIMITE_DIA || actual.n >= LIMITE_IP) return false;
  actual.n += 1;
  global.n += 1;
  porIp.set(ip, actual);
  return true;
}

export async function POST(request: Request) {
  if (!mismoOrigen(request)) {
    return error(403, "La consulta en vivo solo está disponible desde la página de Atalaya.");
  }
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

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "desconocida";
  if (!dentroDelCupo(ip)) {
    return error(429, "Se alcanzó el cupo de consultas en vivo de esta demostración. Explore los procesos de ejemplo o intente mañana.");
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
