const ZONA = "America/Bogota";

/** 11001-31-03-012-2025-90456-00: departamento+municipio, corporación, especialidad, despacho, año, consecutivo, recurso. */
export function formatoRadicado(r: string): string {
  const d = r.replace(/\D/g, "");
  if (d.length !== 23) return r;
  return [d.slice(0, 5), d.slice(5, 7), d.slice(7, 9), d.slice(9, 12), d.slice(12, 16), d.slice(16, 21), d.slice(21, 23)].join("-");
}

export function soloDigitos(r: string): string {
  return r.replace(/\D/g, "");
}

export function esRadicadoValido(r: string): boolean {
  return /^\d{23}$/.test(r.replace(/[\s.-]/g, ""));
}

function aFecha(v: string): Date {
  // Fechas sin hora se interpretan al mediodía de Bogotá para no cambiar de día.
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T12:00:00-05:00`) : new Date(v);
}

export function fechaLarga(v?: string | null): string {
  if (!v || !Number.isFinite(aFecha(v).getTime())) return "Fecha no informada";
  return new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(aFecha(v));
}

export function fecha(v: string): string {
  return new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, day: "numeric", month: "short", year: "numeric" }).format(aFecha(v)).replace(/\./g, "");
}

export function hora(v: string): string {
  return new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, hour: "numeric", minute: "2-digit", hour12: true }).format(aFecha(v));
}

export function fechaHora(v?: string | null): string {
  if (!v || !Number.isFinite(aFecha(v).getTime())) return "Fecha no informada";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return fechaLarga(v);
  return `${fechaLarga(v)}, ${hora(v)} (hora de Colombia)`;
}

export function diaMes(v: string): { dia: string; mes: string; semana: string } {
  const d = aFecha(v);
  return {
    dia: new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, day: "numeric" }).format(d),
    mes: new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, month: "short" }).format(d).replace(/\./g, ""),
    semana: new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, weekday: "long" }).format(d),
  };
}

export function capitalizar(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function plural(n: number, uno: string, varios: string): string {
  return `${n} ${n === 1 ? uno : varios}`;
}

/** Hora en 24 horas, 06:08, como pide DESIGN.md 9.2. Agregue hora de Colombia una vez por pantalla. */
export function hora24(v: string): string {
  return new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(aFecha(v));
}

/** 11 dic. 2026, el formato de DESIGN.md 9.2 (Intl en es-CO da 11 de dic de 2026). */
export function fechaCorta(v: string): string {
  const partes = new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, day: "numeric", month: "short", year: "numeric" }).formatToParts(aFecha(v));
  const de = (t: string) => partes.find((p) => p.type === t)?.value.replace(/\./g, "") ?? "";
  return `${de("day")} ${de("month")}. ${de("year")}`;
}

/** 11 dic. 2026, 06:08 */
export function fechaHora24(v: string): string {
  return `${fechaCorta(v)}, ${hora24(v)}`;
}
