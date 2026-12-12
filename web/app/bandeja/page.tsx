import type { Metadata } from "next";
import Link from "next/link";
import { CORRIDA, FUENTES, PROCESOS, fuente, resumenDelDia, type FuenteId } from "@/data/demo";
import { capitalizar, fechaHora24, fechaLarga, hora24, plural } from "@/lib/formato";
import { NovedadContenido } from "@/components/Actuacion";
import { FormaEstado } from "@/components/Estado";
import { IconoExterno } from "@/components/Iconos";
import { Radicado } from "@/components/Radicado";
import { BandejaEstado, BotonVista, EstadoVista, FiltrosBandeja, GrupoBandeja, ItemNovedad, VacioFiltro, type ItemBandeja } from "@/components/Revision";
import { SIGLA } from "@/components/portada/siglas";
import { TiraFuentes } from "@/components/TiraFuentes";

export const metadata: Metadata = { title: "Novedades: resumen diario" };

/*
  Bandeja. Modo: operar. Plan en docs/diseno/sistema/plan-impacto.md, 4.2, y DESIGN.md 8.2 y 8.6.
  B1 membrete del resumen diario con la tira de la corrida · B2 novedades agrupadas por proceso con
  filtros · B3 nota al pie. Sin tarjetas de indicadores: la escala tipográfica hace el trabajo.
*/

function lista(xs: string[]) {
  return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`;
}

export default function Bandeja() {
  const r = resumenDelDia();
  const tieneRevisar = (id: string) => PROCESOS.find((p) => p.id === id)!.actuaciones.some((a) => a.novedad && a.paraRevisar);
  const conNovedad = PROCESOS.filter((x) => x.actuaciones.some((a) => a.novedad)).sort(
    (a, b) => Number(tieneRevisar(b.id)) - Number(tieneRevisar(a.id)),
  );
  const sinConsultar = PROCESOS.filter((x) => x.sinConsultar);
  const sinNovedad = PROCESOS.filter((x) => !x.sinConsultar && !x.actuaciones.some((a) => a.novedad));
  const caidas = FUENTES.filter((f) => f.estado === "fallo");

  const items: ItemBandeja[] = conNovedad.flatMap((p) =>
    p.actuaciones
      .filter((a) => a.novedad)
      .map((a) => ({ id: `${p.id}-${a.id}`, grupo: p.id, revisar: Boolean(a.paraRevisar), fuentes: a.procedencias.map((x) => x.fuente) })),
  );
  const fuentesConNovedad = FUENTES.map((f) => f.id).filter((id) => items.some((i) => i.fuentes.includes(id))) as FuenteId[];

  return (
    <div>
      {/* B1 · Membrete del resumen diario */}
      <header className="border-b border-filete bg-hoja">
        <div className="mx-auto max-w-pagina px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="text-ui font-medium text-texto-2">Resumen diario</p>
            <p className="cifras text-meta text-texto-2">
              Consulta completa a las {hora24(CORRIDA.fin)} (hora de Colombia)
            </p>
          </div>
          <h1 className="titular mt-3 text-titulo-1 sm:text-cifra">
            <span className="sr-only">Novedades del </span>
            {capitalizar(fechaLarga(CORRIDA.fecha))}
          </h1>
          <p className="cifras mt-4 max-w-lectura text-cuerpo text-texto">
            {r.fuentesOk} de {r.fuentesTotal} fuentes respondieron, {plural(r.actuaciones, "novedad", "novedades")} en {plural(r.conNovedad, "proceso", "procesos")},{" "}
            <span className="font-semibold">{r.paraRevisar} para revisar</span>
          </p>

          <div className="mt-6 border-t-2 border-filete-fuerte" />

          {caidas.map((f) => {
            const afectados = PROCESOS.filter((p) => p.sinConsultar === f.id).length;
            return (
              <div key={f.id} role="note" className="banda-falla mt-px grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2">
                <FormaEstado forma="fallo" className="mt-1.5" />
                <div className="text-ui">
                  <p className="font-semibold">
                    No pudimos consultar {f.nombre} para {plural(afectados, "de sus procesos", "de sus procesos")}. Sobre {afectados === 1 ? "él" : "ellos"} no sabemos si hubo cambios.
                  </p>
                  <p className="cifras mt-1 text-texto">
                    Último éxito: {fechaHora24(f.ultimoExito)}.{" "}
                    {f.url ? (
                      <a href={f.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
                        Consultar en {f.nombre}
                        <IconoExterno className="size-3" />
                        <span className="sr-only">, se abre en otra pestaña</span>
                      </a>
                    ) : null}{" "}
                    <span className="text-texto-2">(fuente externa)</span> ·{" "}
                    <a href="#sin-consultar">Ver {afectados === 1 ? "cuál proceso" : "cuáles procesos"}</a>
                  </p>
                </div>
              </div>
            );
          })}

          <div className="mt-6 pb-8 sm:pb-10">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-ui font-medium text-texto">Corrida de esta mañana, en el orden en que se consultó</h2>
              <Link href="/fuentes" className="text-meta">
                Ver el acta de consulta
              </Link>
            </div>
            <TiraFuentes modo="corrida" etiqueta="Estado de las seis fuentes en la corrida de esta mañana" animada />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-pagina gap-12 px-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-14 lg:px-8 lg:pt-14">
        <div className="min-w-0">
          {/* B2 · Novedades por proceso */}
          <BandejaEstado items={items}>
            <section aria-labelledby="con-novedad">
              <h2 id="con-novedad" className="titular text-titulo-2">
                Con novedades
              </h2>
              <p className="mt-1 text-ui text-texto-2">
                Primero los procesos con algo para revisar. Lo que marque como visto solo se recuerda en esta pestaña.
              </p>
              <div className="mt-5">
                <FiltrosBandeja fuentes={fuentesConNovedad} />
              </div>
              <div className="mt-6 grid gap-6">
                {conNovedad.map((p) => {
                  const nuevas = p.actuaciones.filter((a) => a.novedad);
                  return (
                    <GrupoBandeja
                      key={p.id}
                      id={`g-${p.id}`}
                      ids={nuevas.map((a) => `${p.id}-${a.id}`)}
                      aria-labelledby={`t-${p.id}`}
                      className="border border-filete bg-hoja"
                    >
                      <header className="sticky top-0 z-10 border-b border-filete bg-hoja px-4 py-3 sm:px-6 sm:py-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                          <h3 id={`t-${p.id}`} className="titular text-titulo-3 sm:text-titulo-2">
                            {p.alias}
                          </h3>
                          <Link href={`/proceso/${p.id}`} className="inline-flex min-h-6 items-center text-ui">
                            Abrir ficha del proceso<span className="sr-only">: {p.alias}</span>
                          </Link>
                        </div>
                        <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-meta text-texto-2">
                          <Radicado valor={p.radicado} className="text-texto" />
                          <span>
                            {p.despacho} de {p.ciudad}
                          </span>
                          {p.nuevo ? <span className="font-medium text-texto">Registrado esta semana</span> : null}
                        </p>
                      </header>
                      <ol aria-label={`Novedades de ${p.alias}`} className="px-4 sm:px-6">
                        {nuevas.map((a) => {
                          const id = `${p.id}-${a.id}`;
                          return (
                            <ItemNovedad key={a.id} id={id} revisar={Boolean(a.paraRevisar)}>
                              <NovedadContenido a={a} procesoId={p.id} estadoVista={<EstadoVista id={id} />} acciones={<BotonVista id={id} />} />
                            </ItemNovedad>
                          );
                        })}
                      </ol>
                    </GrupoBandeja>
                  );
                })}
              </div>
              <VacioFiltro />
            </section>
          </BandejaEstado>

          {sinConsultar.length ? (
            <section aria-labelledby="sin-consultar-t" id="sin-consultar" className="mt-16">
              <h2 id="sin-consultar-t" className="titular text-titulo-2">
                No se pudo consultar
              </h2>
              <p className="mt-1 text-ui text-texto-2">Esto no significa que no haya novedades. Revíselos directamente en la fuente.</p>
              <ul className="mt-5 border-t border-filete-fuerte">
                {sinConsultar.map((p) => {
                  const f = fuente(p.sinConsultar!);
                  return (
                    <li key={p.id} className="grid gap-x-6 gap-y-2 border-b border-falla-grafico py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-ui font-semibold text-falla-texto">
                          <FormaEstado forma="fallo" />
                          <span className="sigla">{SIGLA[f.id]}</span> no respondió
                        </p>
                        <p className="titular mt-1 text-titulo-3">{p.alias}</p>
                        <p className="mt-0.5 flex flex-wrap gap-x-3 text-meta text-texto-2">
                          <Radicado valor={p.radicado} className="text-texto" />
                          <span>
                            {p.despacho} de {p.ciudad}
                          </span>
                        </p>
                        <p className="cifras mt-1 text-meta text-texto-2">Último éxito: {fechaHora24(f.ultimoExito)}</p>
                      </div>
                      <div className="flex flex-wrap gap-x-5">
                        {f.url ? (
                          <a href={f.url} target="_blank" rel="noreferrer" className="inline-flex min-h-fila items-center gap-1 text-ui font-medium">
                            Consultar en {f.nombre}
                            <IconoExterno className="size-3.5" />
                            <span className="sr-only">, fuente externa, se abre en otra pestaña</span>
                          </a>
                        ) : null}
                        <Link href={`/proceso/${p.id}`} className="inline-flex min-h-fila items-center text-ui">
                          Ver lo último conocido
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="sin-novedad" className="mt-16">
            <h2 id="sin-novedad" className="titular text-titulo-2">
              Sin novedades
            </h2>
            <p className="mt-1 text-ui text-texto-2">Las fuentes de estos procesos respondieron y no hubo cambios.</p>
            <ul className="mt-5 border-t border-filete-fuerte">
              {sinNovedad.map((p) => {
                const ultima = p.fuentes.map((id) => fuente(id).ultimoIntento).sort().at(-1)!;
                return (
                  <li key={p.id} className="grid gap-x-6 gap-y-1 border-b border-filete py-3.5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] md:items-baseline">
                    <div className="min-w-0">
                      <Link href={`/proceso/${p.id}`} className="text-cuerpo font-medium">
                        {p.alias}
                      </Link>
                      <p className="mt-0.5 text-meta text-texto-2">
                        <Radicado valor={p.radicado} />
                      </p>
                    </div>
                    <p className="cifras text-meta text-texto-2">
                      Sin novedades en {lista(p.fuentes.map((id) => SIGLA[id]))}. Consultado el {fechaHora24(ultima)}.
                    </p>
                    <p className="text-meta text-texto-2">{p.ciudad}</p>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* B3 · Pie de la bandeja */}
          <div className="nota-margen mt-14 border-t border-filete pt-4">
            <p className="versalitas pt-0.5 text-texto-2">Nota</p>
            <div className="text-ui text-texto-2">
              <p>Aviso informativo; no reemplaza la notificación del despacho.</p>
              <p className="mt-1">«Sin novedades» significa que la fuente respondió y no hubo cambios. Si una fuente no respondió, se lo decimos aparte.</p>
            </div>
          </div>
        </div>

        {/* Índice del resumen, en el margen: como el sumario de un memorial. */}
        <aside aria-labelledby="indice" className="hidden lg:block">
          <div className="sticky top-6">
            <h2 id="indice" className="text-ui font-medium text-texto">
              En este resumen
            </h2>
            <ol className="mt-3 border-t border-filete-fuerte">
              {conNovedad.map((p) => {
                const nuevas = p.actuaciones.filter((a) => a.novedad);
                const revisar = nuevas.filter((a) => a.paraRevisar).length;
                return (
                  <li key={p.id} className="border-b border-filete">
                    <a href={`#g-${p.id}`} className="block py-2.5 text-ui text-texto no-underline hover:bg-hoja-2">
                      <span>
                        <span className="block font-medium">{p.alias}</span>
                        <span className="cifras block text-meta text-texto-2">
                          {plural(nuevas.length, "novedad", "novedades")}
                          {revisar ? <span className="font-medium text-texto">, {revisar} para revisar</span> : null}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
              {sinConsultar.map((p) => (
                <li key={p.id} className="border-b border-filete">
                  <a href="#sin-consultar" className="grid grid-cols-[0.5rem_minmax(0,1fr)] gap-x-2.5 py-2.5 text-ui text-texto no-underline hover:bg-hoja-2">
                    <FormaEstado forma="fallo" className="mt-1" />
                    <span>
                      <span className="block font-medium">{p.alias}</span>
                      <span className="block text-meta text-falla-texto">No se pudo consultar</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <p className="cifras mt-3 text-meta text-texto-2">
              Y {plural(sinNovedad.length, "proceso", "procesos")} sin novedades.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
