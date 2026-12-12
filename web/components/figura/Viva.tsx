"use client";

/*
  Parte viva de la figura «Cómo funciona».
  - Al entrar en pantalla, reproduce UNA vez la corrida de la mañana (06:00 a 06:40, unos 7 s):
    cada fuente baja su ficha por su canal a la hora real de demo.ts; SAMAI levanta su banderín.
  - Elegir una fuente (botón, o clic en su cajetín) resalta su canal y la pestaña de su ficha,
    manda una sola ficha por el canal y muestra en el lector qué aporta y qué no cubre.
  - Con movimiento reducido: nada se mueve; la figura queda en su estado final.
  No hay bucles: después de cada movimiento todo queda quieto.
  Escribe atributos sobre los nodos del SVG; no vuelve a pintar React en cada cuadro.
*/
import { useCallback, useEffect, useRef, useState } from "react";
import type { FuenteId } from "@/data/demo";
import { DURACION, FUENTES_FIGURA, banderinEn, fichaEn, lectura, pilotoEn } from "./modelo";
import { minutero, moverBanderin, moverFichaBandeja, moverFichaCanal, moverPuntero } from "./vista";

export interface FichaLector {
  id: FuenteId;
  sigla: string;
  nombre: string;
  nombreCompleto: string;
  aporta: string;
  limite: string;
  corrida: string;
}

const SEG_POR_MINUTO = 0.17;
const PULSO_SEG = 1.1;
const quieto = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const suave = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

export function FiguraViva({ arte, fichas }: { arte: React.ReactNode; fichas: FichaLector[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const lecturaRef = useRef<HTMLParagraphElement>(null);
  const [sel, setSel] = useState<FuenteId>("cpnu");
  const [corriendo, setCorriendo] = useState(false);
  const minuto = useRef(DURACION);
  const pulso = useRef<{ id: FuenteId; t: number } | null>(null);
  const cuadro = useRef(0);

  const pintar = useCallback(() => {
    const raiz = caja.current;
    if (!raiz) return;
    const m = minuto.current;
    const q = <T extends Element>(sel: string) => raiz.querySelector<T>(sel);
    for (const f of FUENTES_FIGURA) {
      const e = fichaEn(f, m);
      const canal = q<SVGGElement>(`[data-ficha-canal="${f.id}"]`);
      const p = pulso.current?.id === f.id ? pulso.current.t : null;
      const t = e.canal ?? (p !== null && p < 1 ? suave(p) : null);
      if (canal) {
        canal.style.opacity = t === null ? "0" : String(Math.min(1, t * 8, (1 - t) * 8));
        if (t !== null) canal.setAttribute("transform", moverFichaCanal(f.indice, t));
      }
      const ficha = q<SVGGElement>(`[data-ficha="${f.id}"]`);
      if (ficha && f.puesto !== null) {
        ficha.style.opacity = e.visible ? String(e.aparece) : "0";
        ficha.setAttribute("transform", moverFichaBandeja(f.puesto, e.desliza, e.cae));
      }
      q(`[data-piloto="${f.id}"]`)?.toggleAttribute("data-on", pilotoEn(f, m));
      q(`[data-banderin="${f.id}"]`)?.setAttribute("transform", moverBanderin(banderinEn(f, m)));
    }
    q(`[data-minutero]`)?.setAttribute("d", minutero(m));
    q(`[data-puntero]`)?.setAttribute("transform", moverPuntero(m));
    if (lecturaRef.current) lecturaRef.current.textContent = lectura(m);
  }, []);

  const correr = useCallback(
    (desde: number) => {
      cancelAnimationFrame(cuadro.current);
      let previo = 0;
      const paso = (ahora: number) => {
        const dt = previo ? Math.min((ahora - previo) / 1000, 1 / 30) : 1 / 60;
        previo = ahora;
        let sigue = false;
        if (minuto.current < DURACION) {
          minuto.current = Math.min(DURACION, minuto.current + dt / SEG_POR_MINUTO);
          sigue = true;
        }
        if (pulso.current && pulso.current.t < 1) {
          pulso.current.t = Math.min(1, pulso.current.t + dt / PULSO_SEG);
          sigue = true;
        }
        pintar();
        if (sigue) cuadro.current = requestAnimationFrame(paso);
        else setCorriendo(false);
      };
      minuto.current = desde;
      setCorriendo(desde < DURACION);
      cuadro.current = requestAnimationFrame(paso);
    },
    [pintar],
  );

  // Primera vez en pantalla: la corrida completa, una sola vez.
  useEffect(() => {
    const raiz = caja.current;
    if (!raiz) return;
    pintar();
    if (quieto()) return;
    const ojo = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          ojo.disconnect();
          correr(0);
        }
      },
      { threshold: 0.35 },
    );
    ojo.observe(raiz);
    return () => {
      ojo.disconnect();
      cancelAnimationFrame(cuadro.current);
    };
  }, [pintar, correr]);

  const elegir = useCallback(
    (id: FuenteId) => {
      setSel(id);
      const f = FUENTES_FIGURA.find((x) => x.id === id);
      if (!f || f.fallo || quieto()) return;
      pulso.current = { id, t: 0 };
      correr(minuto.current);
    },
    [correr],
  );

  const actual = fichas.find((f) => f.id === sel) ?? fichas[0];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <figure className="figura-atalaya iso lg:col-span-8" data-sel={sel}>
        <div
          ref={caja}
          className="fig-placa"
          onClick={(e) => {
            const g = (e.target as Element).closest("[data-cajetin], [data-canal]");
            const id = (g?.getAttribute("data-cajetin") ?? g?.getAttribute("data-canal")) as FuenteId | null;
            if (id) elegir(id);
          }}
        >
          <div className="fig-esquinas" aria-hidden="true">
            <span data-esquina="fig">Fig. 1</span>
            <span data-esquina="titulo">Seis fuentes, una bandeja</span>
            <p ref={lecturaRef} data-esquina="lectura">
              {lectura(DURACION)}
            </p>
          </div>
          {arte}
        </div>
        <figcaption className="mt-3 max-w-lectura text-meta text-noche-texto-2">
          Corrida de demostración del viernes 11 de diciembre de 2026, de 06:00 a 06:40 (hora de Colombia), con datos ficticios. Cada
          fuente baja su ficha a la hora en que se consultó; la pestaña de cada ficha en la bandeja indica de qué fuente salió. SAMAI no
          respondió: levanta su banderín y no entrega ficha.
        </figcaption>
      </figure>

      <div className="lg:col-span-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="titulo-lector" className="font-mono text-micro uppercase text-noche-texto-2">
            Elija una fuente
          </h2>
          <button
            type="button"
            onClick={() => {
              pulso.current = null;
              correr(0);
            }}
            disabled={corriendo}
            className="inline-flex min-h-11 items-center rounded-sello border border-noche-trazo px-3 text-ui font-medium text-noche-texto hover:bg-noche-2 disabled:opacity-60"
          >
            {corriendo ? "Corrida en curso…" : "Repetir la corrida"}
          </button>
        </div>
        <div role="group" aria-labelledby="titulo-lector" className="mt-3 grid grid-cols-3 gap-px border border-noche-filete bg-noche-filete">
          {fichas.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={f.id === sel}
              onClick={() => elegir(f.id)}
              className={`min-h-11 px-2 font-mono text-meta font-medium ${
                f.id === sel ? "bg-noche-texto text-noche" : "bg-noche text-noche-texto hover:bg-noche-2"
              }`}
            >
              {f.sigla}
            </button>
          ))}
        </div>

        <div aria-live="polite" className="mt-6 border-t border-noche-filete pt-5">
          <p className="font-mono text-meta text-noche-texto-2">{actual.sigla}</p>
          <h3 className="mt-1 text-titulo-3 font-semibold text-noche-texto">{actual.nombreCompleto}</h3>
          <dl className="mt-4 grid gap-4 text-ui">
            <div>
              <dt className="font-mono text-micro uppercase text-noche-texto-2">Qué aporta</dt>
              <dd className="mt-1 text-noche-texto">{actual.aporta}</dd>
            </div>
            <div>
              <dt className="font-mono text-micro uppercase text-noche-texto-2">Qué no cubre</dt>
              <dd className="mt-1 text-noche-texto">{actual.limite}</dd>
            </div>
            <div>
              <dt className="font-mono text-micro uppercase text-noche-texto-2">En la corrida de demostración</dt>
              <dd className="mt-1 text-noche-texto">{actual.corrida}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
