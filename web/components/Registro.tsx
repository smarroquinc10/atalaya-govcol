"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";

import { registrarIntento } from "@/lib/estado-fuentes";
import { fuenteRadicado } from "@/lib/radicado";
import { useEffect, useRef, useState } from "react";
import { ProcedenciaConsulta } from "./ProcedenciaConsulta";
import { Campo, CampoRadicado } from "./Campo";
import { DatosPublicos } from "./DatosPublicos";
import { DocumentosConsulta } from "./DocumentosConsulta";
import { estadoResultado, guardarCartera, novedadesResultado, PORTAL_CPNU, urlSegura, type ResultadoConsulta } from "@/lib/cartera";
import { esRadicadoValido, formatoRadicado } from "@/lib/formato";
import { useCuenta } from './SesionCuenta';

export function ConsultaEnVivo() {
  const [radicado, setRadicado] = useState("");
  const [alias, setAlias] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const bloqueo = useRef(false);
  const [res, setRes] = useState<ResultadoConsulta | null>(null);
  const [mensaje, setMensaje] = useState("");
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const valor = new URLSearchParams(window.location.search).get("radicado");
    if (!valor || !esRadicadoValido(valor)) return;
    const t1 = setTimeout(() => setRadicado(valor), 0);
    const t2 = setTimeout(() => formulario.current?.requestSubmit(), 80);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  async function consultar(e: React.FormEvent) {
    e.preventDefault();
    if (bloqueo.current) return;
    if (!esRadicadoValido(radicado)) { setMensaje("El radicado debe tener exactamente 23 dígitos, sin letras. Se aceptan guiones y espacios."); return; }
    bloqueo.current = true; setOcupado(true); setRes(null); setMensaje("");
    const limpio = radicado.replace(/[\s.-]/g, "");
    try {
      const respuesta = await fetch("/api/consulta", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ radicado: limpio }) });
      const cuerpo = await respuesta.json();
      registrarIntento(fuenteRadicado(limpio) === "SAMAI" ? "SAMAI" : "CPNU", respuesta.ok && cuerpo.ok === true);
      setRes({ ...cuerpo, radicado: limpio, ok: respuesta.ok && cuerpo.ok === true });
    } catch { registrarIntento(fuenteRadicado(limpio) === "SAMAI" ? "SAMAI" : "CPNU", false); setRes({ ok: false, radicado: limpio, mensaje: "No se pudo consultar. Revise su conexión o consulte el portal oficial." }); }
    finally { bloqueo.current = false; setOcupado(false); }
  }

  function guardar() {
    if (!res?.radicado) return;
    try { guardarCartera([{ radicado: res.radicado, datos: { radicado: res.radicado, alias }, resultado: res, novedades: novedadesResultado(res) }]); setMensaje("Proceso guardado en su cartera de este navegador."); }
    catch { setMensaje("No se pudo guardar el proceso. Revise el almacenamiento del navegador."); }
  }

  return <div><p className="my-4 text-ui font-semibold">Consulta en fuentes oficiales</p>
    <form ref={formulario} onSubmit={consultar} noValidate className="grid gap-3">
      <CampoRadicado value={radicado} disabled={ocupado} onChange={v => { setRadicado(v); setRes(null); }} />
      <Campo etiqueta="Alias (opcional)" value={alias} onChange={e => setAlias(e.target.value)} ayuda="Un nombre corto para reconocer este proceso en su cartera." />
      <button disabled={ocupado || !esRadicadoValido(radicado)} className="min-h-fila border border-control bg-hoja px-4 text-ui hover:bg-hoja-2">{ocupado ? "Consultando la Rama Judicial, puede tardar hasta un minuto" : "Consultar proceso"}</button>
      <p className="text-meta text-texto-2">Al guardar el proceso en su cartera, se conserva una copia en este navegador. El servidor puede conservar capturas de consulta y los lotes pendientes, según la configuración del servicio. Consulte el detalle en Seguridad.</p>
    </form>
    <p role="status" className="mt-3 text-ui">{mensaje}</p>
    {res ? <ResultadoIndividual res={res} guardar={guardar} /> : null}
  </div>;
}

function ResultadoIndividual({ res, guardar }: { res: ResultadoConsulta; guardar: () => void }) {
  const cuenta=useCuenta();
  if(res.reservado) return <p role="status" className="my-4 text-ui">Reservado en la fuente oficial. No se muestran datos ni se agrega a la cartera.</p>;
  return <article className="mt-5 min-w-0 border-t-2 border-filete-fuerte py-5">
    <h3 className="text-cuerpo font-semibold">{estadoResultado(res)}</h3>
    <p className="break-all font-mono text-meta">{formatoRadicado(res.radicado ?? "")}</p>
    {res.mensaje ? <p className="mt-2 text-ui">{res.mensaje}</p> : null}
    {res.ok && !res.encontrado ? <p className="mt-2 text-ui">Radicado no encontrado en esta fuente. Esto no acredita la inexistencia del proceso; verifique el radicado y el portal que corresponda.</p> : null}
    {res.encontrado ? <DatosPublicos res={res} /> : null}
    {res.encontrado ? <ActuacionesIndividuales res={res} /> : null}
    <ProcedenciaConsulta fuente={res.fuente} consultado={res.ok ? res.consultado : undefined} enlace={res.enlace} />
    <div className="mt-3 flex flex-wrap gap-4">
      <PortalIndividual res={res} />
      {!!cuenta?<button onClick={guardar} className="min-h-fila border border-control bg-hoja px-4 text-ui">Guardar en mi cartera</button>:<p>Su perfil permite consultar, sin modificar la cartera.</p>}
    </div>
  </article>;
}
function PortalIndividual({ res }: { res: ResultadoConsulta }) {
  return <a href={urlSegura(res.enlace) ? res.enlace : PORTAL_CPNU} target="_blank" rel="noreferrer" className="inline-flex min-h-fila items-center text-ui">Abrir portal oficial {res.fuente?.includes("SAMAI") ? "de SAMAI" : "de CPNU"} (otra pestaña)</a>;
}
function ActuacionesIndividuales({ res }: { res: ResultadoConsulta }) {
  const actuaciones = res.actuaciones ?? [];
  const total = res.totalActuaciones ?? actuaciones.length;
  return <>
    <p className="titular mt-3 text-titulo-3">{res.despacho ?? "Despacho no publicado"}</p>
    <p className="text-meta">Última actuación: {fechaVisible(res.ultimaActuacion)} · {total} actuaciones</p>
    {true ? <p className="mt-2 text-ui">{actuaciones.length} de {total} actuaciones. {res.parcial || total > actuaciones.length ? "Consulta parcial: la fuente no respondió por completo." : "Historial recibido completo."}</p> : null}
    <ol className="mt-4">{actuaciones.map((a, i) => <li key={`${a.orden}-${i}`} className="border-t border-filete py-4">
      <h4 className="text-ui font-semibold">{i + 1}. {a.tipo ?? "Actuación"}</h4><p className="text-meta">{fechaVisible(a.fecha)}</p>
      {a.anotacion && <p className="texto-original mt-2 whitespace-pre-wrap break-words">{a.anotacion}</p>}
      {a.inicioTermino || a.finTermino ? <p className="text-meta">Fechas publicadas por la fuente: inicio {fechaVisible(a.inicioTermino)}, fin {fechaVisible(a.finTermino)}. Confirme estas fechas en el expediente.</p> : null}
      <ProcedenciaConsulta fuente={res.fuente} consultado={res.consultado} enlace={res.enlace} />
      <DocumentosConsulta a={a} radicado={res.radicado ?? ""} despacho={res.despacho} fuente={res.fuente} consultado={res.consultado} />
    </li>)}</ol>
  </>;
}
