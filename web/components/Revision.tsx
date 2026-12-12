"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { FuenteId } from "@/data/demo";
import { SIGLA } from "./portada/siglas";

/*
  Estado de la bandeja en el navegador: filtros y novedades vistas.
  En la demostración nada se guarda: lo visto vive solo en esta pestaña.
  El contenido de cada novedad se renderiza en el servidor; aquí solo se decide si se muestra
  y se marca «vista» con data-vista (el peso del título y el punto cambian por CSS, globals.css).
*/

export interface ItemBandeja {
  id: string;
  grupo: string;
  revisar: boolean;
  fuentes: FuenteId[];
}

type Filtro = "todas" | "revisar" | "no-vistas";

interface Estado {
  filtro: Filtro;
  setFiltro: (f: Filtro) => void;
  fuente: FuenteId | "todas";
  setFuente: (f: FuenteId | "todas") => void;
  vistas: Set<string>;
  alternar: (id: string) => void;
  marcarTodas: () => void;
  visible: (id: string) => boolean;
  items: ItemBandeja[];
}

const Ctx = createContext<Estado | null>(null);

function useBandeja(): Estado {
  const c = useContext(Ctx);
  if (!c) throw new Error("Falta BandejaEstado");
  return c;
}

export function BandejaEstado({ items, children }: { items: ItemBandeja[]; children: ReactNode }) {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [fuente, setFuente] = useState<FuenteId | "todas">("todas");
  const [vistas, setVistas] = useState<Set<string>>(() => new Set());

  const valor = useMemo<Estado>(() => {
    const porId = new Map(items.map((i) => [i.id, i]));
    return {
      filtro,
      setFiltro,
      fuente,
      setFuente,
      vistas,
      items,
      alternar: (id) =>
        setVistas((v) => {
          const n = new Set(v);
          if (n.has(id)) n.delete(id);
          else n.add(id);
          return n;
        }),
      marcarTodas: () => setVistas(new Set(items.map((i) => i.id))),
      visible: (id) => {
        const i = porId.get(id);
        if (!i) return true;
        if (filtro === "revisar" && !i.revisar) return false;
        if (filtro === "no-vistas" && vistas.has(id)) return false;
        if (fuente !== "todas" && !i.fuentes.includes(fuente)) return false;
        return true;
      },
    };
  }, [items, filtro, fuente, vistas]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

/** Barra de filtros (DESIGN.md 8.2): segmentos con contador tabular; el activo va relleno en tinta. */
export function FiltrosBandeja({ fuentes }: { fuentes: FuenteId[] }) {
  const b = useBandeja();
  const total = b.items.length;
  const revisar = b.items.filter((i) => i.revisar).length;
  const noVistas = b.items.filter((i) => !b.vistas.has(i.id)).length;
  const opciones: [Filtro, string, number][] = [
    ["todas", "Todas", total],
    ["revisar", "Para revisar", revisar],
    ["no-vistas", "No vistas", noVistas],
  ];
  return (
    <div className="flex flex-col gap-3 border-b border-filete-fuerte pb-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Mostrar novedades" className="flex flex-wrap">
          {opciones.map(([id, texto, n], i) => {
            const activo = b.filtro === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={activo}
                onClick={() => b.setFiltro(id)}
                className={`inline-flex min-h-fila items-center gap-2 border border-control px-3.5 text-ui font-medium ${i > 0 ? "-ml-px" : ""} ${
                  i === 0 ? "rounded-l-sello" : i === opciones.length - 1 ? "rounded-r-sello" : ""
                } ${activo ? "relative z-10 border-filete-fuerte bg-noche-2 text-noche-texto" : "bg-hoja text-texto hover:bg-hoja-2"}`}
              >
                {texto}
                <span className={`cifras font-mono text-meta ${activo ? "text-noche-texto-2" : "text-texto-2"}`}>{n}</span>
              </button>
            );
          })}
        </div>
        <label className="flex items-center gap-2 text-ui text-texto-2">
          Fuente
          <select
            value={b.fuente}
            onChange={(e) => b.setFuente(e.target.value as FuenteId | "todas")}
            className="min-h-fila rounded-sello border border-control bg-hoja px-2.5 font-mono text-meta text-texto"
          >
            <option value="todas">Todas</option>
            {fuentes.map((f) => (
              <option key={f} value={f}>
                {SIGLA[f]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button
        type="button"
        onClick={b.marcarTodas}
        disabled={noVistas === 0}
        className="inline-flex min-h-fila items-center self-start text-ui font-medium text-enlace underline decoration-1 underline-offset-4 disabled:text-texto-2 disabled:no-underline lg:self-auto"
      >
        {noVistas === 0 ? "Todas las novedades están vistas" : "Marcar todas como vistas"}
      </button>
    </div>
  );
}

/** Grupo de un proceso: se oculta si ninguna de sus novedades pasa el filtro. */
export function GrupoBandeja({ ids, children, ...rest }: { ids: string[]; children: ReactNode } & React.HTMLAttributes<HTMLElement>) {
  const b = useBandeja();
  const algo = ids.some(b.visible);
  return (
    <article hidden={!algo} {...rest}>
      {children}
    </article>
  );
}

/** Ítem de novedad: data-vista cambia el peso del título y vacía el punto (globals.css). */
export function ItemNovedad({ id, revisar, children }: { id: string; revisar: boolean; children: ReactNode }) {
  const b = useBandeja();
  return (
    <li
      id={`n-${id}`}
      hidden={!b.visible(id)}
      data-vista={b.vistas.has(id) ? "si" : "no"}
      data-revisar={revisar ? "si" : "no"}
      className="novedad relative grid grid-cols-[1.75rem_minmax(0,1fr)] border-t border-filete py-6 first:border-t-0 sm:grid-cols-[2.25rem_minmax(0,1fr)]"
    >
      {children}
    </li>
  );
}

export function EstadoVista({ id }: { id: string }) {
  const b = useBandeja();
  return <span className="sr-only">{b.vistas.has(id) ? "Vista." : "No vista."}</span>;
}

export function BotonVista({ id }: { id: string }) {
  const b = useBandeja();
  const vista = b.vistas.has(id);
  return (
    <button
      type="button"
      aria-pressed={vista}
      onClick={() => b.alternar(id)}
      className="inline-flex min-h-fila items-center justify-center rounded-sello border border-control bg-hoja px-4 text-ui font-medium text-texto hover:bg-hoja-2"
    >
      {vista ? "Marcar como no vista" : "Marcar como vista"}
    </button>
  );
}

/** Estado vacío de los filtros (lenguaje.md 3.10). */
export function VacioFiltro() {
  const b = useBandeja();
  if (b.items.some((i) => b.visible(i.id))) return null;
  return (
    <p role="status" className="border-b border-filete py-10 text-cuerpo text-texto-2">
      Ninguna novedad coincide con estos filtros. Quite un filtro para ver más.
    </p>
  );
}
