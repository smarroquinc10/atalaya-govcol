/*
  Mundo y cámara de la figura. Unidades de mundo: x hacia la bandeja, y a lo largo del casillero,
  z hacia arriba. Lo comparten la geometría (servidor) y la parte viva (cliente).
*/
import { boxCorners, fitProjection, iso, pathOf, translateAlong, type Plan, type Point3, type Projection } from "./iso-kit";
import { DURACION } from "./modelo";

export const ANCHO = 680;
export const ALTO = 430;

export const BANCO: Plan = { x: -158, y: -88, w: 284, d: 178, r: 8 };

/** Casillero de las seis fuentes, en fila a lo largo de y. */
export const CASILLERO = { x0: -140, x1: -112, z0: 4, z1: 26, paso: 25 };
export const yFuente = (i: number) => (i - 2.5) * CASILLERO.paso;

/** Unidad Atalaya: cuerpo, tapa y esfera. */
export const UNIDAD: Plan = { x: -40, y: -36, w: 70, d: 72, r: 5 };
export const UNIDAD_Z = { base: 3, cuerpo: 31, tapa: 33 };
export const ESFERA = { cx: -6, cy: 0, r: 14.5, z: UNIDAD_Z.tapa, alto: 3 };

/** Canales: de la boca de cada cajetín a la toma trasera de la unidad. */
export const CANAL_Z = 9;
export const CANAL_ALTO = 1.2;
export const canalDe = (i: number) => {
  const desde: [number, number] = [CASILLERO.x1, yFuente(i)];
  const hasta: [number, number] = [UNIDAD.x, yFuente(i) * 0.32];
  const dx = hasta[0] - desde[0];
  const dy = hasta[1] - desde[1];
  const largo = Math.hypot(dx, dy);
  return { desde, hasta, largo, dir: [dx / largo, dy / largo] as [number, number] };
};
export const FICHA_CANAL = { largo: 10, ancho: 5.4, z: CANAL_Z + CANAL_ALTO, alto: 0.8 };

/** Bandeja de salida y fichas apiladas. */
export const BANDEJA: Plan = { x: 44, y: -28, w: 62, d: 56, r: 3 };
export const BANDEJA_Z = { piso: 2.4, fondo: 9.6, frente: 4.6 };
export const FICHA: Plan = { x: 55, y: -15, w: 40, d: 30, r: 1 };
export const FICHA_ALTO = 0.9;
export const zFicha = (puesto: number) => BANDEJA_Z.piso + puesto * (FICHA_ALTO + 0.25);
export const LABIO = { x: UNIDAD.x + UNIDAD.w, z: 9, alto: 1.4 };
/** Centro de la ficha al salir por la ranura (sobre el labio) y en la bandeja. */
export const SALIDA_X = 52;
export const PILA_X = FICHA.x + FICHA.w / 2;

/** Regla de la corrida: 06:00 a 06:40 sobre el canto delantero del banco. */
export const REGLA: Plan = { x: -100, y: 71, w: 176, d: 7, r: 1 };
export const xMinuto = (m: number) => REGLA.x + 4 + (m / DURACION) * (REGLA.w - 8);

export const P: Projection = fitProjection(
  [
    ...boxCorners(BANCO, -16, 0),
    ...boxCorners({ x: CASILLERO.x0, y: yFuente(0) - 10, w: 28, d: 150, r: 0 }, 0, 38),
    ...boxCorners(UNIDAD, 0, UNIDAD_Z.tapa + ESFERA.alto + 2),
  ],
  ANCHO,
  ALTO,
  { pad: 18, azimuth: 56, elevation: 32 },
);

/* Esfera del reloj, en el plano de la tapa: las 12 miran al fondo de la escena (arriba en pantalla). */
const doce: [number, number] = [-Math.SQRT1_2, -Math.SQRT1_2];
const tres: [number, number] = [Math.SQRT1_2, -Math.SQRT1_2];
export function enEsfera(angulo: number, radio: number, z = ESFERA.z + ESFERA.alto + 0.05): Point3 {
  const c = Math.cos(angulo);
  const s = Math.sin(angulo);
  return [ESFERA.cx + radio * (c * doce[0] + s * tres[0]), ESFERA.cy + radio * (c * doce[1] + s * tres[1]), z];
}

/** Minutero: a las 06:00 apunta a las 12 y da dos tercios de vuelta hasta las 06:40. */
export function minutero(minuto: number) {
  const a = (minuto / 60) * Math.PI * 2;
  return pathOf([iso(enEsfera(a + Math.PI, 2.2), P), iso(enEsfera(a, ESFERA.r - 3.2), P)]);
}

export const moverFichaCanal = (i: number, t: number) => {
  const { largo, dir } = canalDe(i);
  const recorrido = (largo + FICHA_CANAL.largo) * t;
  return translateAlong(P, [dir[0] * recorrido, dir[1] * recorrido, 0]);
};

export const moverFichaBandeja = (puesto: number, desliza: number, cae: number) => {
  const dx = (SALIDA_X - PILA_X) * (1 - desliza);
  const dz = (LABIO.z + LABIO.alto - zFicha(puesto)) * (1 - cae);
  return translateAlong(P, [dx, 0, dz]);
};

export const moverPuntero = (minuto: number) => translateAlong(P, [xMinuto(minuto) - xMinuto(0), 0, 0]);
export const moverBanderin = (t: number) => translateAlong(P, [0, 0, 5.2 * t]);
