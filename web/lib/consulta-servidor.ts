import { sellarResultado } from "./sellos-servidor";
import { emparejarEstados } from "./publicaciones";
import { completarPaginas, radicadoCoincide } from "./paginacion-consulta";
// Solo servidor. Este módulo no se importa desde componentes del navegador.
import type { ActuacionConsulta, Anexo, ResultadoConsulta } from "./cartera";
import { oficial, ipCliente, leerCuerpoLimitado } from './seguridad-consulta';

type Json = Record<string, unknown>;
interface Config { clave?: string; limiteLote: number; limiteDia: number; limiteIp: number }
interface Dependencias { reservar: (ip: string, cantidad: number) => Promise<boolean>; fetch: typeof fetch }
const CPNU = "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion";
const SAMAI = "https://samai.consejodeestado.gov.co/";
const BASE = "https://api.croma.run/co/";
export const MENSAJE_CUPO = "Hoy se alcanzó el cupo de consultas en vivo; vuelva mañana o cargue menos procesos";
const objeto = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const texto = (v: unknown) => typeof v === "string" && v.trim() ? v.trim() : null;
const esSamai = (radicado: string) => ["03", "23", "33"].includes(radicado.slice(5, 7));
const respuesta = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const error = (status: number, mensaje: string) => respuesta({ ok: false, mensaje }, status);
function mismoOrigen(r: Request) {
  const origen = r.headers.get("origin"); const sitio = r.headers.get("sec-fetch-site");
  if (!origen || (sitio && sitio !== "same-origin")) return false;
  try { return new URL(origen).origin === new URL(r.url).origin; } catch { return false; }
}
export function limiteConfigurado(v: string | undefined, defecto: number, maximo = 100000): number {
  const n = Number(v ?? defecto); return Number.isSafeInteger(n) && n > 0 ? Math.min(n, maximo) : defecto;
}
function anexos(v: unknown): Anexo[] {
  if (!Array.isArray(v)) return [];
  return v.filter(objeto).flatMap((a, i) => {
    const url = oficial(a.url ?? a.document_url); if (!url) return [];
    if (a.is_private === true) return [];
    return [{ nombre: texto(a.name ?? a.title) ?? `Adjunto ${i + 1}`, url, fecha: texto(a.date ?? a.fecha) }];
  });
}
function actuacion(a: Json, samai: boolean, documentosUrl: string | null, codigoDespacho: string | null): ActuacionConsulta {
  const adjuntos = anexos(a.attachments);
  return { codigoDespacho, documentos: typeof a.attachments === "number" ? a.attachments : null, idExterno: a.id == null ? null : String(a.id), anotacion: texto(a.note), orden: typeof a.sequence === "number" ? a.sequence : null, fecha: texto(a.action_date), tipo: texto(a.action_type), inicioTermino: texto(a.start_date), finTermino: texto(a.end_date), registrada: texto(samai ? a.registered_at : a.registered_date), conDocumentos: samai ? Number(a.attachments) > 0 || adjuntos.length > 0 : a.has_documents === true, anexos: adjuntos, documentosUrl: samai ? documentosUrl : null };
}
function fallo(radicado: string, mensaje = "No se pudo consultar esta fuente."): ResultadoConsulta {
  return { ok: false, radicado, ultimoIntento: new Date().toISOString(), fuente: esSamai(radicado) ? "SAMAI vía Croma" : "Rama Judicial vía Croma", enlace: esSamai(radicado) ? SAMAI : CPNU, mensaje };
}
export function normalizarConsulta(data: unknown, radicado: string): ResultadoConsulta {
  if (!objeto(data) || typeof data.found !== "boolean") return fallo(radicado, "La fuente devolvió un formato inesperado.");
  const samai = esSamai(radicado); const fuente = samai ? "SAMAI vía Croma" : "Rama Judicial vía Croma";
  const base = { ok: true, radicado, consultado: new Date().toISOString(), fuente, enlace: samai ? SAMAI : CPNU };
  if ([data, data.primary_case, data.process, data.details, ...(Array.isArray(data.cases) ? data.cases : [])].some(v => objeto(v) && v.is_private === true)) return { ok: true, reservado: true, mensaje: "Reservado en la fuente oficial" };
  if (!radicadoCoincide(data,radicado)) return fallo(radicado, "La fuente devolvió un proceso que no corresponde al radicado consultado.");
  if (!data.found) return { ...base, encontrado: false };
  if (!Array.isArray(data.actions) || !data.actions.every(a => objeto(a) && texto(a.action_type))) return fallo(radicado, "La fuente no entregó actuaciones con un formato válido.");
  return { ...base, ...datosEncontrados(data, samai), encontrado: true, parcial: data.parcial === true, ultimoIntento: base.consultado, ultimaConsultaExitosa: data.parcial === true ? undefined : base.consultado };
}
function datosEncontrados(data: Json, samai: boolean): Partial<ResultadoConsulta> {
  const detalles = objeto(data.details) ? data.details : {};
  const caso = Array.isArray(data.cases) && objeto(data.cases[0]) ? data.cases[0] : {};
  const principal = samai ? detalles : {...caso,...cabeceraCpnu(data)};
  const documentsUrl = oficial(detalles.documents_url);
  const todas = data.actions as Json[];
  const acciones = todas.filter(a => a.is_private !== true);
  const partes = Array.isArray(data.parties) ? data.parties.filter(objeto).filter(p => p.is_private !== true).map(p => ({ rol: texto(p.role), nombre: texto(p.name) })) : (texto(principal.parties_text) ?? '').split('|').map(s=>s.trim()).filter(Boolean).map(s=>{const i=s.indexOf(':');return {rol:i>0?s.slice(0,i).trim():null,nombre:i>0?s.slice(i+1).trim():s};});
  return { codigoDespacho: /^\d{12}$/.test(String(principal.office_code ?? principal.court_code ?? ''))?String(principal.office_code ?? principal.court_code):null, tipo: texto(principal.proceeding_type ?? principal.process_type), clase: texto(principal.proceeding_class ?? (objeto(data.process) ? data.process.clase : null)), subclase: texto(principal.proceeding_subclass ?? principal.subclass), ubicacion: texto(principal.file_location), departamento: texto(principal.department), fechaRadicacion: texto(principal.start_date ?? principal.filing_date), partes, etapa: texto(detalles.stage), enlace: documentsUrl ?? (samai ? SAMAI : CPNU), despacho: texto(principal.office ?? principal.court), ultimaActuacion: texto(samai ? data.last_action_date : principal.last_action_date), totalActuaciones: acciones.length < todas.length ? acciones.length : totalActuaciones(data, acciones.length, samai), actuaciones: emparejarEstados(acciones.map(a => actuacion(a, samai, documentsUrl, texto(principal.office_code ?? principal.court_code)))) };
}
function cabeceraCpnu(data: Json): Json { return objeto(data.primary_case) ? data.primary_case : {}; }
function totalActuaciones(data: Json, recibidas: number, samai: boolean): number { const paginacion = objeto(data.pagination) ? data.pagination : {}; const total = Number(samai ? data.total : paginacion.total); return Number.isSafeInteger(total) && total >= recibidas ? total : recibidas; }

async function leerRadicados(r: Request, lote: boolean, limite: number): Promise<string[] | Response> {
  let cuerpo: unknown;
  try { cuerpo = JSON.parse(await leerCuerpoLimitado(r)); } catch (e) { return e instanceof RangeError ? error(413, "La solicitud supera el tamaño permitido.") : error(400, "La solicitud no es un JSON válido."); }
  if (!objeto(cuerpo)) return error(400, "La solicitud debe ser un objeto JSON.");
  const valores = lote ? cuerpo.radicados : [cuerpo.radicado];
  if (!Array.isArray(valores) || !valores.length || valores.length > limite) return error(422, `Consulte entre 1 y ${limite} procesos por carga. Deje el resto en cola.`);
  if (!valores.every(v => typeof v === "string" && /^\d{23}$/.test(v.replace(/[\s.-]/g, "")))) return error(422, "Cada radicado debe tener 23 dígitos, sin letras.");
  return [...new Set(valores.map(v => v.replace(/[\s.-]/g, "")))];
}

export function crearServicioConsulta(config: Config, deps: Dependencias) {
  async function croma(endpoint: string, body: unknown, tiempo = 55000): Promise<unknown> {
    const r = await deps.fetch(`${BASE}${endpoint}`, { method: "POST", headers: { Authorization: `Bearer ${config.clave}`, "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(tiempo) });
    if (!r.ok) throw new Error(r.status === 429 ? MENSAJE_CUPO : "No se pudo consultar esta fuente.");
    const json: unknown = await r.json(); return objeto(json) ? json.data ?? json : null;
  }
  async function individualFuente(radicado: string, tiempo = 55000): Promise<ResultadoConsulta> {
    try {
      const endpoint = esSamai(radicado) ? "samai/actions/v1" : "rama-judicial/cases-by-radicado/v1";
      const fin = Date.now() + tiempo;
      const cargar = (page: number) => croma(endpoint, {registration_number:radicado, page, per_page:200}, Math.max(1,fin-Date.now()));
      const primera = await cargar(1);
      return normalizarConsulta(objeto(primera) ? await completarPaginas(primera,cargar,radicado) : primera,radicado);
    }
    catch { return fallo(radicado); }
  }
  async function grupoCpnu(radicados: string[]): Promise<ResultadoConsulta[]> {
    if (!radicados.length) return [];
    try {
      const data = await croma("rama-judicial/cases-by-radicado/v1/batch", { items: radicados.map(registration_number => ({ registration_number })) });
      const items = objeto(data) && Array.isArray(data.results) ? data.results.filter(objeto) : [];
      return Promise.all(radicados.map(async (rad, i) => { const coincidencias = items.filter(x => x.index === i); const item = coincidencias.length === 1 ? coincidencias[0] : null; return item?.status === "completed" ? normalizarConsulta(objeto(item.data) ? await completarPaginas(item.data, page => croma("rama-judicial/cases-by-radicado/v1", {registration_number:rad,page}),rad) : item.data, rad) : fallo(rad); }));
    } catch (e) { return radicados.map(rad => fallo(rad, e instanceof Error && e.message === MENSAJE_CUPO ? MENSAJE_CUPO : undefined)); }
  }
  async function autorizar(r: Request, lote: boolean): Promise<Response | string[]> {
    if (!mismoOrigen(r)) return error(403, "La consulta en vivo solo está disponible desde la página de Atalaya.");
    const radicados = await leerRadicados(r, lote, lote ? Math.min(config.limiteLote, 50) : 1);
    if (radicados instanceof Response) return radicados;
    if (!config.clave) return error(503, "La consulta en vivo no está habilitada. Consulte el portal oficial.");
    const ip = ipCliente(r.headers);
    try { if (!await deps.reservar(ip, radicados.length)) return error(429, MENSAJE_CUPO); }
    catch { return error(503, "No se pudo verificar el cupo de consultas. No se realizó la consulta; intente más tarde."); }
    return radicados;
  }
  async function resolverLote(radicados: string[]): Promise<Response> {
    const radicadosCpnu=radicados.filter(rad=>!esSamai(rad));
    const [cpnu, samai] = await Promise.all([grupoCpnu(radicadosCpnu), Promise.all(radicados.filter(esSamai).map(rad => individualFuente(rad,55000)))]);
    const resultados = new Map([...radicadosCpnu.map((rad,i) => [rad, cpnu[i]] as const), ...radicados.filter(esSamai).map((rad,i) => [rad,samai[i]] as const)]);
    return respuesta({ ok: true, resultados: radicados.map(rad => sellarResultado(resultados.get(rad)!)), limite: config.limiteLote });
  }
  async function ejecutar(r: Request, lote: boolean): Promise<Response> {
    const radicados = await autorizar(r, lote);
    if (radicados instanceof Response) return radicados;
    if (lote) return resolverLote(radicados);
    const resultado = await individualFuente(radicados[0]);
    return respuesta(sellarResultado(resultado), resultado.ok ? 200 : 502);
  }
  return { lote: (r: Request) => ejecutar(r, true), individual: (r: Request) => ejecutar(r, false) };
}
