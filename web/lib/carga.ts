import * as XLSX from "xlsx";
import { fechaValida } from "./fechas";

export const COLUMNAS = ["radicado", "alias", "cliente", "responsable (correo)", "tipo de proceso", "fecha de notificación", "días del término", "notas"] as const;
export type DatosFila = Record<string, string>;
export interface FilaCarga { fila: number; radicado: string; datos: DatosFila; estado: "valida" | "error" | "repetida" | "vacia"; mensaje: string }
const TIPOS = ["civil", "familia", "laboral", "contencioso", "tutela", "otro"];
const normalizar = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function erroresDatos(d: DatosFila): string[] {
  const errores: string[] = [];
  if (d["responsable (correo)"] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d["responsable (correo)"])) errores.push("Revise el correo del responsable.");
  if (d["tipo de proceso"] && !TIPOS.includes(d["tipo de proceso"].toLowerCase())) errores.push("Tipo de proceso no reconocido.");
  if (d["fecha de notificación"] && !fechaValida(d["fecha de notificación"])) errores.push("Fecha inválida: use AAAA-MM-DD.");
  if (d["días del término"] && !/^\d{1,4}$/.test(d["días del término"])) errores.push("Los días deben ser un entero entre 0 y 9999.");
  return errores;
}

function validarFila(raw: Record<string, unknown>, fila: number): FilaCarga {
  const datos = Object.fromEntries(COLUMNAS.map(c => [c, String(raw[c] ?? "").trim()]));
  const radicado = datos.radicado.replace(/[\s.-]/g, "");
  const base = { fila, radicado, datos };
  if (Object.values(datos).every(v => !v)) return { ...base, estado: "vacia", mensaje: "Fila vacía: se omite." };
  if (typeof raw.radicado === "number") return { ...base, estado: "error", mensaje: "Excel guardó el radicado como número. Corríjalo desde el original y use una celda de texto: puede haber perdido dígitos." };
  if (!/^\d{23}$/.test(radicado)) return { ...base, estado: "error", mensaje: "El radicado debe tener exactamente 23 dígitos, sin letras." };
  const errores = erroresDatos(datos);
  return { ...base, estado: errores.length ? "error" : "valida", mensaje: errores.join(" ") || "Válido: pendiente de consultar." };
}

export function validarFilas(filas: Record<string, unknown>[], inicio = 1): FilaCarga[] {
  const vistos = new Set<string>();
  return filas.map((raw, i) => {
    const f = validarFila(raw, inicio + i);
    if (f.estado !== "valida") return f;
    if (vistos.has(f.radicado)) return { ...f, estado: "repetida", mensaje: "Repetido: se conserva la primera fila válida y sus datos." };
    vistos.add(f.radicado);
    return f;
  });
}

export function leerPegados(texto: string): FilaCarga[] {
  return validarFilas(texto.split(/[\n\r,;\t]/).map(r => r.trim()).filter(Boolean).map(radicado => ({ radicado })));
}

function nombreColumna(v: unknown): string {
  const n = normalizar(String(v ?? ""));
  if (["radicado", "numero de radicado", "numero de radicacion", "radicacion"].includes(n)) return "radicado";
  return COLUMNAS.find(c => normalizar(c) === n) ?? n;
}

export function leerArchivo(bytes: ArrayBuffer | Uint8Array, csv = false): FilaCarga[] {
  const libro = XLSX.read(bytes, { type: "array", raw: csv, cellDates: false, cellNF: true });
  for (const nombre of libro.SheetNames) {
    const hoja = libro.Sheets[nombre];
    const matriz = XLSX.utils.sheet_to_json<unknown[]>(hoja, { header: 1, range: 0, defval: "", blankrows: true });
    const cabecera = matriz.findIndex(f => f.some(c => nombreColumna(c) === "radicado"));
    if (cabecera < 0) continue;
    const columnas = matriz[cabecera].map(nombreColumna);
    if (columnas.filter(c => c === "radicado").length !== 1) throw new Error("La hoja debe tener una sola columna de radicado.");
    const filas = matriz.slice(cabecera + 1).map((f, fila) => Object.fromEntries(columnas.map((c, i) => [c, valorCelda(c, f[i], hoja[XLSX.utils.encode_cell({ r: cabecera + 1 + fila, c: i })], libro.Workbook?.WBProps?.date1904)])));
    return validarFilas(filas, cabecera + 2);
  }
  // Sin encabezado: se toma la primera columna con números de 23 dígitos.
  for (const nombre of libro.SheetNames) {
    const hoja = libro.Sheets[nombre];
    const matriz = XLSX.utils.sheet_to_json<unknown[]>(hoja, { header: 1, range: 0, defval: "", blankrows: false });
    const ancho = Math.max(0, ...matriz.map(f => f.length));
    for (let c = 0; c < ancho; c++) {
      const celdas = matriz.map(f => String(f[c] ?? "").replace(/[\s.-]/g, ""));
      if (celdas.some(v => /^\d{23}$/.test(v))) {
        return validarFilas(matriz.map(f => ({ radicado: String(f[c] ?? "").trim() })).filter(f => f.radicado !== ""), 1);
      }
      if (matriz.some(f => typeof f[c] === "number" && Number(f[c]) > 1e20)) {
        throw new Error("La columna de radicados quedó guardada como número y Excel recortó dígitos. Formatee esa columna como texto y vuelva a pegar los radicados.");
      }
    }
  }
  throw new Error("No encontramos radicados de 23 dígitos en el archivo. Ponga los radicados en una columna, con o sin el título radicado.");
}

function valorCelda(columna: string, valor: unknown, celda?: XLSX.CellObject, fecha1904?: boolean): unknown {
  if (columna !== "fecha de notificación" || typeof celda?.v !== "number" || !celda.z || !XLSX.SSF.is_date(String(celda.z))) return valor ?? "";
  return XLSX.SSF.format("yyyy-mm-dd", celda.v, { date1904: fecha1904 });
}

export function siguienteTanda(filas: FilaCarga[], consultados: Set<string>, limite: number): FilaCarga[] {
  return filas.filter(f => f.estado === "valida" && !consultados.has(f.radicado)).slice(0, limite);
}

export function plantilla(): DatosFila[] {
  return ["11001310301220259045600", "05001310500420249011200", "76001333300720259007800"].map((radicado, i) => ({
    radicado, alias: `Proceso ficticio ${i + 1}`, cliente: "Cliente Inventado de Ejemplo", "responsable (correo)": "abogada.ficticia@example.com", "tipo de proceso": ["civil", "laboral", "contencioso"][i], "fecha de notificación": "2026-12-11", "días del término": "", notas: "Ejemplo ficticio. Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.",
  }));
}

const textoSeguro=(valor:string)=>/^[\s]*[=+@\-]/.test(valor)?`'${valor}`:valor;
export function crearLibro(filas: DatosFila[]) {
  const libro = XLSX.utils.book_new();
  const corte = new Date().toISOString();
  const seguras = filas.map(f => Object.fromEntries(Object.entries({ ...f, "fecha de corte": corte, "estado de las fuentes": f.estado || "Sin consultar" }).map(([k, v]) => [textoSeguro(k), textoSeguro(v)])));
  const hoja = XLSX.utils.json_to_sheet(seguras, { header: [...COLUMNAS] });
  hoja["!cols"] = COLUMNAS.map(c => ({ wch: c === "radicado" ? 28 : 26 }));
  XLSX.utils.book_append_sheet(libro, hoja, "Procesos");
  return libro;
}

export function descargar(filas: DatosFila[], formato: "xlsx" | "csv", nombre = "atalaya-procesos") {
  XLSX.writeFile(crearLibro(filas), `${nombre}.${formato}`, { bookType: formato });
}
