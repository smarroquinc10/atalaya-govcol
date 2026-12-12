"use client";
import { Campo } from "./Campo";

import { registrarIntento } from "@/lib/estado-fuentes";
import { fuenteRadicado } from "@/lib/radicado";
import { useId, useRef, useState } from "react";
import { COLUMNAS, descargar, leerPegados, plantilla, siguienteTanda, type FilaCarga } from "@/lib/carga";
import { leerEnSegundoPlano } from "@/lib/carga-asincrona";
import { lineaBase } from "@/lib/revisiones";
import { cuentaDemo } from "@/lib/cuentas";
import { estadoResultado, guardarCartera, novedadesResultado, urlSegura, type ResultadoConsulta } from "@/lib/cartera";
import { DocumentosConsulta } from "./DocumentosConsulta";

const BOTON = "inline-flex min-h-fila items-center justify-center rounded-sello border border-control bg-hoja px-4 py-2 text-ui text-texto hover:bg-hoja-2 disabled:opacity-60";
const USOS = ["Identifica el proceso; se consulta sin guiones.", "Nombre que usted verá en su cartera.", "Referencia privada guardada solo en este navegador.", "Se conserva como referencia; no se envían correos.", "Clasifica su cartera; no determina la fuente de consulta.", "Se guarda como referencia; no genera vencimientos.", "Se guarda como nota; Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado.", "Observaciones privadas en este navegador."];
const mensajeError = (e: unknown) => e instanceof Error ? e.message : "No se pudo consultar. Revise su conexión; las filas siguen en cola.";

export function CargaMasiva({ limite = 20 }: { limite?: number }) {
  const id = useId();
  const [texto, setTexto] = useState("");
  const [filas, setFilas] = useState<FilaCarga[]>([]);
  const [resultados, setResultados] = useState<Record<string, ResultadoConsulta>>({});
  const [ocupado, setOcupado] = useState(false);
  const bloqueo = useRef(false);
  const [mensaje, setMensaje] = useState("");
  const [historicas,setHistoricas]=useState(true);
  const consultados = new Set(Object.keys(resultados).filter(rad => !resultados[rad].pendiente));
  const tanda = siguienteTanda(filas, consultados, limite);
  const validas = filas.filter(f => f.estado === "valida");

  function revisar() { setFilas(leerPegados(texto)); setResultados({}); setMensaje(""); }
  async function subir(archivo?: File) {
    if (!archivo) return;
    setOcupado(true);
    setMensaje("");
    try {
      if (!/\.(xlsx|xls|csv)$/i.test(archivo.name)) throw new Error("Elija un archivo .xlsx, .xls o .csv.");
      if (archivo.size > 10 * 1024 * 1024) throw new Error("El archivo supera 10 MB. Divídalo en archivos más pequeños.");
      const nuevas = await leerEnSegundoPlano(await archivo.arrayBuffer(), /\.csv$/i.test(archivo.name));
      setFilas(nuevas); setResultados({});
    } catch (e) { setMensaje(e instanceof Error ? e.message : "No se pudo leer el archivo."); }
    finally { setOcupado(false); }
  }

  async function consultar() {
    if (bloqueo.current || !tanda.length) return;
    bloqueo.current = true; setOcupado(true); setMensaje("");
    try {
      const respuesta = await fetch("/api/consulta/lote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ radicados: tanda.map(f => f.radicado) }) });
      const cuerpo = await respuesta.json().catch(() => ({ mensaje: "No se pudo consultar: el servicio de carga masiva no está disponible. Las filas siguen en cola." }));
      if (!respuesta.ok || !Array.isArray(cuerpo.resultados)) throw new Error(cuerpo.mensaje || "No se pudo consultar la tanda. Las filas siguen en cola.");
      const nuevas: Record<string, ResultadoConsulta> = {};
      for (const fila of tanda) {
        const posicion=tanda.indexOf(fila);
        const r = cuerpo.resultados.find((r: ResultadoConsulta) => r.radicado === fila.radicado) ?? (cuerpo.resultados[posicion]?.reservado ? cuerpo.resultados[posicion] : undefined);
        nuevas[fila.radicado] = r ?? { ok: false, radicado: fila.radicado, mensaje: "La fuente no devolvió un resultado para esta fila." };
      }
      for (const [radicado, resultado] of Object.entries(nuevas)) registrarIntento(fuenteRadicado(radicado) === "SAMAI" ? "SAMAI" : "CPNU", resultado.ok);
      setResultados(prev => ({ ...prev, ...nuevas }));
    } catch (e) { for (const fila of tanda) registrarIntento(fuenteRadicado(fila.radicado) === "SAMAI" ? "SAMAI" : "CPNU", false); setMensaje(mensajeError(e)); }
    finally { bloqueo.current = false; setOcupado(false); }
  }

  function guardar() {
    try {
      guardarCartera(validas.filter(f=>!resultados[f.radicado]?.reservado).map(f => {
        const novedades=resultados[f.radicado]?novedadesResultado(resultados[f.radicado]):[];
        const base=historicas?lineaBase(novedades,new Date().toISOString().slice(0,10),cuentaDemo()?.id??'demostracion'):{novedades,bitacora:[]};
        return { radicado:f.radicado,datos:f.datos,resultado:resultados[f.radicado],...base };
      }));
      setMensaje(`${validas.length} procesos guardados en su cartera de este navegador. No hay vigilancia automática ni envío de avisos.`);
    } catch { setMensaje("No se pudo guardar la cartera. Su navegador puede tener el almacenamiento lleno o bloqueado. Exporte los datos antes de cerrar."); }
  }

  function exportar(formato: "xlsx" | "csv") {
    try {
      descargar(validas.filter(f=>!resultados[f.radicado]?.reservado).map(f => filaExportacion(f, resultados[f.radicado])), formato);
    } catch { setMensaje("No se pudo preparar la descarga de sus datos. Intente de nuevo."); }
  }

  return <div className="mt-6 min-w-0">
    <p className="text-ui text-texto">Consulta real en la Rama Judicial. Hasta {limite} procesos por carga.</p>
    <p className="mt-2 text-meta text-texto-2">Puede importar cientos de filas. Cada botón consulta una tanda; el resto permanece en cola. Solo se envían los radicados al consultar; los demás campos se guardan en su navegador.</p>
    <div className="mt-5 grid gap-6 lg:grid-cols-2">
      <div><Campo etiqueta="Pegue los radicados" ayuda="Uno por línea o separados por coma, con o sin guiones." como="textarea" id={id} rows={5} value={texto} disabled={ocupado} onChange={e => setTexto(e.target.value)} aria-describedby={`${id}-ayuda`} className="mt-2 w-full min-w-0 border border-control bg-hoja p-3 font-mono text-ui" /><button type="button" className={BOTON} disabled={ocupado || !texto.trim()} onClick={revisar}>Revisar radicados</button></div>
      <div><Campo etiqueta="Subir archivo .xlsx, .xls o .csv" id={`${id}-archivo`} type="file" accept=".xlsx,.xls,.csv" disabled={ocupado} onChange={e => void subir(e.target.files?.[0])} className="mt-2 min-h-fila w-full min-w-0 text-ui file:min-h-fila file:border file:border-control file:bg-hoja file:text-texto" /><p className="mt-2 text-meta text-texto-2">La columna radicado debe ser de texto para conservar sus 23 dígitos. Se detecta por su encabezado, en la primera hoja que la contenga. CSV: importe esa columna como texto también al abrirlo en Excel.</p><div className="mt-3 flex flex-wrap gap-2"><button className={BOTON} onClick={() => descargar(plantilla(), "xlsx", "plantilla-atalaya")}>Plantilla .xlsx</button><button className={BOTON} onClick={() => descargar(plantilla(), "csv", "plantilla-atalaya")}>Plantilla .csv</button></div></div>
    </div>
    <h3 className="mt-6 text-ui font-semibold">Formato del archivo</h3>
    <table className="tabla-carga mt-2 w-full table-fixed text-left text-meta"><thead><tr>{["Columna", "Obligatoria", "Ejemplo ficticio", "Qué hace Atalaya"].map(c => <th key={c} className="border-b border-filete p-2">{c}</th>)}</tr></thead><tbody>{COLUMNAS.map((c, i) => <tr key={c}><th scope="row" className="border-b border-filete p-2">{c}</th><td data-columna="Obligatoria" className="border-b border-filete p-2">{i === 0 ? "Sí, 23 dígitos" : "No"}</td><td data-columna="Ejemplo" className="break-all border-b border-filete p-2">{plantilla()[0][c] || (i === 6 ? "10" : "Opcional")}</td><td data-columna="Uso" className="border-b border-filete p-2">{USOS[i]}</td></tr>)}</tbody></table>
    <p className="mt-3 text-meta text-texto-2">Tipos admitidos: civil, familia, laboral, contencioso, tutela y otro. Fechas: AAAA-MM-DD. Filas repetidas: se conserva la primera válida y sus datos. Filas vacías: se omiten. Filas con errores: no se consultan; corríjalas en el archivo o en el texto y vuelva a revisar. La fecha de notificación y los días no activan el semáforo: este usa únicamente las fechas límite que usted registra en Mis fechas.</p>
    {filas.length ? <>
      <label className="mt-4 flex min-h-fila items-center gap-3 text-ui"><input type="checkbox" className="h-6 w-6" checked={historicas} onChange={e=>setHistoricas(e.target.checked)}/>Marcar actuaciones anteriores a hoy como históricas y revisadas. Se conserva el historial y queda registro en bitácora.</label>
      <p role="status" className="mt-6 text-ui font-semibold">{consultados.size} de {validas.length} consultados; {validas.length - consultados.size ? "los demás se consultan en la siguiente tanda" : "no quedan procesos en cola"}. {filas.filter(f => f.estado === "error").length} filas con errores.</p>
      <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => void consultar()} disabled={ocupado || !tanda.length} className={BOTON}>{ocupado ? "Consultando…" : `Consultar ${tanda.length} procesos`}</button><button onClick={guardar} disabled={ocupado || !validas.length} className={BOTON}>Guardar en mi cartera</button><button onClick={() => exportar("xlsx")} disabled={!validas.length} className={BOTON}>Exportar a Excel</button><button onClick={() => exportar("csv")} disabled={!validas.length} className={BOTON}>Exportar a CSV</button></div>
      <table className="tabla-carga mt-5 w-full table-fixed text-left text-meta"><caption className="py-2 text-left text-ui font-semibold">Vista previa y resultados por fila</caption><thead><tr>{["Fila / radicado", "Estado", "Despacho", "Última actuación", "Actuaciones / fuente"].map(c => <th key={c} className="border-b border-filete p-2">{c}</th>)}</tr></thead><tbody>{filas.map(f => <FilaResultado key={f.fila} fila={f} resultado={resultados[f.radicado]} />)}</tbody></table>
    </> : null}
    <p role="status" className="mt-4 text-ui">{mensaje}</p>
  </div>;
}

function filaExportacion(f: FilaCarga, resultado?: ResultadoConsulta) {
  const r = resultado ?? { ok: false };
  return { ...f.datos, radicado: f.radicado, estado: estadoResultado(resultado), despacho: r.despacho ?? "", "última actuación": r.ultimaActuacion ?? "", "número de actuaciones": String(r.totalActuaciones ?? ""), fuente: r.fuente ?? "", enlace: r.enlace ?? "", advertencia: "Cálculo de apoyo con los datos que usted confirmó. No reemplaza la verificación en el expediente ni incluye suspensiones que no haya registrado." };
}
function FilaResultado({ fila: f, resultado }: { fila: FilaCarga; resultado?: ResultadoConsulta }) {
  const r = resultado ?? { ok: false };
  return <tr>
    <th scope="row" className="break-all border-b border-filete p-2">{f.fila}. {f.radicado || "Vacía"}{f.datos.alias ? <span className="block font-normal">{f.datos.alias}</span> : null}</th>
    <td data-columna="Estado" className="border-b border-filete p-2">{f.estado === "valida" ? estadoResultado(resultado) : f.mensaje}{r.mensaje ? <p>{r.mensaje}</p> : null}</td>
    <td data-columna="Despacho" className="border-b border-filete p-2">{r.despacho ?? "—"}</td>
    <td data-columna="Última actuación" className="border-b border-filete p-2"><UltimaActuacion resultado={r} /></td>
    <td data-columna="Actuaciones / fuente" className="border-b border-filete p-2"><ActuacionesLote resultado={r} radicado={f.radicado} /></td>
  </tr>;
}
function UltimaActuacion({ resultado: r }: { resultado: ResultadoConsulta }) {
  const ultima = [...(r.actuaciones ?? [])].sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""))[0];
  return <>{r.ultimaActuacion ?? ultima?.fecha ?? "—"}<p>{ultima?.tipo}</p></>;
}
function ActuacionesLote({ resultado: r, radicado }: { resultado: ResultadoConsulta; radicado: string }) {
  const actuaciones = r.actuaciones ?? [];
  return <>{r.totalActuaciones ?? "—"} · {r.fuente ?? "Pendiente"}
    {urlSegura(r.enlace) ? <a className="flex min-h-fila items-center" href={r.enlace} target="_blank" rel="noreferrer">Abrir portal oficial (otra pestaña)</a> : null}
    {actuaciones.length ? <details><summary className="min-h-fila cursor-pointer py-3">Ver actuaciones recibidas y documentos</summary>
      {(r.totalActuaciones ?? 0) > actuaciones.length ? <p>La fuente entregó {actuaciones.length} de {r.totalActuaciones} actuaciones. Revise las demás en el portal oficial.</p> : null}
      <ol>{actuaciones.map((a, i) => <li key={i} className="border-t border-filete py-3"><p>{i + 1}. {a.tipo} · {a.fecha}</p><DocumentosConsulta a={a} radicado={radicado} despacho={r.despacho} fuente={r.fuente} /></li>)}</ol>
    </details> : null}
  </>;
}
