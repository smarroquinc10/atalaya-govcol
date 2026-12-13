"use client";

import { IconoDescargar } from "./Iconos";

export interface EventoIcs {
  secuencia?: number;
  cancelado?: boolean;
  id: string;
  titulo: string;
  descripcion: string;
  lugar?: string;
  inicio?: string;
  fin?: string;
  /** Día completo (AAAA-MM-DD), solo si la fuente publica la fecha. */
  dia?: string;
  alarmas?: string[];
}

function utc(v: string): string {
  return new Date(v).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapar(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/** Pliega líneas largas a 75 octetos aproximados (RFC 5545). */
function plegar(linea: string): string {
  const partes: string[] = [];
  let resto = linea;
  while (resto.length > 73) {
    partes.push(resto.slice(0, 73));
    resto = " " + resto.slice(73);
  }
  partes.push(resto);
  return partes.join("\r\n");
}

function siguienteDia(dia: string): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

export function construirIcs(eventos: EventoIcs[]): string {
  const sello = utc(new Date().toISOString());
  const lineas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Atalaya GovCol//Prototipo//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const e of eventos) {
    if (!e.inicio && !e.dia) continue;
    lineas.push("BEGIN:VEVENT", `UID:${encodeURIComponent(e.id)}@atalaya-govcol.demo`, `DTSTAMP:${sello}`, `SEQUENCE:${e.secuencia ?? 0}`, `STATUS:${e.cancelado ? 'CANCELLED' : 'CONFIRMED'}`);
    if (e.inicio) {
      lineas.push(`DTSTART:${utc(e.inicio)}`, `DTEND:${utc(e.fin ?? e.inicio)}`);
    } else if (e.dia) {
      lineas.push(`DTSTART;VALUE=DATE:${e.dia.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${siguienteDia(e.dia)}`);
    } else {
      continue;
    }
    lineas.push(plegar(`SUMMARY:${escapar(e.titulo)}`), plegar(`DESCRIPTION:${escapar(e.descripcion)}`));
    if (e.lugar) lineas.push(plegar(`LOCATION:${escapar(e.lugar)}`));
    for (const alarma of e.alarmas ?? []) lineas.push('BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER;VALUE=DATE-TIME:${utc(alarma)}`, plegar(`DESCRIPTION:${escapar(e.titulo)}`), 'END:VALARM');
    lineas.push("END:VEVENT");
  }
  lineas.push("END:VCALENDAR");
  return lineas.join("\r\n") + "\r\n";
}

export function BotonIcs({
  eventos,
  texto = "Descargar la agenda (.ics)",
  nombre = "atalaya-agenda.ics",
  variante = "primario",
  descripcion,
}: {
  eventos: EventoIcs[];
  texto?: string;
  nombre?: string;
  variante?: "primario" | "secundario";
  /** Texto adicional para lector de pantalla (por ejemplo, qué audiencia se agrega). */
  descripcion?: string;
}) {
  function descargar() {
    const blob = new Blob([construirIcs(eventos)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const estilo =
    variante === "primario"
      ? "bg-noche-2 text-noche-texto hover:bg-noche"
      : "border border-control bg-hoja text-texto hover:bg-hoja-2";

  return (
    <button type="button" onClick={descargar} className={`inline-flex min-h-fila items-center gap-2 rounded-sello px-4 text-ui font-medium ${estilo}`}>
      <IconoDescargar className="size-4 shrink-0" />
      {texto}
      {descripcion ? <span className="sr-only">: {descripcion}</span> : null}
    </button>
  );
}
