/*
  Consulta en vivo de un radicado contra la API de Croma (Rama Judicial).
  - No guarda nada: ni el radicado ni la respuesta.
  - Devuelve solo despacho, fechas y actuaciones. Omite partes, documentos de identidad
    y nombres de funcionarios para minimizar datos personales.
  - La clave vive en CROMA_API_KEY (variable de entorno) y nunca se envía al navegador.
*/

export const maxDuration = 60;

const CROMA_URL = "https://api.croma.run/co/rama-judicial/cases-by-radicado/v1";

const SAMAI_URL = "https://api.croma.run/co/samai/actions/v1";

type Json = Record<string, unknown>;

function texto(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

/*
  La consulta pública no muestra datos personales: las anotaciones de la fuente
  pueden traer nombres de partes y apoderados, cédulas y correos.
*/
const NOMBRE = "[A-ZÁÉÍÓÚÑÜ][A-ZÁÉÍÓÚÑÜa-záéíóúñü.]*(?:[ \\-]+(?:[A-ZÁÉÍÓÚÑÜ][A-ZÁÉÍÓÚÑÜa-záéíóúñü.]*|de|del|la|y|S\\.?A\\.?S?|SAS))*";
const REGLAS: Array<[RegExp, string]> = [
  [/(enviado a)\s[^.]*?(?=\s*Total |\s*\.|$)/g, "$1 los intervinientes"],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[correo reservado]"],
  [/(c[ée]dula(?: de ciudadan[íi]a)?|C\.?C\.?|identificad[oa] con[^0-9]{0,40})\s*(?:No\.?\s*)?\d[\d.]{5,14}/gi, "$1 [número reservado]"],
  [/\b\d{1,3}(?:\.\d{3}){2,3}\b/g, "[número reservado]"],
  [new RegExp(`(por parte de|enviado a|usuari@:|El Se[ñn]or\\(a\\):)\\s*${NOMBRE}`, "g"), "$1 un interviniente"],
  [new RegExp(`(Comu:\\d+)\\s+${NOMBRE}\\s*:`, "g"), "$1 [interviniente]:"],
  [/\b(Demandantes?|Demandados?|DEMANDANTES?|DEMANDADOS?)\s*:?[^.\n]{0,400}/g, "$1: [partes reservadas]"],
  [/\b(?=[A-F0-9]*[A-F])[A-F0-9]{16,}\b(?:[ ,]+\b(?=[A-F0-9]*[A-F])[A-F0-9]{16,}\b)*/g, "[certificado]"],
];

function anotacionPublica(v: unknown): string | null {
  let t = texto(v);
  if (!t) return t;
  for (const [re, rep] of REGLAS) t = t.replace(re, rep);
  return t.length > 400 ? `${t.slice(0, 397)}...` : t;
}

function objeto(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function enlaceSeguro(v: unknown): string | null {
  const url = texto(v);
  return url && /^https?:\/\//.test(url) ? url : null;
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
const LIMITE_IP = Number(process.env.ATALAYA_LIMITE_IP ?? 20);
const LIMITE_DIA = Number(process.env.ATALAYA_LIMITE_DIA ?? 150);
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

  if (!objeto(cuerpo)) return error(400, "La solicitud debe ser un objeto JSON.");
  const radicado = String(cuerpo.radicado ?? cuerpo.registration_number ?? "").replace(/[\s-]/g, "");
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

  // Supuesto: entidad de origen en posiciones 6–7 (base uno).
  // Croma resuelve la corporación actual; esto no acredita cobertura del caso.
  const samai = ["23", "33", "03"].includes(radicado.slice(5, 7));
  const fuente = samai ? "SAMAI vía Croma" : "Rama Judicial vía Croma";
  const inicio = Date.now();
  const consultar = (ms: number) =>
    fetch(samai ? SAMAI_URL : CROMA_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ registration_number: radicado }),
      cache: "no-store",
      signal: AbortSignal.timeout(ms),
    });

  let r: Response;
  try {
    r = await consultar(52_000);
    // La fuente a veces falla de forma pasajera: un reintento si queda tiempo.
    if (!samai && r.status >= 500 && Date.now() - inicio < 25_000) {
      console.error(`[api/consulta] la fuente respondió ${r.status}; se reintenta una vez`);
      r = await consultar(Math.max(10_000, 52_000 - (Date.now() - inicio)));
    }
  } catch (e) {
    const nombre = e instanceof Error ? e.name : "Error";
    const causa = e instanceof Error && e.cause && typeof e.cause === "object" && "code" in e.cause ? String((e.cause as { code: unknown }).code) : "";
    console.error(`[api/consulta] fallo de red: ${nombre} ${causa}`.trim());
    if (nombre === "TimeoutError" || nombre === "AbortError") {
      return error(504, "La Consulta de Procesos de la Rama Judicial está tardando más de lo normal. Intente de nuevo en unos minutos o consulte directamente en el portal oficial.");
    }
    return error(502, "No fue posible conectar con el servicio de consulta. Intente de nuevo o consulte directamente en la Consulta de Procesos de la Rama Judicial.");
  }

  if (!r.ok) console.error(`[api/consulta] la fuente respondió ${r.status}`);
  if (r.status === 429) return error(429, "Se alcanzó el límite de consultas por ahora. Intenta más tarde.");
  if (r.status === 401 || r.status === 403) return error(502, "El servicio de consulta rechazó la credencial configurada.");
  if (!r.ok) return error(502, "La fuente devolvió un error. Consulta directamente en la Consulta de Procesos de la Rama Judicial.");

  const json: unknown = await r.json().catch(() => null);
  const data = objeto(json) && "data" in json ? json.data : json;
  if (!objeto(data) || typeof data.found !== "boolean") return error(502, "La respuesta de la fuente llegó vacía o en un formato inesperado.");

  const consultado = new Date().toISOString();

  if (data.found === false) {
    return Response.json(
      { ok: true, encontrado: false, radicado, consultado, fuente },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!Array.isArray(data.actions) || !data.actions.every((a) => objeto(a) && texto(a.action_type))) {
    return error(502, "La fuente no entregó actuaciones con un formato válido.");
  }
  const casos = Array.isArray(data.cases) ? data.cases.filter(objeto) : [];
  const detalles = objeto(data.details) ? data.details : {};
  const proceso = objeto(data.process) ? data.process : {};
  const principal = samai ? detalles : (objeto(data.primary_case) ? data.primary_case : casos[0] ?? {});
  const acciones = data.actions as Json[];

  const resultado = {
    ok: true,
    encontrado: true,
    radicado,
    consultado,
    fuente,
    enlace: samai ? enlaceSeguro(detalles.documents_url) : "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion",
    reservado: (samai ? proceso : principal).is_private === true,
    despacho: texto(principal.court),
    departamento: texto(principal.department),
    tipo: texto(samai ? detalles.process_type : casos[0]?.proceeding_type),
    clase: texto(samai ? proceso.clase : casos[0]?.proceeding_class),
    fechaRadicacion: texto(samai ? detalles.filing_date : principal.start_date),
    ultimaActuacion: texto(samai ? data.last_action_date : principal.last_action_date),
    totalActuaciones: samai && typeof data.total === "number" ? data.total : typeof (data.pagination as Json | undefined)?.total === "number" ? (data.pagination as Json).total : acciones.length,
    actuaciones: acciones.slice(0, 40).map((a) => ({
      orden: typeof a.sequence === "number" ? a.sequence : null,
      fecha: texto(a.action_date),
      tipo: texto(a.action_type),
      anotacion: anotacionPublica(a.note),
      inicioTermino: texto(a.start_date),
      finTermino: texto(a.end_date),
      registrada: texto(samai ? a.registered_at : a.registered_date),
      conDocumentos: samai ? typeof a.attachments === "number" && a.attachments > 0 : a.has_documents === true,
    })),
  };

  return Response.json(resultado, { headers: { "Cache-Control": "no-store" } });
}
