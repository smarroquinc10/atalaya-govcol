/*
  Figura «Seis fuentes, una bandeja»: dibujo estático, construido en el servidor.
  Un banco de trabajo con tres conjuntos:
    1. el casillero de las seis fuentes (un cajetín por plataforma, con piloto y banderín de falla);
    2. seis canales que bajan las fichas hasta la unidad Atalaya, con el ojo y el reloj en la tapa;
    3. la bandeja de salida, donde cada ficha cae con una pestaña que dice de qué fuente vino.
  El SVG se dibuja ya en su estado final (corrida terminada); la parte viva (Viva.tsx) lo anima.
  Los elementos que se mueven llevan atributos data-* para que la parte viva los encuentre.
  Orden de pintura: de atrás hacia adelante y de abajo hacia arriba (habilidad «anatomy», craft 5).
*/
import {
  corners,
  cylinder,
  depthOf,
  extrude,
  haloOf,
  insetPlan,
  iso,
  joinPaths,
  lineOnTop,
  pathOf,
  planOutline,
  ring,
  sideArc,
  sideMatrix,
  sideSeam,
  slabOf,
  type Flat,
  type Plan,
  type Plane,
  type Point3,
} from "./iso-kit";
import { Dots, FaceText, Line, Solid } from "./dibujo";
import { DURACION, FUENTES_FIGURA, type FuenteFigura } from "./modelo";
import {
  ALTO,
  ANCHO,
  BANCO,
  BANDEJA,
  BANDEJA_Z,
  CANAL_ALTO,
  CANAL_Z,
  CASILLERO,
  ESFERA,
  FICHA,
  FICHA_ALTO,
  FICHA_CANAL,
  LABIO,
  P,
  REGLA,
  UNIDAD,
  UNIDAD_Z,
  canalDe,
  enEsfera,
  minutero,
  moverBanderin,
  xMinuto,
  yFuente,
  zFicha,
} from "./vista";

const pt = (p: Point3): Flat => iso(p, P);
const poly = (pts: Point3[], cerrado = true) => pathOf(pts.map(pt), cerrado);
const profundidad = ([x, y]: Plane, z = 0) => depthOf([x, y, z], P);

/** Rectángulo cerrado en una cara vertical de normal +x (ranuras, bocas). */
const rectCaraX = (x: number, y0: number, y1: number, z0: number, z1: number) =>
  poly([
    [x, y0, z0],
    [x, y1, z0],
    [x, y1, z1],
    [x, y0, z1],
  ]);
/** Rectángulo cerrado en una cara vertical de normal +y. */
const rectCaraY = (y: number, x0: number, x1: number, z0: number, z1: number) =>
  poly([
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ]);

/** Banda recta en planta (canales, labios): un rectángulo girado de centro a centro. */
function banda(desde: Plane, hasta: Plane, ancho: number, desplazar = 0): Plane[] {
  const dx = hasta[0] - desde[0];
  const dy = hasta[1] - desde[1];
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  const o = desplazar;
  const a = ancho / 2;
  return [
    [desde[0] + nx * (o - a), desde[1] + ny * (o - a)],
    [hasta[0] + nx * (o - a), hasta[1] + ny * (o - a)],
    [hasta[0] + nx * (o + a), hasta[1] + ny * (o + a)],
    [desde[0] + nx * (o + a), desde[1] + ny * (o + a)],
  ];
}

const tornillo = (x: number, y: number, z: number) => ({ anillo: ring(x, y, 1.5, z, P, 14), punto: pt([x, y, z]) });

/* ------------------------------------------------------------------ banco */

function Banco() {
  const patas = [...corners(BANCO, 20)].sort((a, b) => profundidad(a) - profundidad(b));
  const tornillos = corners(BANCO, 9).map(([x, y]) => tornillo(x, y, 0));
  const placa: Plan = { x: 92, y: 48, w: 26, d: 22, r: 1.5 };
  const reglaTicks = { menor: [] as string[], mayor: [] as string[] };
  for (let m = 0; m <= DURACION; m++) {
    const x = xMinuto(m);
    const largo = m % 5 === 0 ? 3.6 : 2;
    (m % 5 === 0 ? reglaTicks.mayor : reglaTicks.menor).push(lineOnTop([x, REGLA.y + 0.2], [x, REGLA.y + largo], 0.6, P));
  }
  return (
    <g>
      <path className="iso-halo" d={haloOf(BANCO, -16, 6, P)} />
      {patas.map(([x, y]) => (
        <g key={`${x}${y}`}>
          <Solid paths={cylinder(x, y, 7, -16, 1.6, P, 28)} tone="lo" />
          <Solid paths={cylinder(x, y, 5.2, -14.4, 4.4, P, 28)} tone="mid" />
        </g>
      ))}
      <Solid paths={slabOf(BANCO, -10, 10, P, 8, 1.6)} tone="mid" inner={<Line d={sideSeam(BANCO, -4, P, 8)} tone="faint" />} />
      <Line d={planOutline(insetPlan(BANCO, 5), 0, P)} tone="faint" />
      {tornillos.map((t, i) => (
        <g key={i}>
          <Line d={t.anillo} tone="lo" />
          <Dots points={[t.punto]} size={0.5} tone="mid" />
        </g>
      ))}
      {/* Regla de la corrida: un minuto por raya, 06:00 a 06:40. */}
      <Solid paths={slabOf(REGLA, 0, 0.6, P, 3)} tone="lo" crease="none" />
      <Line d={joinPaths(reglaTicks.menor)} tone="lo" />
      <Line d={joinPaths(reglaTicks.mayor)} tone="mid" />
      <Dots points={FUENTES_FIGURA.map((f) => pt([xMinuto(f.minuto), REGLA.y + 5.2, 0.6]))} size={0.6} tone="hi" />
      {/* Placa de rótulo */}
      <Solid paths={slabOf(placa, 0, 0.8, P, 4)} tone="lo" />
      <Line d={planOutline(insetPlan(placa, 1.6), 0.8, P)} tone="faint" />
      <Line d={lineOnTop([placa.x + 5, placa.y + 6], [placa.x + 5, placa.y + 16], 0.8, P)} tone="lo" free />
      <Line d={lineOnTop([placa.x + 10, placa.y + 6], [placa.x + 10, placa.y + 14], 0.8, P)} tone="lo" free />
      <Line d={lineOnTop([placa.x + 15, placa.y + 6], [placa.x + 15, placa.y + 11], 0.8, P)} tone="lo" free />
      <Dots points={[pt([placa.x + 21.5, placa.y + 4, 0.8]), pt([placa.x + 21.5, placa.y + 18, 0.8])]} size={0.5} />
    </g>
  );
}

/** Puntero de la regla: un carro diminuto que marca la hora de la corrida (se mueve). */
function Puntero() {
  const x = xMinuto(0);
  const carro: Plan = { x: x - 2, y: REGLA.y - 1.2, w: 4, d: REGLA.d + 2.4, r: 0.8 };
  return (
    <g data-puntero="">
      <Solid paths={slabOf(carro, 0.6, 1.6, P, 3, 0.3)} tone="mid" />
      <Line d={lineOnTop([x, carro.y], [x, carro.y + carro.d], 2.2, P)} tone="lit" />
    </g>
  );
}

/* ------------------------------------------------------------------ casillero */

function Cajetin({ f }: { f: FuenteFigura }) {
  const y = yFuente(f.indice);
  const caja: Plan = { x: CASILLERO.x0, y: y - 10, w: CASILLERO.x1 - CASILLERO.x0, d: 20, r: 1.5 };
  const { z0, z1, x1 } = CASILLERO;
  const portarotulo: Plan = { x: x1, y: y - 7.5, w: 0.7, d: 15, r: 0.3 };
  const piloto: Plane = [-121, y + 4.5];
  const mastil: Plane = [-133, y - 5.5];
  const banderin: Plan = { x: mastil[0] + 0.5, y: mastil[1] - 0.35, w: 7, d: 0.7, r: 0.2 };
  return (
    <g data-cajetin={f.id} className="fig-cajetin">
      <Solid
        paths={slabOf(caja, z0, z1 - z0, P, 4, 0.8)}
        tone="mid"
        inner={<Line d={sideSeam(caja, z1 - 3, P, 4)} tone="faint" />}
      />
      {/* Boca por donde sale la ficha hacia su canal */}
      <Line d={rectCaraX(x1, y - 5, y + 5, CANAL_Z + 0.4, CANAL_Z + 4.6)} tone="lo" />
      {/* Portarrótulo con la sigla grabada */}
      <Solid paths={slabOf(portarotulo, 14.4, 7.4, P, 2)} tone="lo" crease="none" />
      <FaceText transform={sideMatrix([x1 + 0.7, y + 6.6], 16.3, P, "right")} size={3.6} tone="hi">
        {f.sigla}
      </FaceText>
      {/* Tornillos de la tapa */}
      <Dots points={corners(caja, 2.4).map(([x, yy]) => pt([x, yy, z1]))} size={0.42} tone="mid" />
      {/* Piloto: se enciende cuando la fuente responde */}
      <g data-piloto={f.id} data-on={f.fallo ? undefined : ""} className="fig-piloto">
        <Solid paths={cylinder(piloto[0], piloto[1], 3, z1, 0.8, P, 24)} tone="lo" />
        <Solid paths={cylinder(piloto[0], piloto[1], 2, z1 + 0.8, 1.6, P, 24, 0.3)} tone="mid" />
      </g>
      {/* Mástil y banderín de falla: sube solo si la fuente no respondió */}
      <Solid paths={cylinder(mastil[0], mastil[1], 1.6, z1, 0.8, P, 16)} tone="lo" />
      <Solid paths={cylinder(mastil[0], mastil[1], 0.6, z1 + 0.8, 11, P, 12)} tone="lo" crease="none" />
      <g data-banderin={f.id} transform={f.fallo ? moverBanderin(1) : undefined}>
        <Solid paths={slabOf(banderin, z1 + 1.4, 3.6, P, 2)} tone={f.fallo ? "red" : "lo"} crease="none" className={f.fallo ? "fig-falla" : undefined} />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ canales */

function Canal({ f }: { f: FuenteFigura }) {
  const { desde, hasta, largo, dir } = canalDe(f.indice);
  const piso = extrude(banda(desde, hasta, 8), CANAL_Z, CANAL_ALTO, P, { convex: true });
  const bordeA = extrude(banda(desde, hasta, 1, -3.5), CANAL_Z + CANAL_ALTO, 1.8, P);
  const bordeB = extrude(banda(desde, hasta, 1, 3.5), CANAL_Z + CANAL_ALTO, 1.8, P);
  const postes = [0.3, 0.72].map((s) => [desde[0] + dir[0] * largo * s, desde[1] + dir[1] * largo * s] as Plane);
  const ficha = (() => {
    const c: Plane = [desde[0] + dir[0] * (FICHA_CANAL.largo / 2), desde[1] + dir[1] * (FICHA_CANAL.largo / 2)];
    const a: Plane = [c[0] - dir[0] * 5, c[1] - dir[1] * 5];
    const b: Plane = [c[0] + dir[0] * 5, c[1] + dir[1] * 5];
    return extrude(banda(a, b, FICHA_CANAL.ancho), FICHA_CANAL.z, FICHA_CANAL.alto, P);
  })();
  // Borde lejano antes que la ficha, borde cercano después: la ficha corre entre los dos.
  const [lejano, cercano] = profundidad(banda(desde, hasta, 1, -3.5)[0]) < profundidad(banda(desde, hasta, 1, 3.5)[0]) ? [bordeA, bordeB] : [bordeB, bordeA];
  return (
    <g data-canal={f.id} className="fig-canal">
      {postes.map(([x, y]) => (
        <g key={x}>
          <Solid paths={cylinder(x, y, 2.4, 0, 0.8, P, 16)} tone="lo" />
          <Solid paths={cylinder(x, y, 1.2, 0.8, CANAL_Z - 0.8, P, 14)} tone="lo" crease="none" />
        </g>
      ))}
      <Solid paths={piso} tone="mid" />
      <Solid paths={lejano} tone="mid" crease="none" />
      {f.fallo ? null : (
        <g data-ficha-canal={f.id} style={{ opacity: 0 }}>
          <Solid paths={ficha} tone="hi" lit />
        </g>
      )}
      <Solid paths={cercano} tone="mid" crease="none" className="fig-borde" />
    </g>
  );
}

/* ------------------------------------------------------------------ unidad Atalaya */

function Unidad() {
  const base: Plan = insetPlan(UNIDAD, -4);
  const tapa: Plan = insetPlan(UNIDAD, 3);
  const { cx, cy, r } = ESFERA;
  const zTope = ESFERA.z + ESFERA.alto;
  // Párpado: el contorno del ojo de la marca, grabado en la tapa alrededor de la esfera.
  const parpado: Point3[] = [];
  const L = 34;
  const H = 17.5;
  for (const lado of [1, -1]) {
    for (let k = 0; k <= 24; k++) {
      const t = lado === 1 ? k / 24 : 1 - k / 24;
      const s = -1 + 2 * t;
      const w = H * (1 - s * s) * (1 + 0.18 * (1 - s * s));
      // eje largo del ojo: de izquierda a derecha en pantalla (dirección +x −y en el plano)
      const u: Plane = [Math.SQRT1_2, -Math.SQRT1_2];
      const v: Plane = [Math.SQRT1_2, Math.SQRT1_2];
      parpado.push([cx + u[0] * s * L + v[0] * w * lado, cy + u[1] * s * L + v[1] * w * lado, UNIDAD_Z.tapa]);
    }
  }
  const marcas = { menor: [] as string[], mayor: [] as string[] };
  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * Math.PI * 2;
    const mayor = m % 5 === 0;
    (mayor ? marcas.mayor : marcas.menor).push(pathOf([pt(enEsfera(a, r - (mayor ? 3 : 1.8))), pt(enEsfera(a, r - 0.9))]));
  }
  // Arco ámbar del símbolo: de las 12 a algo más de las 2, como en la marca.
  const arco: Flat[] = [];
  for (let k = 0; k <= 20; k++) arco.push(pt(enEsfera((k / 20) * ((62 / 180) * Math.PI), r * 0.62)));
  const horario = pathOf([pt(enEsfera(Math.PI + (40 / 60) * (Math.PI / 6), 0)), pt(enEsfera(Math.PI + (40 / 60) * (Math.PI / 6), r * 0.45))]);
  const ranuras = Array.from({ length: 6 }, (_, k) => rectCaraY(UNIDAD.y + UNIDAD.d, UNIDAD.x + 8 + k * 6.4, UNIDAD.x + 11 + k * 6.4, 8, 21));
  const placa: Plan = { x: UNIDAD.x + 46, y: UNIDAD.y + UNIDAD.d, w: 18, d: 0.7, r: 0.3 };
  return (
    <g>
      <Solid paths={slabOf(base, 0, UNIDAD_Z.base, P, 6, 0.6)} tone="lo" halo />
      <Dots points={corners(base, 2.2).map(([x, y]) => pt([x, y, UNIDAD_Z.base]))} size={0.5} />
      <Solid
        paths={slabOf(UNIDAD, UNIDAD_Z.base, UNIDAD_Z.cuerpo - UNIDAD_Z.base, P, 8, 1)}
        tone="hi"
        crease="lo"
        inner={
          <>
            <Line d={sideSeam(UNIDAD, UNIDAD_Z.base + 4, P, 8)} tone="faint" />
            <Line d={sideSeam(UNIDAD, UNIDAD_Z.cuerpo - 5, P, 8)} tone="faint" />
          </>
        }
      />
      {/* Rejilla de ventilación y placa de la unidad en la cara +y */}
      <Line d={joinPaths(ranuras)} tone="lo" />
      <Solid paths={slabOf(placa, 10, 7, P, 2)} tone="lo" crease="none" />
      <FaceText transform={sideMatrix([placa.x + 1.6, placa.y + 0.7], 12.4, P, "left")} size={2.7} tone="mid">
        ATALAYA
      </FaceText>
      {/* Ranura de salida y labio en la cara +x */}
      <Line d={rectCaraX(LABIO.x, -15, 15, LABIO.z + LABIO.alto + 0.4, LABIO.z + LABIO.alto + 4)} tone="lo" />
      <Solid paths={slabOf({ x: LABIO.x, y: -17, w: 12, d: 34, r: 1 }, LABIO.z, LABIO.alto, P, 3, 0.3)} tone="mid" />
      {/* Tapa con el ojo y el reloj */}
      <Solid paths={slabOf(tapa, UNIDAD_Z.cuerpo, UNIDAD_Z.tapa - UNIDAD_Z.cuerpo, P, 6, 0.5)} tone="mid" />
      <Dots points={corners(tapa, 3).map(([x, y]) => pt([x, y, UNIDAD_Z.tapa]))} size={0.5} />
      <Line d={poly(parpado)} tone="mid" />
      <Solid paths={cylinder(cx, cy, r + 1.2, ESFERA.z, 0.8, P, 48)} tone="lo" />
      <Solid paths={cylinder(cx, cy, r, ESFERA.z + 0.8, ESFERA.alto - 0.8, P, 64, 0.5)} tone="hi" crease="lo" />
      <Line d={sideArc(cx, cy, r, ESFERA.z + 1.6, P, 32)} tone="faint" />
      <Line d={ring(cx, cy, r - 0.9, zTope, P, 64)} tone="lo" />
      <Line d={joinPaths(marcas.menor)} tone="lo" />
      <Line d={joinPaths(marcas.mayor)} tone="mid" />
      <Line d={pathOf(arco)} tone="ambar" className="fig-arco" />
      <Line d={horario} tone="hi" className="fig-aguja" />
      <path data-minutero="" className="iso-line fig-aguja" data-tone="lit" d={minutero(DURACION)} />
      <Line d={ring(cx, cy, 1, zTope + 0.06, P, 12)} tone="hi" />
    </g>
  );
}

/* ------------------------------------------------------------------ bandeja */

function Bandeja({ parte }: { parte: "fondo" | "frente" }) {
  const { x, y, w, d } = BANDEJA;
  const g = 1.8;
  if (parte === "frente") {
    return (
      <g>
        <Solid paths={slabOf({ x: x + g, y: y + d - g, w: w - g, d: g, r: 0.5 }, BANDEJA_Z.piso, BANDEJA_Z.frente - BANDEJA_Z.piso, P, 2)} tone="mid" />
        <Solid paths={slabOf({ x: x + w - g, y: y + g, w: g, d: d - g * 2, r: 0.5 }, BANDEJA_Z.piso, BANDEJA_Z.frente - BANDEJA_Z.piso, P, 2)} tone="mid" />
      </g>
    );
  }
  return (
    <g>
      <Solid paths={slabOf(BANDEJA, 0, BANDEJA_Z.piso, P, 6, 0.5)} tone="mid" halo />
      <Line d={planOutline(insetPlan(BANDEJA, 4), BANDEJA_Z.piso, P)} tone="faint" />
      <Solid paths={slabOf({ x, y, w, d: g, r: 0.5 }, BANDEJA_Z.piso, BANDEJA_Z.fondo - BANDEJA_Z.piso, P, 2)} tone="mid" />
      <Solid paths={slabOf({ x, y: y + g, w: g, d: d - g, r: 0.5 }, BANDEJA_Z.piso, BANDEJA_Z.fondo - BANDEJA_Z.piso, P, 2)} tone="mid" />
      <Dots points={[pt([x + 0.9, y + 6, BANDEJA_Z.fondo]), pt([x + 0.9, y + d - 6, BANDEJA_Z.fondo]), pt([x + w - 6, y + 0.9, BANDEJA_Z.fondo])]} size={0.45} />
    </g>
  );
}

/** Ficha en su puesto final de la pila, con la pestaña de procedencia en el canto +y. */
function FichaBandeja({ f }: { f: FuenteFigura }) {
  if (f.puesto === null) return null;
  const z = zFicha(f.puesto);
  const pestana: Plan = { x: FICHA.x + 3 + f.indice * 5.8, y: FICHA.y + FICHA.d - 0.5, w: 4.6, d: 3.4, r: 0.6 };
  const r = (k: number, largo: number) => lineOnTop([FICHA.x + 6, FICHA.y + 6 + k * 4.5], [FICHA.x + 6 + largo, FICHA.y + 6 + k * 4.5], z + FICHA_ALTO, P);
  return (
    <g data-ficha={f.id} className="fig-ficha">
      <Solid paths={slabOf(FICHA, z, FICHA_ALTO, P, 3)} tone="hi" crease="lo" />
      <Line d={joinPaths([r(0, 24), r(1, 18), r(2, 21), r(3, 12)])} tone="lo" free />
      <g data-pestana={f.id} className="fig-pestana">
        <Solid paths={slabOf(pestana, z, FICHA_ALTO, P, 2)} tone="hi" crease="none" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ figura */

export function ArteFuentes() {
  const porProfundidad = [...FUENTES_FIGURA].sort((a, b) => profundidad([CASILLERO.x0, yFuente(a.indice)]) - profundidad([CASILLERO.x0, yFuente(b.indice)]));
  const pila = FUENTES_FIGURA.filter((f) => f.puesto !== null).sort((a, b) => a.puesto! - b.puesto!);
  return (
    <svg className="iso-svg" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true" focusable="false">
      <Banco />
      <Puntero />
      <Solid paths={slabOf({ x: CASILLERO.x0 - 8, y: yFuente(0) - 16, w: 42, d: 157, r: 3 }, 0, CASILLERO.z0, P, 4, 0.5)} tone="lo" />
      {porProfundidad.map((f) => (
        <Cajetin key={f.id} f={f} />
      ))}
      {porProfundidad.map((f) => (
        <Canal key={f.id} f={f} />
      ))}
      <Unidad />
      <Bandeja parte="fondo" />
      {pila.map((f) => (
        <FichaBandeja key={f.id} f={f} />
      ))}
      <Bandeja parte="frente" />
    </svg>
  );
}
