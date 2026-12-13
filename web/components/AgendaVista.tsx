"use client";
import { AudienciasConsulta } from "./AudienciasConsulta";
import { useState } from "react";
import { Buscar } from "./Buscar";
import { coincideBusqueda } from "@/lib/radicado";
import { TableroTerminos } from "./TableroTerminos";
import { NOTA_TERMINOS } from "@/lib/terminos";
import Link from "next/link";
import { CORRIDA, EVENTOS, proceso, type Evento } from "@/data/demo";
import { diaMes, fechaCorta, formatoRadicado, hora24 } from "@/lib/formato";
import { BotonIcs, type EventoIcs } from "@/components/BotonIcs";
import { Sello } from "@/components/Sello";
import { SIGLA } from "@/components/portada/siglas";
import { MisFechas } from "@/components/Planeador";



/* Audiencias transcritas y términos asistidos comparten búsqueda y motor de cálculo. */

function aIcs(e: Evento): EventoIcs {
  const p = proceso(e.procesoId)!;
  return {
    id: e.id,
    titulo: `${e.titulo}. ${p.alias}`,
    descripcion: `${p.despacho} de ${p.ciudad}. Radicado ${formatoRadicado(p.radicado)}. Texto publicado por la fuente: ${e.textoFuente} Datos de demostración generados por Atalaya; la fecha puede cambiar. Confírmela en la providencia.`,
    lugar: e.lugar,
    inicio: e.inicio,
    fin: e.fin,
  };
}

function claveDia(v: string) {
  return v.slice(0, 10);
}

export default function AgendaVista() {
  const [busqueda, setBusqueda] = useState("");
  const [modoDemo, setModoDemo] = useState(false);
  const eventos = EVENTOS.filter(e => { const p = proceso(e.procesoId)!; return coincideBusqueda(busqueda,[p.radicado,p.alias,p.despacho,e.titulo]); });
  const audiencias = eventos.filter((e) => e.inicio).sort((a, b) => a.inicio!.localeCompare(b.inicio!));
  const terminos = eventos.filter((e) => !e.inicio);
  const dias = Array.from(new Set(audiencias.map((e) => claveDia(e.inicio!))));
  const hoy = diaMes(CORRIDA.fecha);

  return (
    <div><div className="mx-auto max-w-pagina px-4 py-4" role="group" aria-label="Datos de la agenda"><button className="enlace-tactil" aria-pressed={!modoDemo} onClick={() => setModoDemo(false)}>Mi agenda</button><button className="enlace-tactil" aria-pressed={modoDemo} onClick={() => setModoDemo(true)}>Modo demostración</button></div>
      {!modoDemo ? <div className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Mi agenda</h1><p>Fechas registradas por usted. Para revisar las audiencias publicadas, abra el expediente en la fuente oficial.</p><AudienciasConsulta /><Buscar valor={busqueda} cambiar={setBusqueda} /><MisFechas busqueda={busqueda} /><TableroTerminos compacto permitirDemo={false} busquedaExterna={busqueda} /></div> : <>
      <header className="border-b border-filete bg-hoja">
        <div className="mx-auto flex max-w-pagina flex-col gap-6 px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <p className="text-ui font-semibold">Modo demostración · Audiencias ficticias</p>
            <h1 className="titular text-titulo-1 sm:text-cifra">Agenda</h1>
            <p className="mt-3 max-w-lectura text-cuerpo text-texto-2">Audiencias y diligencias que aparecen en las actuaciones de sus procesos.</p>
          </div>
          <div className="max-w-sm lg:text-right">
            <BotonIcs eventos={audiencias.map(aIcs)} texto={`Descargar las ${audiencias.length} audiencias y diligencias para su calendario (archivo .ics)`} />
            <p className="mt-2 text-meta text-texto-2">
              La fecha puede cambiar. El archivo conserva la identidad y secuencia del evento; la actualización al importarlo depende de su aplicación de calendario.
            </p>
          </div>
        </div>
      </header>

      {/* Aviso fijo: no se descarta y queda visible al desplazarse. */}
      <div role="note" className="sticky top-0 z-20 border-b border-filete-fuerte bg-lienzo">
        <div className="mx-auto grid max-w-pagina grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-3 px-4 py-3 sm:grid-cols-[6rem_minmax(0,1fr)] sm:px-6 lg:px-8">
          <p className="versalitas text-texto-2">Nota</p>
          <p className="text-ui font-medium text-texto">Audiencias y términos ficticios para explorar la agenda. Las fechas publicadas deben confirmarse en la providencia antes de usarlas.</p>
        </div>
      </div>

      <div className="mx-auto max-w-pagina px-4 pt-10 sm:px-6 lg:px-8">
        <Buscar valor={busqueda} cambiar={setBusqueda} />{!eventos.length && <p role="status">No hay eventos que coincidan con su búsqueda.</p>}
        <section aria-labelledby="audiencias">
          <h2 id="audiencias" className="sr-only">
            Audiencias y diligencias, en orden de fecha
          </h2>

          {/* Línea de hoy: separa lo pasado de lo próximo. */}
          <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-3 sm:grid-cols-[6rem_minmax(0,1fr)]">
            <p className="font-mono text-meta font-medium uppercase text-texto-titular">
              Hoy<span className="sr-only">, </span>
            </p>
            <p className="flex items-center gap-3">
              <span className="cifras font-mono text-meta font-medium uppercase text-texto-titular">
                {hoy.dia} {hoy.mes}.
              </span>
              <span aria-hidden="true" className="h-0.5 flex-1 bg-filete-fuerte" />
            </p>
          </div>
          <p className="mt-2 text-meta text-texto-2 sm:pl-[6.75rem]">No hay audiencias anteriores al 11 de diciembre de 2026 en las actuaciones consultadas.</p>

          <ol className="mt-8 border-t border-filete">
            {dias.map((dia) => {
              const delDia = audiencias.filter((e) => claveDia(e.inicio!) === dia);
              const d = diaMes(delDia[0].inicio!);
              const anio = delDia[0].inicio!.slice(0, 4);
              return (
                <li key={dia} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 border-b border-filete py-6 sm:grid-cols-[6rem_minmax(0,1fr)]">
                  <p className="pt-0.5">
                    <span className="cifras block text-titulo-1 font-semibold text-texto-titular sm:text-cifra">{d.dia}</span>
                    <span className="versalitas mt-1.5 block text-texto-2">
                      {d.mes}{d.mes === "mayo" ? "" : "."} {anio}
                    </span>
                    <span className="versalitas block text-texto-2 sm:hidden">{d.semana.slice(0, 3)}.</span>
                    <span className="versalitas hidden text-texto-2 sm:block">{d.semana}</span>
                  </p>
                  <ul className="grid gap-6">
                    {delDia.map((e) => {
                      const p = proceso(e.procesoId)!;
                      const act = p.actuaciones.find((a) => a.id === e.actuacionId);
                      return (
                        <li key={e.id} className="grid gap-x-6 gap-y-2 lg:grid-cols-[6rem_minmax(0,1fr)_auto]">
                          <p className="cifras font-mono text-titulo-3 font-medium text-texto-titular">
                            <time dateTime={e.inicio}>{hora24(e.inicio!)}</time>
                            <span className="block font-sans text-meta font-normal text-texto-2">hora de Colombia</span>
                          </p>
                          <div className="min-w-0">
                            <h3 className="text-titulo-3 font-semibold text-texto">{e.titulo}</h3>
                            <p className="mt-1 text-ui text-texto">
                              <Link href={`/proceso/${p.id}`}>{p.alias}</Link>
                              <span className="text-texto-2"> · {p.despacho} de {p.ciudad}</span>
                            </p>
                            {e.lugar ? <p className="mt-0.5 text-ui text-texto-2">{e.lugar}</p> : null}
                            <p className="cifras mt-3 border-t border-dashed border-filete pt-2 text-meta text-texto-2">
                              Fecha tomada de la actuación del {act ? fechaCorta(act.fecha) : "día"}, según{" "}
                              <span className="sigla text-texto-titular">{SIGLA[e.procedencia.fuente]}</span>. Confírmela en la providencia.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-start gap-x-4 gap-y-2 lg:flex-col lg:items-end">
                            {act ? (
                              <Link href={`/proceso/${p.id}#a-${act.id}`} className="inline-flex min-h-fila items-center text-ui">
                                Abrir la actuación<span className="sr-only">: {e.titulo}</span>
                              </Link>
                            ) : null}
                            <BotonIcs
                              eventos={[aIcs(e)]}
                              variante="secundario"
                              texto="Agregar a mi calendario"
                              nombre={`atalaya-${e.id}.ics`}
                              descripcion={`${e.titulo}, ${p.alias}`}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="terminos" className="mt-16">
          <h2 id="terminos" className="titular text-titulo-2">
            Términos publicados por las fuentes
          </h2>
          <p className="mt-1 max-w-lectura text-ui text-texto-2">
            {NOTA_TERMINOS}
          </p>
          <ul className="mt-6 border-t border-filete-fuerte">
            {terminos.map((e) => {
              const p = proceso(e.procesoId)!;
              const act = p.actuaciones.find((a) => a.id === e.actuacionId);
              return (
                <li key={e.id} className="grid gap-x-8 gap-y-3 border-b border-filete py-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
                  <div>
                    <h3 className="text-cuerpo font-semibold text-texto">{e.titulo}</h3>
                    <p className="mt-1 text-ui">
                      <Link href={`/proceso/${p.id}`}>{p.alias}</Link>
                    </p>
                    {act ? (
                      <Link href={`/proceso/${p.id}#a-${act.id}`} className="mt-1 inline-flex min-h-fila items-center text-ui">
                        Abrir la actuación<span className="sr-only">: {e.titulo}</span>
                      </Link>
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="rotulo-voz">Texto del despacho</p>
                    <blockquote aria-label="Texto del despacho" className="texto-original mt-1.5 text-cuerpo text-texto">
                      {e.textoFuente}
                    </blockquote>
                    {e.desdeSegunFuente && e.venceSegunFuente ? (
                      <p className="cifras mt-3 max-w-lectura text-ui text-texto">
                        Término publicado por <span className="sigla">{SIGLA[e.procedencia.fuente]}</span>: del {fechaCorta(e.desdeSegunFuente)} al{" "}
                        {fechaCorta(e.venceSegunFuente)}. Fecha transcrita de la fuente; confírmela antes de registrar el término.
                      </p>
                    ) : (
                      <p className="mt-3 max-w-lectura text-ui text-texto-2">La fuente no publica fechas para este término. Para calcular el vencimiento, abra el tablero de términos y registre la fecha de notificación confirmada y el número de días.</p>
                    )}
                    <Sello procedencias={[e.procedencia]} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div></>}
    </div>
  );
}
