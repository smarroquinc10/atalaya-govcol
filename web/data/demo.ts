/*
  Datos de DEMOSTRACIÓN. Todo es ficticio: radicados, partes, despachos y textos.
  Ningún dato corresponde a un proceso real. No agregar datos reales aquí.
  Los enlaces llevan a la página pública de cada plataforma, no a un expediente.
*/

export type FuenteId =
  | "correo"
  | "sgde"
  | "samai"
  | "cpnu"
  | "publicaciones"
  | "siugj";

export type EstadoFuente = "consultada" | "fallo" | "parcial";

export interface Fuente {
  sinAutomatica?: boolean;
  id: FuenteId;
  nombre: string;
  nombreCompleto: string;
  aporta: string;
  limite: string;
  url?: string;
  estado: EstadoFuente;
  ultimoIntento: string;
  ultimoExito: string;
  detalle: string;
  /** Intentos de la corrida cuando la fuente falló (pista de la corrida en /fuentes). */
  intentos?: string[];
}

export interface Procedencia {
  fuente: FuenteId;
  consultado: string;
  url?: string;
}

export type Categoria =
  | "auto"
  | "audiencia"
  | "termino"
  | "notificacion"
  | "memorial"
  | "reparto"
  | "sentencia"
  | "demanda";

export interface Actuacion {
  id: string;
  /** Nombre de la actuación tal como lo registra la fuente. */
  tipo: string;
  /** Explicación breve en lenguaje claro. */
  claro: string;
  /** Texto original publicado por la fuente. */
  original: string;
  fecha: string;
  categoria: Categoria;
  documento?: { nombre: string; url: string };
  anexos?: { nombre: string; url: string; fecha?: string; lectura?: string }[];
  lecturaEstado?: "Menciona su proceso" | "No menciona su proceso" | "No se pudo leer el documento";
  procedencias: Procedencia[];
  novedad?: boolean;
  paraRevisar?: boolean;
  /** Las fuentes no coinciden en un dato: Atalaya muestra ambas versiones y no decide (AL-09). */
  discrepancia?: { campo: string; versiones: { fuente: FuenteId; valor: string }[] };
}

export interface Proceso {
  fechaInicio?: string; faseDemo?: string; finEstimadoDemo?: string; vencimientoDemo?: string;
  id: string;
  /** Nombre corto para reconocer el proceso. Sin nombres de personas (lenguaje.md 3.2). */
  alias: string;
  radicado: string;
  despacho: string;
  ciudad: string;
  especialidad: string;
  clase: string;
  demandante: string;
  demandado: string;
  plataforma: { nombre: string; url: string };
  fuentes: FuenteId[];
  nuevo?: boolean;
  /** Fuente aplicable que no se pudo consultar en la corrida de hoy. */
  sinConsultar?: FuenteId;
  actuaciones: Actuacion[];
}

export interface Evento {
  id: string;
  procesoId: string;
  tipo: "audiencia" | "termino";
  titulo: string;
  inicio?: string;
  fin?: string;
  lugar?: string;
  /** Texto del término tal como lo publica la fuente. */
  textoFuente: string;
  /** Solo si la fuente publica las fechas del término; Atalaya no las calcula. */
  desdeSegunFuente?: string;
  venceSegunFuente?: string;
  /** Actuación de la que se tomó la fecha (enlace “Abrir la actuación”). */
  actuacionId?: string;
  procedencia: Procedencia;
}

/** Corrida de la demostración: viernes 11 de diciembre de 2026, hora de Bogotá. */
export const CORRIDA = {
  fecha: "2026-12-11T06:40:00-05:00",
  inicio: "2026-12-11T06:00:00-05:00",
  fin: "2026-12-11T06:40:00-05:00",
};

const URL = {
  cpnu: "https://consultaprocesos.ramajudicial.gov.co/Procesos/NumeroRadicacion",
  samai: "https://samai.consejodeestado.gov.co/",
  publicaciones: "https://publicacionesprocesales.ramajudicial.gov.co/",
  rama: "https://www.ramajudicial.gov.co/",
};

export const FUENTES: Fuente[] = [
  {
    id: "correo",
    sinAutomatica: true,
    nombre: "Correo",
    nombreCompleto: "Correo electrónico del abogado",
    aporta: "Citaciones, enlaces a audiencias virtuales y oficios que los despachos envían al buzón.",
    limite: "Los enlaces llegan dispersos y algunos vencen.",
    estado: "consultada",
    ultimoIntento: "2026-12-11T06:02:00-05:00",
    ultimoExito: "2026-12-11T06:02:00-05:00",
    detalle: "Sin consulta automática. Solo avisos que usted reenvía con autorización; los datos visibles son ficticios.",
  },
  {
    id: "sgde",
    sinAutomatica: true,
    nombre: "SGDE",
    nombreCompleto: "Sistema de Gestión de Documentos Electrónicos",
    aporta: "El expediente electrónico: demanda, autos, memoriales y actas.",
    limite: "No se actualiza en tiempo real.",
    url: URL.rama,
    estado: "consultada",
    ultimoIntento: "2026-12-11T06:08:00-05:00",
    ultimoExito: "2026-12-11T06:08:00-05:00",
    detalle: "Sin consulta automática. Atalaya conserva los enlaces que usted registra; consulte el expediente en la fuente.",
  },
  {
    id: "samai",
    nombre: "SAMAI",
    nombreCompleto: "Sistema de gestión judicial de lo contencioso administrativo",
    aporta: "Actuaciones y expediente de la jurisdicción de lo contencioso administrativo.",
    limite: "El acceso al expediente se pide proceso por proceso.",
    url: URL.samai,
    estado: "fallo",
    ultimoIntento: "2026-12-11T06:20:00-05:00",
    ultimoExito: "2026-12-10T18:05:00-05:00",
    detalle: "La plataforma no respondió a las 06:00 ni al reintento de las 06:20. Próximo reintento: 06:50 · intento 3 de 5.",
    intentos: ["2026-12-11T06:00:00-05:00", "2026-12-11T06:20:00-05:00"],
  },
  {
    id: "cpnu",
    nombre: "CPNU",
    nombreCompleto: "Consulta de Procesos Nacional Unificada",
    aporta: "Datos del proceso y registro de actuaciones.",
    limite: "No todos los procesos registran sus actuaciones aquí.",
    url: URL.cpnu,
    estado: "consultada",
    ultimoIntento: "2026-12-11T06:15:00-05:00",
    ultimoExito: "2026-12-11T06:15:00-05:00",
    detalle: "Consultada mediante la API de Croma.",
  },
  {
    id: "publicaciones",
    sinAutomatica: true,
    nombre: "Publicaciones Procesales",
    nombreCompleto: "Portal de Publicaciones Procesales",
    aporta: "Estados electrónicos, autos y traslados publicados por cada despacho.",
    limite: "No permite filtrar por radicado ni incluye publicaciones anteriores al 14 de mayo de 2024.",
    url: URL.publicaciones,
    estado: "consultada",
    ultimoIntento: "2026-12-11T06:24:00-05:00",
    ultimoExito: "2026-12-11T06:24:00-05:00",
    detalle: "Sin consulta automática por las condiciones de uso. Abra el portal filtrado por despacho y fecha; los estados mostrados aquí son ficticios.",
  },
  {
    id: "siugj",
    sinAutomatica: true,
    nombre: "SIUGJ",
    nombreCompleto: "Gestor del Sistema Integrado Único de Gestión Judicial",
    aporta: "Actuaciones y audiencias de los procesos que ya migraron.",
    limite: "Por ahora solo cubre la especialidad laboral.",
    url: URL.rama,
    estado: "consultada",
    ultimoIntento: "2026-12-11T06:31:00-05:00",
    ultimoExito: "2026-12-11T06:31:00-05:00",
    detalle: "Sin consulta automática. Revise la fuente oficial para los procesos que ya migraron.",
  },
];

export function fuente(id: FuenteId): Fuente {
  const f = FUENTES.find((x) => x.id === id);
  if (!f) throw new Error(`Fuente desconocida: ${id}`);
  return f;
}

/**
 * Historial FICTICIO de las últimas mañanas, solo para la demostración de /fuentes.
 * “con” = la fuente respondió con actuaciones; “sin” = respondió sin actuaciones;
 * “fallo” = no se pudo consultar. No proviene de ninguna medición real.
 */
export type ResultadoManana = "con" | "sin" | "fallo";

export const REINTENTOS_DEMO = { proximo: '06:50', intento: 2, maximo: 5,
  historial: [{ hora: '06:00', resultado: 'Corrida inicial: sin respuesta' }, { hora: '06:20', resultado: 'Reintento 1: sin respuesta' }] };

const MANANAS = ["2026-12-02", "2026-12-03", "2026-12-04", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"];
const PATRON: Record<FuenteId, string> = {
  correo: "csccccsc",
  sgde: "scsccscs",
  samai: "csscfscf",
  cpnu: "cccsccsc",
  publicaciones: "ccsccccc",
  siugj: "ssfssscs",
};

export const HISTORIAL: Record<FuenteId, { fecha: string; resultado: ResultadoManana }[]> = Object.fromEntries(
  (Object.keys(PATRON) as FuenteId[]).map((id) => [
    id,
    MANANAS.map((fecha, i) => {
      const c = PATRON[id][i] ?? "s";
      return { fecha, resultado: c === "c" ? "con" : c === "f" ? "fallo" : "sin" } as const;
    }),
  ]),
) as Record<FuenteId, { fecha: string; resultado: ResultadoManana }[]>;
