/*
  Consulta en vivo de un radicado contra la API de Croma (Rama Judicial).
  - No guarda nada: ni el radicado ni la respuesta.
  - Conserva los datos públicos de la fuente; excluye estrictamente la reserva de origen.
  - La clave vive en CROMA_API_KEY (variable de entorno) y nunca se envía al navegador.
*/

export const maxDuration = 60;

const CROMA_URL = "https://api.croma.run/co/rama-judicial/cases-by-radicado/v1";

const SAMAI_URL = "https://api.croma.run/co/samai/actions/v1";

type Json = Record<string, unknown>;

function texto(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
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


// Respaldo: API pública de la Consulta de Procesos Nacional Unificada (CPNU).
// Se usa solo si el intermediario no encuentra el proceso o falla. Devuelve la forma de Croma.
const CPNU_API = "https://consultaprocesos.ramajudicial.gov.co:448/api/v2";
const CPNU_UA = "AtalayaGovCol/1.0 (prototipo GovTech 2026; consulta publica)";
async function cpnuJson(ruta: string, ms: number): Promise<Json | null> {
  try {
    const r = await fetch(`${CPNU_API}${ruta}`, { headers: { "User-Agent": CPNU_UA, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(ms) });
    if (!r.ok) return null;
    const j: unknown = await r.json().catch(() => null);
    return objeto(j) ? j : null;
  } catch { return null; }
}
const fechaIso = (v: unknown) => (typeof v === "string" && v ? v.slice(0, 10) : null);
async function cpnuDirecto(radicado: string, ms: number): Promise<Json | null> {
  const lista = await cpnuJson(`/Procesos/Consulta/NumeroRadicacion?numero=${radicado}&SoloActivos=false&pagina=1`, ms);
  const procesos = lista && Array.isArray(lista.procesos) ? lista.procesos.filter(objeto) : [];
  if (!procesos.length) return lista ? { found: false } : null;
  const p = procesos[0];
  const id = p.idProceso;
  if (typeof id !== "number") return null;
  const [det, act, suj] = await Promise.all([
    cpnuJson(`/Proceso/Detalle/${id}`, ms),
    cpnuJson(`/Proceso/Actuaciones/${id}?pagina=1`, ms),
    cpnuJson(`/Proceso/Sujetos/${id}?pagina=1`, ms),
  ]);
  const d = det ?? {};
  const acciones = act && Array.isArray(act.actuaciones) ? act.actuaciones.filter(objeto) : [];
  const sujetos = suj && Array.isArray(suj.sujetos) ? suj.sujetos.filter(objeto) : [];
  const partes = sujetos.length
    ? sujetos.map((x) => `${texto(x.tipoSujeto) ?? "Sujeto"}: ${texto(x.nombreRazonSocial) ?? ""}`).join(" | ")
    : texto(p.sujetosProcesales);
  const caso: Json = {
    court: texto(d.despacho ?? p.despacho)?.trim() ?? null,
    department: texto(p.departamento),
    last_action_date: fechaIso(p.fechaUltimaActuacion),
    start_date: fechaIso(d.fechaProceso ?? p.fechaProceso),
    reporting_judge: texto(d.ponente),
    proceeding_type: texto(d.tipoProceso),
    proceeding_class: texto(d.claseProceso),
    proceeding_subclass: texto(d.subclaseProceso),
    file_location: texto(d.ubicacion),
    subject: texto(d.contenidoRadicacion),
    parties_text: partes,
    is_private: d.esPrivado === true || p.esPrivado === true,
  };
  return {
    found: true,
    cases: [caso],
    primary_case: caso,
    actions: acciones.map((a) => ({
      id: a.idRegActuacion,
      sequence: a.consActuacion,
      action_date: fechaIso(a.fechaActuacion),
      action_type: texto(a.actuacion) ?? "Actuación",
      note: texto(a.anotacion),
      start_date: fechaIso(a.fechaInicial),
      end_date: fechaIso(a.fechaFinal),
      registered_date: fechaIso(a.fechaRegistro),
      has_documents: a.conDocumentos === true,
    })),
    pagination: { total: acciones.length && typeof acciones[0].cant === "number" ? acciones[0].cant : acciones.length },
  };
}

export async function POST(request: Request) {
  if (!mismoOrigen(request)) {
    return error(403, "La consulta en vivo solo está disponible desde la página de Atalaya.");
  }
  let cuerpo: Json;
  try {
    cuerpo = (await request.json()) as Json;
  } catch {
    return error(400, "La solicitud no es válida. Envíe el radicado en el campo radicado.");
  }

  if (!objeto(cuerpo)) return error(400, "La solicitud debe ser un objeto JSON.");
  const radicado = String(cuerpo.radicado ?? cuerpo.registration_number ?? "").replace(/[\s.-]/g, "");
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
  let fuente = samai ? "SAMAI vía Croma" : "Rama Judicial vía Croma";
  const inicio = Date.now();
  const consultar = (ms: number) =>
    fetch(samai ? SAMAI_URL : CROMA_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify(samai ? { registration_number: radicado, per_page: 200 } : { registration_number: radicado }),
      cache: "no-store",
      signal: AbortSignal.timeout(ms),
    });

  let r: Response | null = null;
  let fallaRed: string | null = null;
  try {
    r = await consultar(samai ? 52_000 : 30_000);
    // La fuente a veces falla de forma pasajera: un reintento si queda tiempo.
    if (!samai && r.status >= 500 && Date.now() - inicio < 15_000) {
      console.error(`[api/consulta] la fuente respondió ${r.status}; se reintenta una vez`);
      r = await consultar(Math.max(8_000, 30_000 - (Date.now() - inicio)));
    }
  } catch (e) {
    const nombre = e instanceof Error ? e.name : "Error";
    const causa = e instanceof Error && e.cause && typeof e.cause === "object" && "code" in e.cause ? String((e.cause as { code: unknown }).code) : "";
    console.error(`[api/consulta] fallo de red: ${nombre} ${causa}`.trim());
    fallaRed = nombre;
  }

  let data: Json | null = null;
  if (r && r.ok) {
    const json: unknown = await r.json().catch(() => null);
    const d = objeto(json) && "data" in json ? json.data : json;
    if (objeto(d) && typeof d.found === "boolean") data = d;
  }

  // Respaldo directo en la Consulta de Procesos cuando el intermediario no encuentra o falla.
  if (!samai && (!data || data.found === false)) {
    const restante = Math.max(6_000, 55_000 - (Date.now() - inicio));
    const directo = await cpnuDirecto(radicado, Math.min(15_000, restante));
    if (directo && (directo.found === true || !data)) { data = directo; fuente = "Consulta de Procesos de la Rama Judicial"; }
  }

  if (!data) {
    if (r && !r.ok) console.error(`[api/consulta] la fuente respondió ${r.status}`);
    if (r?.status === 429) return error(429, "Se alcanzó el límite de consultas por ahora. Intente más tarde.");
    if (r && (r.status === 401 || r.status === 403)) return error(502, "El servicio de consulta rechazó la credencial configurada.");
    if (fallaRed === "TimeoutError" || fallaRed === "AbortError") {
      return error(504, "La Consulta de Procesos de la Rama Judicial está tardando más de lo normal. Intente de nuevo en unos minutos o consulte directamente en el portal oficial.");
    }
    if (fallaRed) return error(502, "No fue posible conectar con el servicio de consulta. Intente de nuevo o consulte directamente en la Consulta de Procesos de la Rama Judicial.");
    return error(502, "La fuente devolvió un error. Consulte directamente en la Consulta de Procesos de la Rama Judicial.");
  }

  const consultado = new Date().toISOString();
  const casosReserva = Array.isArray(data.cases) ? data.cases : [];
  if ([data, data.process, data.details, data.primary_case, ...casosReserva].some(v => objeto(v) && v.is_private === true)) {
    return Response.json({ ok: true, reservado: true, mensaje: "Reservado en la fuente oficial" }, { headers: { "Cache-Control": "no-store" } });
  }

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
  const acciones = (data.actions as Json[]).filter(a => a.is_private !== true);

  const resultado = {
    ok: true,
    encontrado: true,
    radicado,
    consultado,
    fuente,
    enlace: samai ? enlaceSeguro(detalles.documents_url) : "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion",
    reservado: (samai ? proceso : principal).is_private === true,
    despacho: texto(samai ? detalles.office ?? detalles.court : principal.court),
    ponente: texto(samai ? detalles.judge : principal.reporting_judge),
    subclase: texto(samai ? detalles.subclass : casos[0]?.proceeding_subclass),
    ubicacion: texto(samai ? null : casos[0]?.file_location),
    contenido: texto(samai ? proceso.subject : casos[0]?.subject),
    etapa: texto(samai ? detalles.stage : null),
    enlaceOficial: samai ? enlaceSeguro(proceso.official_url) : null,
    partes: samai
      ? (Array.isArray(data.parties) ? data.parties.filter(objeto).filter(p => p.is_private !== true).map((p) => ({ rol: texto(p.role), nombre: texto(p.name) })) : [])
      : (texto(casos[0]?.parties_text) ?? "").split("|").map((s) => s.trim()).filter(Boolean).map((s) => { const k = s.indexOf(":"); return { rol: k > 0 ? s.slice(0, k).trim() : null, nombre: (k > 0 ? s.slice(k + 1) : s).trim() }; }),
    departamento: texto(principal.department),
    tipo: texto(samai ? detalles.process_type : casos[0]?.proceeding_type),
    clase: texto(samai ? proceso.clase : casos[0]?.proceeding_class),
    fechaRadicacion: texto(samai ? detalles.filing_date : principal.start_date),
    ultimaActuacion: texto(samai ? data.last_action_date : principal.last_action_date),
    totalActuaciones: samai && typeof data.total === "number" ? data.total : typeof (data.pagination as Json | undefined)?.total === "number" ? (data.pagination as Json).total : acciones.length,
    actuaciones: acciones.map((a) => ({
      idExterno: a.id == null ? null : String(a.id),
      orden: typeof a.sequence === "number" ? a.sequence : null,
      fecha: texto(a.action_date),
      tipo: texto(a.action_type),
      anotacion: texto(a.note),
      inicioTermino: texto(a.start_date),
      finTermino: texto(a.end_date),
      registrada: texto(samai ? a.registered_at : a.registered_date),
      conDocumentos: samai ? typeof a.attachments === "number" && a.attachments > 0 : a.has_documents === true,
      documentos: samai && typeof a.attachments === "number" ? a.attachments : null,
      anexos: Array.isArray(a.attachments) ? a.attachments.filter(objeto).filter(a => a.is_private !== true && enlaceSeguro(a.url ?? a.document_url)).map(a => ({ nombre: texto(a.name ?? a.title) ?? "Documento publicado", url: enlaceSeguro(a.url ?? a.document_url) })) : [],
    })),
  };

  if (acciones.length < data.actions.length) resultado.totalActuaciones = acciones.length;

  return Response.json(resultado, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
