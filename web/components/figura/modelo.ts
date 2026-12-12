/*
  Modelo de la figura «Cómo funciona». Puro: sin DOM ni geometría.
  Todo sale de la corrida de demostración de data/demo.ts (viernes 11 dic. 2026, 06:00–06:40):
  la hora de cada consulta, qué fuente falló y en qué orden llegan las fichas a la bandeja.
  La figura no inventa tiempos: si demo.ts cambia, la figura cambia con él.
*/
import { CORRIDA, FUENTES, type FuenteId } from "@/data/demo";
import { SIGLA } from "@/components/portada/siglas";

/** Minutos después de las 06:00 de una marca ISO de la corrida. */
function minutoDe(iso: string) {
  const [, hh, mm] = /T(\d{2}):(\d{2})/.exec(iso) ?? [];
  return (Number(hh) - 6) * 60 + Number(mm);
}

export const DURACION = minutoDe(CORRIDA.fin) - minutoDe(CORRIDA.inicio); // 40 minutos

export interface FuenteFigura {
  id: FuenteId;
  sigla: string;
  indice: number;
  minuto: number;
  fallo: boolean;
  /** Puesto de su ficha en la pila de la bandeja (0 = abajo). null si no respondió. */
  puesto: number | null;
}

const ordenLlegada = FUENTES.filter((f) => f.estado !== "fallo")
  .map((f) => f.id)
  .sort((a, b) => minutoDe(FUENTES.find((f) => f.id === a)!.ultimoIntento) - minutoDe(FUENTES.find((f) => f.id === b)!.ultimoIntento));

export const FUENTES_FIGURA: FuenteFigura[] = FUENTES.map((f, indice) => ({
  id: f.id,
  sigla: SIGLA[f.id],
  indice,
  minuto: minutoDe(f.ultimoIntento),
  fallo: f.estado === "fallo",
  puesto: f.estado === "fallo" ? null : ordenLlegada.indexOf(f.id),
}));

/* Coreografía de una ficha, en minutos de la corrida (no en segundos de pantalla):
   baja por su canal en 3 minutos, Atalaya la coteja y sale a la bandeja. */
export const TRAMO = { canal: 3, salida: 3, deslizar: 1.6, caer: 0.8 };

const suave = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

export interface EstadoFicha {
  /** 0..1 a lo largo del canal; null si no está en el canal. */
  canal: number | null;
  /** 0..1 deslizamiento sobre la bandeja, 0..1 caída a su puesto; visible si ya salió. */
  visible: boolean;
  desliza: number;
  cae: number;
  aparece: number;
}

export function fichaEn(f: FuenteFigura, minuto: number): EstadoFicha {
  if (f.fallo) return { canal: null, visible: false, desliza: 0, cae: 0, aparece: 0 };
  const t = minuto - f.minuto;
  const canal = t >= 0 && t <= TRAMO.canal ? suave(t / TRAMO.canal) : null;
  const s = t - TRAMO.salida;
  const visible = s >= 0;
  return {
    canal,
    visible,
    aparece: suave(s / 0.5),
    desliza: suave(s / TRAMO.deslizar),
    cae: suave((s - TRAMO.deslizar) / TRAMO.caer),
  };
}

/** Banderín de falla: sube cuando se agotan los tres intentos (el último, a la hora del intento). */
export const banderinEn = (f: FuenteFigura, minuto: number) => (f.fallo ? suave((minuto - f.minuto) / 0.8) : 0);

/** Piloto encendido = la fuente respondió en esta corrida. */
export const pilotoEn = (f: FuenteFigura, minuto: number) => !f.fallo && minuto >= f.minuto;

export function hora(minuto: number) {
  const m = Math.max(0, Math.min(DURACION, Math.floor(minuto + 1e-6)));
  return `06:${String(m).padStart(2, "0")}`;
}

export function lectura(minuto: number) {
  const consultadas = FUENTES_FIGURA.filter((f) => minuto >= f.minuto);
  const respondieron = consultadas.filter((f) => !f.fallo).length;
  if (minuto >= DURACION) return `06:40 · ${respondieron} de ${FUENTES_FIGURA.length} respondieron`;
  return `${hora(minuto)} · ${consultadas.length} de ${FUENTES_FIGURA.length} consultadas`;
}
