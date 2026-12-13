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
    detalle: "La plataforma no respondió a las 06:00 ni al reintento de las 06:20. Próximo reintento: 06:50 · intento 2 de 5.",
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
    limite: "Se filtra por despacho y fecha, no por radicado. Cubre desde el 14 de mayo de 2024.",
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

const H = (h: string) => `2026-12-11T${h}:00-05:00`;
const p = (fuente: FuenteId, hora: string, url?: string): Procedencia => ({
  fuente,
  consultado: H(hora),
  url,
});

export const PROCESOS: Proceso[] = [
  {
    id: "verbal-bogota-012",
    fechaInicio: "2025-03-04", faseDemo: "audiencia inicial", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2027-01-20",
    alias: "Responsabilidad contractual, Bogotá",
    radicado: "11001310301220259045600",
    despacho: "Juzgado 12 Civil del Circuito",
    ciudad: "Bogotá",
    especialidad: "Civil",
    clase: "Verbal de responsabilidad civil contractual",
    demandante: "Inversiones Ejemplo S.A.S.",
    demandado: "Constructora Ficticia del Norte S.A.S.",
    plataforma: { nombre: "SGDE", url: URL.rama },
    fuentes: ["sgde", "cpnu", "publicaciones"],
    actuaciones: [
      {
        id: "a1",
        tipo: "Demanda",
        claro: "Se presentó la demanda.",
        original: "Demanda verbal de mayor cuantía con 14 anexos.",
        fecha: "2025-03-04",
        categoria: "demanda",
        documento: { nombre: "01Demanda.pdf", url: URL.rama },
        procedencias: [p("sgde", "06:08", URL.rama)],
      },
      {
        id: "a2",
        tipo: "Acta de reparto",
        claro: "El caso se asignó a este juzgado.",
        original: "Reparto efectuado por la Oficina Judicial. Secuencia 90456.",
        fecha: "2025-03-05",
        categoria: "reparto",
        documento: { nombre: "02ActaReparto.pdf", url: URL.rama },
        procedencias: [p("sgde", "06:08", URL.rama), p("cpnu", "06:15", URL.cpnu)],
        discrepancia: {
          campo: "fecha del reparto",
          versiones: [
            { fuente: "sgde", valor: "5 mar. 2025" },
            { fuente: "cpnu", valor: "6 mar. 2025" },
          ],
        },
      },
      {
        id: "a3",
        tipo: "Auto admisorio",
        claro: "El juez aceptó estudiar la demanda.",
        original: "Admítase la demanda verbal de mayor cuantía. Notifíquese a la parte demandada y córrase traslado por el término de veinte (20) días.",
        fecha: "2025-04-02",
        categoria: "auto",
        documento: { nombre: "03AutoAdmisorio.pdf", url: URL.rama },
        procedencias: [p("sgde", "06:08", URL.rama), p("cpnu", "06:15", URL.cpnu)],
      },
      {
        id: "a4",
        tipo: "Traslado de la demanda",
        claro: "Se entregó la demanda a la otra parte para que responda.",
        original: "Traslado de la demanda y sus anexos a la parte demandada.",
        fecha: "2025-04-21",
        categoria: "termino",
        documento: { nombre: "04Traslado.pdf", url: URL.rama },
        procedencias: [p("sgde", "06:08", URL.rama)],
      },
      {
        id: "a5",
        tipo: "Envío de notificación personal",
        claro: "La parte demandada quedó notificada.",
        original: "Notificación personal a la demandada mediante mensaje de datos (art. 8, Ley 2213 de 2022).",
        fecha: "2025-04-28",
        categoria: "notificacion",
        documento: { nombre: "05ConstanciaNotificacion.pdf", url: URL.rama },
        procedencias: [p("sgde", "06:08", URL.rama), p("cpnu", "06:15", URL.cpnu)],
      },
      {
        id: "a6",
        tipo: "Contestación de la demanda",
        claro: "La parte demandada respondió y propuso excepciones.",
        original: "Memorial de contestación con excepciones de mérito.",
        fecha: "2025-05-26",
        categoria: "memorial",
        documento: { nombre: "06Contestacion.pdf", url: URL.rama },
        procedencias: [p("sgde", "06:08", URL.rama)],
      },
      {
        id: "a7",
        tipo: "Auto fija fecha de audiencia",
        claro: "El juez programó la audiencia inicial.",
        original: "Se fija el día tres (3) de febrero de 2027 a las 9:00 a. m. para llevar a cabo la audiencia inicial de que trata el artículo 372 del CGP, de manera virtual.",
        fecha: "2026-12-10",
        categoria: "audiencia",
        documento: { nombre: "07AutoFijaFecha.pdf", url: URL.rama },
        procedencias: [p("cpnu", "06:15", URL.cpnu), p("publicaciones", "06:24", URL.publicaciones)],
        novedad: true,
        paraRevisar: true,
      },
    ],
  },
  {
    id: "laboral-medellin-004",
    fechaInicio: "2024-08-01", faseDemo: "audiencia de trámite y juzgamiento", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2026-12-18",
    alias: "Ordinario laboral, Medellín",
    radicado: "05001310500420249011200",
    despacho: "Juzgado 4 Laboral del Circuito",
    ciudad: "Medellín",
    especialidad: "Laboral",
    clase: "Ordinario laboral de primera instancia",
    demandante: "Ana Prueba Gómez",
    demandado: "Comercializadora Modelo S.A.S.",
    plataforma: { nombre: "SIUGJ", url: URL.rama },
    fuentes: ["siugj", "cpnu", "correo"],
    actuaciones: [
      {
        id: "b1",
        tipo: "Auto admite demanda",
        claro: "El juez aceptó estudiar la demanda.",
        original: "Admítase la demanda ordinaria laboral de primera instancia.",
        fecha: "2024-08-12",
        categoria: "auto",
        documento: { nombre: "AutoAdmisorio.pdf", url: URL.rama },
        procedencias: [p("siugj", "06:31", URL.rama)],
      },
      {
        id: "b2",
        tipo: "Audiencia de conciliación",
        claro: "Se intentó un acuerdo entre las partes, sin éxito.",
        original: "Audiencia del art. 77 del C.P.T.S.S. Se declara fracasada la conciliación.",
        fecha: "2025-02-18",
        categoria: "audiencia",
        procedencias: [p("siugj", "06:31", URL.rama)],
      },
      {
        id: "b3",
        tipo: "Auto reprograma audiencia",
        claro: "Cambió la fecha de la audiencia de juicio.",
        original: "Por necesidad del servicio se reprograma la audiencia de trámite y juzgamiento para el catorce (14) de enero de 2027 a las 2:00 p. m.",
        fecha: "2026-12-10",
        categoria: "audiencia",
        documento: { nombre: "AutoReprograma.pdf", url: URL.rama },
        procedencias: [p("siugj", "06:31", URL.rama), p("correo", "06:02")],
        novedad: true,
        paraRevisar: true,
      },
    ],
  },
  {
    id: "nulidad-cali-007",
    fechaInicio: "2025-05-12", faseDemo: "traslado y contestación", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2026-12-11",
    alias: "Nulidad y restablecimiento, Cali",
    radicado: "76001333300720259007800",
    despacho: "Juzgado 7 Administrativo del Circuito",
    ciudad: "Cali",
    especialidad: "Contencioso administrativo",
    clase: "Nulidad y restablecimiento del derecho",
    demandante: "Carlos Ejemplo Ruiz",
    demandado: "Entidad Territorial Demo",
    plataforma: { nombre: "SAMAI", url: URL.samai },
    fuentes: ["samai"],
    sinConsultar: "samai",
    actuaciones: [
      {
        id: "c1",
        tipo: "Auto admite demanda",
        claro: "El juez aceptó estudiar la demanda.",
        original: "Admítase la demanda de nulidad y restablecimiento del derecho.",
        fecha: "2025-06-09",
        categoria: "auto",
        procedencias: [{ fuente: "samai", consultado: "2026-12-10T18:05:00-05:00", url: URL.samai }],
      },
      {
        id: "c2",
        tipo: "Contestación de la demanda",
        claro: "La entidad demandada respondió.",
        original: "Memorial de contestación de la entidad demandada.",
        fecha: "2025-09-15",
        categoria: "memorial",
        procedencias: [{ fuente: "samai", consultado: "2026-12-10T18:05:00-05:00", url: URL.samai }],
      },
    ],
  },
  {
    id: "ejecutivo-barranquilla-015",
    fechaInicio: "2025-02-03", faseDemo: "ejecución", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2026-12-10",
    alias: "Ejecutivo de cooperativa, Barranquilla",
    radicado: "08001400301520259023300",
    despacho: "Juzgado 15 Civil Municipal",
    ciudad: "Barranquilla",
    especialidad: "Civil",
    clase: "Ejecutivo singular de menor cuantía",
    demandante: "Cooperativa Ejemplar de Ahorro",
    demandado: "Luis Ficticio Pérez",
    plataforma: { nombre: "Publicaciones Procesales", url: URL.publicaciones },
    fuentes: ["publicaciones", "cpnu"],
    actuaciones: [
      {
        id: "d1",
        tipo: "Radicación de demanda",
        claro: "Se presentó la demanda ejecutiva.",
        original: "Demanda ejecutiva con pagaré como título.",
        fecha: "2025-10-20",
        categoria: "demanda",
        procedencias: [p("cpnu", "06:15", URL.cpnu)],
      },
      {
        id: "d2",
        tipo: "Auto libra mandamiento de pago",
        claro: "El juez ordenó al demandado pagar la deuda.",
        original: "Líbrese mandamiento de pago a favor de la demandante. El demandado cuenta con cinco (5) días para pagar y diez (10) días para proponer excepciones, contados desde la notificación.",
        fecha: "2026-12-10",
        categoria: "auto",
        documento: { nombre: "Estado-2026-12-10.pdf", url: URL.publicaciones },
        procedencias: [p("publicaciones", "06:24", URL.publicaciones), p("cpnu", "06:15", URL.cpnu)],
        novedad: true,
        paraRevisar: true,
      },
      {
        id: "d3",
        tipo: "Auto decreta medidas cautelares",
        claro: "El juez ordenó embargos para asegurar el pago.",
        original: "Decrétese el embargo y retención de los dineros depositados en cuentas del demandado, limitado a la suma indicada.",
        fecha: "2026-12-10",
        categoria: "auto",
        documento: { nombre: "Estado-2026-12-10.pdf", url: URL.publicaciones },
        procedencias: [p("publicaciones", "06:24", URL.publicaciones)],
        novedad: true,
      },
    ],
  },
  {
    id: "pequenas-causas-bogota-020",
    fechaInicio: "2025-10-10", faseDemo: "audiencia única", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2027-01-20",
    alias: "Mínima cuantía, Bogotá",
    radicado: "11001418902020259056700",
    despacho: "Juzgado 20 de Pequeñas Causas y Competencia Múltiple",
    ciudad: "Bogotá",
    especialidad: "Civil",
    clase: "Ejecutivo de mínima cuantía",
    demandante: "Distribuidora Ficticia Ltda.",
    demandado: "Pedro Muestra Díaz",
    plataforma: { nombre: "SGDE", url: URL.rama },
    fuentes: ["correo", "sgde", "cpnu"],
    actuaciones: [
      {
        id: "e1",
        tipo: "Auto libra mandamiento de pago",
        claro: "El juez ordenó al demandado pagar la deuda.",
        original: "Líbrese mandamiento de pago por la suma indicada en la demanda.",
        fecha: "2025-11-03",
        categoria: "auto",
        procedencias: [p("sgde", "06:08", URL.rama)],
      },
      {
        id: "e2",
        tipo: "Citación a audiencia virtual",
        claro: "Lo citan a audiencia por videollamada; el enlace llegó por correo.",
        original: "Se cita a las partes a la audiencia única del art. 392 del CGP el miércoles 16 de diciembre de 2026 a las 10:00 a. m. Enlace de conexión adjunto.",
        fecha: "2026-12-10",
        categoria: "audiencia",
        procedencias: [p("correo", "06:02")],
        novedad: true,
        paraRevisar: true,
      },
    ],
  },
  {
    id: "tutela-cartagena-003",
    fechaInicio: "2026-11-30", faseDemo: "fallo", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2026-12-18",
    alias: "Tutela en salud, Cartagena",
    radicado: "13001310900320269002100",
    despacho: "Juzgado 3 Penal del Circuito con Funciones de Conocimiento",
    ciudad: "Cartagena",
    especialidad: "Constitucional (tutela)",
    clase: "Acción de tutela",
    demandante: "Marta Demo Salas",
    demandado: "EPS Ficticia del Caribe",
    plataforma: { nombre: "CPNU", url: URL.cpnu },
    fuentes: ["cpnu", "correo"],
    nuevo: true,
    actuaciones: [
      {
        id: "f1",
        tipo: "Auto admite tutela",
        claro: "El juez aceptó tramitar la tutela.",
        original: "Admítase la acción de tutela y requiérase a la accionada para que rinda informe en cuarenta y ocho (48) horas.",
        fecha: "2026-11-30",
        categoria: "auto",
        procedencias: [p("cpnu", "06:15", URL.cpnu)],
        novedad: true,
      },
      {
        id: "f2",
        tipo: "Fallo de tutela de primera instancia",
        claro: "El juez decidió la tutela a favor de la accionante.",
        original: "Tutelar el derecho fundamental a la salud. Ordenar a la accionada autorizar el servicio en un término de cuarenta y ocho (48) horas. Esta decisión puede impugnarse dentro de los tres (3) días siguientes a su notificación.",
        fecha: "2026-12-10",
        categoria: "sentencia",
        documento: { nombre: "Fallo.pdf", url: URL.cpnu },
        procedencias: [p("cpnu", "06:15", URL.cpnu), p("correo", "06:02")],
        novedad: true,
        paraRevisar: true,
      },
    ],
  },
  {
    id: "apelacion-medellin-tribunal",
    fechaInicio: "2025-02-05", faseDemo: "segunda instancia", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2026-12-11",
    alias: "Apelación en el Tribunal, Medellín",
    radicado: "05001220300020259089001",
    despacho: "Tribunal Superior, Sala Civil",
    ciudad: "Medellín",
    especialidad: "Civil (segunda instancia)",
    clase: "Apelación de sentencia",
    demandante: "Transportes Ejemplo S.A.",
    demandado: "Aseguradora Ficticia S.A.",
    plataforma: { nombre: "CPNU", url: URL.cpnu },
    fuentes: ["cpnu", "publicaciones"],
    actuaciones: [
      {
        id: "g1",
        tipo: "Reparto en segunda instancia",
        claro: "El recurso llegó al Tribunal.",
        original: "Reparto del recurso de apelación a la Sala Civil.",
        fecha: "2026-11-24",
        categoria: "reparto",
        procedencias: [p("cpnu", "06:15", URL.cpnu)],
      },
      {
        id: "g2",
        tipo: "Auto admite recurso de apelación",
        claro: "El Tribunal aceptó estudiar la apelación.",
        original: "Admítase el recurso de apelación. Ejecutoriado este auto, el apelante cuenta con cinco (5) días para sustentar (art. 12, Ley 2213 de 2022).",
        fecha: "2026-12-10",
        categoria: "auto",
        documento: { nombre: "Estado-2026-12-10.pdf", url: URL.publicaciones },
        procedencias: [p("cpnu", "06:15", URL.cpnu), p("publicaciones", "06:24", URL.publicaciones)],
        novedad: true,
      },
    ],
  },
  {
    id: "familia-bucaramanga-002",
    fechaInicio: "2025-05-06", faseDemo: "notificación", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2026-12-10",
    alias: "Sociedad conyugal, Bucaramanga",
    radicado: "68001311000220259004400",
    despacho: "Juzgado 2 de Familia del Circuito",
    ciudad: "Bucaramanga",
    especialidad: "Familia",
    clase: "Liquidación de sociedad conyugal",
    demandante: "Parte Ficticia Uno",
    demandado: "Parte Ficticia Dos",
    plataforma: { nombre: "SGDE", url: URL.rama },
    fuentes: ["sgde", "cpnu"],
    actuaciones: [
      {
        id: "h1",
        tipo: "Auto admite demanda",
        claro: "El juez aceptó estudiar la demanda.",
        original: "Admítase la demanda de liquidación de sociedad conyugal.",
        fecha: "2025-07-14",
        categoria: "auto",
        procedencias: [p("sgde", "06:08", URL.rama)],
      },
      {
        id: "h2",
        tipo: "Auto ordena emplazamiento",
        claro: "Se publicará un aviso para citar a los acreedores.",
        original: "Ordénase el emplazamiento de los acreedores de la sociedad conyugal.",
        fecha: "2026-10-29",
        categoria: "notificacion",
        procedencias: [p("sgde", "06:08", URL.rama), p("cpnu", "06:15", URL.cpnu)],
      },
    ],
  },
  {
    id: "civil-manizales-001",
    fechaInicio: "2023-04-10", faseDemo: "pruebas", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2027-01-20",
    alias: "Pertenencia, Manizales",
    radicado: "17001310300120239015000",
    despacho: "Juzgado 1 Civil del Circuito",
    ciudad: "Manizales",
    especialidad: "Civil",
    clase: "Verbal de pertenencia",
    demandante: "Asociación Ejemplo de Vivienda",
    demandado: "Personas indeterminadas",
    plataforma: { nombre: "CPNU", url: URL.cpnu },
    fuentes: ["cpnu", "publicaciones"],
    actuaciones: [
      {
        id: "i1",
        tipo: "Inspección judicial",
        claro: "El juez visitó el inmueble.",
        original: "Diligencia de inspección judicial al predio objeto de la demanda.",
        fecha: "2026-09-17",
        categoria: "audiencia",
        procedencias: [p("cpnu", "06:15", URL.cpnu)],
      },
    ],
  },
  {
    id: "laboral-cucuta-002",
    fechaInicio: "2025-11-01", faseDemo: "admisión", finEstimadoDemo: "2027-06-30", vencimientoDemo: "2026-12-18",
    alias: "Laboral de única instancia, Cúcuta",
    radicado: "54001310500220259001100",
    despacho: "Juzgado 2 Laboral del Circuito",
    ciudad: "Cúcuta",
    especialidad: "Laboral",
    clase: "Ordinario laboral de única instancia",
    demandante: "Jorge Ejemplo Mora",
    demandado: "Servicios Demo S.A.S.",
    plataforma: { nombre: "SIUGJ", url: URL.rama },
    fuentes: ["siugj", "cpnu"],
    actuaciones: [
      {
        id: "j1",
        tipo: "Auto admite demanda",
        claro: "El juez aceptó estudiar la demanda.",
        original: "Admítase la demanda ordinaria laboral de única instancia.",
        fecha: "2026-11-05",
        categoria: "auto",
        procedencias: [p("siugj", "06:31", URL.rama)],
      },
    ],
  },
];

// Versión de ejemplos con estados consecutivos: ninguna publicación se descarta por relevancia.
const ESTADOS_FICTICIOS: Actuacion[] = [
  { id: "estado-09", tipo: "Fijación en estado", fecha: "2026-12-09", categoria: "notificacion", novedad: true,
    lecturaEstado: "Menciona su proceso", original: "Ejemplo ficticio: se notifica el auto que fija audiencia para el proceso de esta ficha.", claro: "Este estado ficticio incluye su proceso.", procedencias: [p("publicaciones", "06:24", URL.publicaciones)],
    anexos: [{ nombre: "Estado ficticio del 9 de diciembre", fecha: "2026-12-09", url: "https://example.com/estado-ficticio-09.pdf" }, { nombre: "Auto ficticio notificado por estado", fecha: "2026-12-09", url: "https://example.com/auto-ficticio-09.pdf" }] },
  { id: "estado-10", tipo: "Fijación en estado", fecha: "2026-12-10", categoria: "notificacion", novedad: true,
    lecturaEstado: "No menciona su proceso", original: "Estado ficticio de otro proceso, conservado para la revisión del despacho.", claro: "La lectura ficticia no encontró el radicado; el estado permanece visible.", procedencias: [p("publicaciones", "06:24", URL.publicaciones)],
    anexos: [{ nombre: "Estado ficticio del 10 de diciembre", fecha: "2026-12-10", url: "https://example.com/estado-ficticio-10.pdf" }] },
  { id: "estado-11", tipo: "Fijación en estado", fecha: "2026-12-11", categoria: "notificacion", novedad: true,
    lecturaEstado: "No se pudo leer el documento", original: "Documento ficticio sin texto legible.", claro: "No sabemos si el estado menciona su proceso; revise los anexos.", procedencias: [p("publicaciones", "06:24", URL.publicaciones)],
    anexos: [{ nombre: "Estado ficticio sin texto", fecha: "2026-12-11", url: "https://example.com/estado-ficticio-11.pdf", lectura: "No se pudo leer" }, { nombre: "Auto ficticio adjunto sin lectura", fecha: "2026-12-11", url: "https://example.com/auto-ficticio-11.pdf", lectura: "No se pudo leer" }] },
];
PROCESOS[0].actuaciones.push(...ESTADOS_FICTICIOS);

export const EVENTOS: Evento[] = [
  {
    id: "ev1",
    procesoId: "pequenas-causas-bogota-020",
    tipo: "audiencia",
    titulo: "Audiencia única (art. 392 CGP)",
    actuacionId: "e2",
    inicio: "2026-12-16T10:00:00-05:00",
    fin: "2026-12-16T12:00:00-05:00",
    lugar: "Virtual. El enlace está en el correo del despacho.",
    textoFuente: "Se cita a las partes a la audiencia única del art. 392 del CGP el miércoles 16 de diciembre de 2026 a las 10:00 a. m.",
    procedencia: p("correo", "06:02"),
  },
  {
    id: "ev2",
    procesoId: "tutela-cartagena-003",
    tipo: "termino",
    titulo: "Término para impugnar el fallo de tutela",
    actuacionId: "f2",
    textoFuente: "Esta decisión puede impugnarse dentro de los tres (3) días siguientes a su notificación.",
    procedencia: p("cpnu", "06:15", URL.cpnu),
  },
  {
    id: "ev3",
    procesoId: "ejecutivo-barranquilla-015",
    tipo: "termino",
    titulo: "Términos para pagar y para proponer excepciones",
    actuacionId: "d2",
    textoFuente: "El demandado cuenta con cinco (5) días para pagar y diez (10) días para proponer excepciones, contados desde la notificación.",
    procedencia: p("publicaciones", "06:24", URL.publicaciones),
  },
  {
    id: "ev4",
    procesoId: "apelacion-medellin-tribunal",
    tipo: "termino",
    titulo: "Término para sustentar la apelación",
    actuacionId: "g2",
    textoFuente: "Traslado para sustentar el recurso de apelación. Fecha inicial: 16 de diciembre de 2026. Fecha final: 22 de diciembre de 2026.",
    desdeSegunFuente: "2026-12-16",
    venceSegunFuente: "2026-12-22",
    procedencia: p("publicaciones", "06:24", URL.publicaciones),
  },
  {
    id: "ev5",
    procesoId: "laboral-medellin-004",
    tipo: "audiencia",
    titulo: "Audiencia de trámite y juzgamiento",
    actuacionId: "b3",
    inicio: "2027-01-14T14:00:00-05:00",
    fin: "2027-01-14T17:00:00-05:00",
    lugar: "Sala virtual del despacho.",
    textoFuente: "Se reprograma la audiencia de trámite y juzgamiento para el catorce (14) de enero de 2027 a las 2:00 p. m.",
    procedencia: p("siugj", "06:31", URL.rama),
  },
  {
    id: "ev6",
    procesoId: "verbal-bogota-012",
    tipo: "audiencia",
    titulo: "Audiencia inicial (art. 372 CGP)",
    actuacionId: "a7",
    inicio: "2027-02-03T09:00:00-05:00",
    fin: "2027-02-03T12:00:00-05:00",
    lugar: "Virtual.",
    textoFuente: "Se fija el día tres (3) de febrero de 2027 a las 9:00 a. m. para llevar a cabo la audiencia inicial de que trata el artículo 372 del CGP",
    procedencia: p("cpnu", "06:15", URL.cpnu),
  },
];

export function fuente(id: FuenteId): Fuente {
  const f = FUENTES.find((x) => x.id === id);
  if (!f) throw new Error(`Fuente desconocida: ${id}`);
  return f;
}

export function proceso(id: string): Proceso | undefined {
  return PROCESOS.find((x) => x.id === id);
}

export function resumenDelDia() {
  const conNovedad = PROCESOS.filter((x) => x.actuaciones.some((a) => a.novedad));
  const novedades = PROCESOS.flatMap((x) => x.actuaciones.filter((a) => a.novedad));
  return {
    procesos: PROCESOS.length,
    conNovedad: conNovedad.length,
    nuevos: PROCESOS.filter((x) => x.nuevo).length,
    actuaciones: novedades.length,
    audiencias: novedades.filter((a) => a.categoria === "audiencia").length,
    terminos: EVENTOS.filter((e) => e.tipo === "termino").length,
    paraRevisar: novedades.filter((a) => a.paraRevisar).length,
    sinConsultar: PROCESOS.filter((x) => x.sinConsultar).length,
    fuentesOk: FUENTES.filter((f) => !f.sinAutomatica && f.estado !== "fallo").length,
    fuentesTotal: FUENTES.filter(f => !f.sinAutomatica).length,
  };
}

/**
 * Historial FICTICIO de las últimas mañanas, solo para la demostración de /fuentes.
 * “con” = la fuente respondió con actuaciones; “sin” = respondió sin actuaciones;
 * “fallo” = no se pudo consultar. No proviene de ninguna medición real.
 */
export type ResultadoManana = "con" | "sin" | "fallo";

/** Seis términos ficticios; fecha de referencia explícita para la demostración. */
export const FECHA_TERMINOS_DEMO = '2026-12-11';
export const TERMINOS: import('../lib/terminos').Termino[] = [7, 2, 3, 1, 1, 2].map((dias, i) => {
  const p = PROCESOS[i % PROCESOS.length];
  const notificacion = i === 4 ? '2026-12-09' : '2026-12-11';
  const apertura = p.actuaciones.filter(a => a.fecha <= notificacion && ['auto', 'audiencia', 'sentencia'].includes(a.categoria)).at(-1)!;
  return { id: `termino-demo-${i}`, radicado: p.radicado, alias: p.alias, despacho: p.despacho,
    actuacion: apertura.tipo, notificacion,
    dias, tipo: i === 5 ? 'calendario' : 'habiles', vacancia: true, suspensiones: [], confirmado: i !== 5,
    norma: 'Artículo 118 del Código General del Proceso', ejemplo: true,
    version: 'CO-L51-1983-v1/vacancia-20dic-10ene-v1/PCSJA26-12615-v1' };
});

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
