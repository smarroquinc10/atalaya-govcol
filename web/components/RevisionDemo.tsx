import Link from "next/link";
import { FUENTES, PROCESOS, type FuenteId } from "@/data/demo";
import { NovedadContenido } from "@/components/Actuacion";
import { Radicado } from "@/components/Radicado";
import { BandejaEstado, BotonVista, EstadoVista, FiltrosBandeja, GrupoBandeja, ItemNovedad, VacioFiltro, type ItemBandeja } from "@/components/Revision";
import { EstadosPublicados } from "@/components/EstadosPublicados";

export function RevisionDemo() {
  const tieneRevisar = (id: string) => PROCESOS.find((p) => p.id === id)!.actuaciones.some((a) => a.novedad && a.paraRevisar);
  const conNovedad = PROCESOS.filter((x) => x.actuaciones.some((a) => a.novedad)).sort(
    (a, b) => Number(tieneRevisar(b.id)) - Number(tieneRevisar(a.id)),
  );
  const items: ItemBandeja[] = conNovedad.flatMap((p) =>
    p.actuaciones
      .filter((a) => a.novedad)
      .map((a) => ({ id: `${p.id}-${a.id}`, grupo: p.id, revisar: Boolean(a.paraRevisar), fuentes: a.procedencias.map((x) => x.fuente) })),
  );
  const fuentesConNovedad = FUENTES.map((f) => f.id).filter((id) => items.some((i) => i.fuentes.includes(id))) as FuenteId[];

return (          <BandejaEstado items={items}>
            <section aria-labelledby="con-novedad">
              <h2 id="con-novedad" className="titular text-titulo-2">
                Con novedades
              </h2>
              <p className="mt-1 text-ui text-texto-2">
                Todas las novedades permanecen visibles. Las opciones resaltan coincidencias; la lectura se recuerda en este navegador.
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
                          <Link href={`/proceso/${p.id}`} className="inline-flex min-h-11 items-center text-ui">
                            Abrir ficha del proceso<span className="sr-only">: {p.alias}</span>
                          </Link>
                        </div>
                        <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-meta text-texto-2">
                          <Radicado valor={p.radicado} className="text-texto" />
                          <span>
                            {p.despacho} de {p.ciudad}
                          </span>
                          {p.nuevo ? <span className="font-medium text-texto">Registrado el 9 de diciembre de 2026</span> : null}
                        </p>
                      </header>
                      <div className="px-4 sm:px-6"><EstadosPublicados proceso={p} /></div>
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
          </BandejaEstado>);
}
