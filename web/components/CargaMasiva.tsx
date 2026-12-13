"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";
import { Campo } from "./Campo";

import { useEffect, useId, useRef, useState } from "react";
import { COLUMNAS, descargar, leerPegados, plantilla, siguienteTanda, type FilaCarga } from "@/lib/carga";
import { leerEnSegundoPlano } from "@/lib/carga-asincrona";
import { lineaBase } from "@/lib/revisiones";
import { cuentaDemo } from "@/lib/cuentas";
import { claveCartera, estadoResultado, guardarCartera, novedadesResultado, urlSegura, type ResultadoConsulta } from "@/lib/cartera";
import { DocumentosConsulta } from "./DocumentosConsulta";
import { consultarCargaDirecta, resumenCarga } from '@/lib/carga-directa';
import {crearOperacionCarga} from '@/lib/operacion-carga';
import { restaurarCarga, fusionarResultados } from '@/lib/progreso-carga';

const BOTON = "inline-flex min-h-fila items-center justify-center rounded-sello border border-control bg-hoja px-4 py-2 text-ui text-texto hover:bg-hoja-2 disabled:opacity-60";
const USOS = ["Identifica el proceso; se consulta sin guiones.", "Nombre que usted verá en su cartera.", "Referencia privada guardada solo en este navegador.", "Se conserva como referencia; no se envían correos.", "Clasifica su cartera; no determina la fuente de consulta.", "Se guarda como referencia; no genera vencimientos.", "Se guarda como nota. Para calcular un vencimiento, confirme los datos en el tablero de términos.", "Observaciones privadas en este navegador."];
const mensajeError = (e: unknown) => e instanceof Error ? e.message : "No se pudo consultar. Revise su conexión; las filas siguen en cola.";

async function hayColaDisponible(pedir:typeof fetch,token:string):Promise<boolean> {
  const respuesta=await pedir('/api/consulta/cola?capacidades=1',{headers:{'x-cola-token':token}});
  if(!respuesta.ok)throw Error('No se pudo comprobar la disponibilidad de la cola. Intente más tarde.');
  const dato:unknown=await respuesta.json();
  if(!dato||typeof dato!=='object'||!('disponible' in dato)||typeof dato.disponible!=='boolean')throw Error('La disponibilidad de la cola no tiene un formato válido.');
  return dato.disponible;
}

export function CargaMasiva({ limite = 20 }: { limite?: number }) {
  const id = useId();
  const [texto, setTexto] = useState("");
  const [filas, setFilas] = useState<FilaCarga[]>([]);
  const [resultados, setResultados] = useState<Record<string, ResultadoConsulta>>({});
  const [ocupado, setOcupado] = useState(false);
  const bloqueo = useRef(false);
  const cancelacion=useRef(new AbortController());
  useEffect(()=>{
    cancelacion.current=new AbortController();
    const detener=()=>cancelacion.current.abort();
    const cambio=(e:StorageEvent)=>{if(e.key===null||e.key==='atalaya.demo.cuenta')detener();};
    window.addEventListener('atalaya-cuentas',detener);window.addEventListener('storage',cambio);
    return()=>{detener();window.removeEventListener('atalaya-cuentas',detener);window.removeEventListener('storage',cambio);};
  },[]);
  function persistirProgreso(clave:string,dato:unknown){
    try{localStorage.setItem(clave,JSON.stringify(dato));return true;}
    catch{setMensaje('No se pudo guardar el progreso en este navegador; exporte los resultados antes de salir.');return false;}
  }
  const [mensaje, setMensaje] = useState("");
  const [historicas,setHistoricas]=useState(true);
  const consultados = new Set(Object.keys(resultados).filter(rad => !resultados[rad].pendiente));
  const tanda = siguienteTanda(filas, consultados, limite);
  const validas = filas.filter(f => f.estado === "valida");

  const autoConsulta = useRef(false);
  // Subir el Excel y listo: la consulta arranca sola cuando las filas quedan cargadas.
  useEffect(() => { if (autoConsulta.current && filas.length) { autoConsulta.current = false; void consultar(); } }, [filas]); // eslint-disable-line react-hooks/exhaustive-deps
  function revisar() { setFilas(leerPegados(texto)); setResultados({}); setMensaje(""); }
  async function subir(archivo?: File) {
    if (!archivo) return;
    const operacion=crearOperacionCarga(cancelacion.current.signal);
    setOcupado(true);
    setMensaje("");
    try {
      if (!/\.(xlsx|xls|csv)$/i.test(archivo.name)) throw new Error("Elija un archivo .xlsx, .xls o .csv.");
      if (archivo.size > 10 * 1024 * 1024) throw new Error("El archivo supera 10 MB. Divídalo en archivos más pequeños.");
      const nuevas = await leerEnSegundoPlano(await archivo.arrayBuffer(), /\.csv$/i.test(archivo.name));
      operacion.comprobar();
      autoConsulta.current = true;
      const previos=Object.fromEntries(nuevas.filter(f=>resultados[f.radicado]&&!resultados[f.radicado].reservado).map(f=>[f.radicado,resultados[f.radicado]]));
      setFilas(nuevas); setResultados(previos);
      persistirProgreso(operacion.clave,{filas:nuevas,resultados:previos});
    } catch (e) { setMensaje(e instanceof Error ? e.message : "No se pudo leer el archivo."); }
    finally { setOcupado(false); }
  }

  useEffect(() => {
    const operacion=crearOperacionCarga(cancelacion.current.signal);const clave=operacion.clave;
    const restaurar=setTimeout(()=>{try{const c=restaurarCarga(localStorage.getItem(clave));if(c.filas.length){setFilas(c.filas);setResultados(c.resultados);setMensaje(`Carga restaurada: ${resumenCarga(c.filas.filter(f=>f.estado==='valida').map(f=>f.radicado),c.resultados)} Puede continuar las filas pendientes.`);}}catch{setMensaje('No se pudo restaurar la cola local.');}},0);
    let sinCola=false;let intentos=0;let consultando=false;let capacidadComprobada=false;
    async function refrescar() {
      if(sinCola||consultando||intentos>=24||operacion.signal.aborted)return;
      try {
        const c=JSON.parse(localStorage.getItem(clave)??'null');if(!c?.token)return;
        consultando=true;
        if(!capacidadComprobada){const disponible=await hayColaDisponible(operacion.pedir,c.token);capacidadComprobada=true;if(!disponible){sinCola=true;operacion.comprobar();persistirProgreso(clave,{filas:c.filas,resultados:c.resultados??{}});setMensaje('La cola del servidor no está habilitada. Puede continuar consultando desde esta pantalla.');return;}}
        intentos++;const r=await operacion.pedir('/api/consulta/cola',{headers:{'x-cola-token':c.token},signal:AbortSignal.timeout(15000)});if(r.status===503||r.status===404){sinCola=true;return;}if(!r.ok)return;
        const d=await r.json();operacion.comprobar();if(sinCola)return;const nuevas:Record<string,ResultadoConsulta>={};
        const actuales=new Set(c.filas.map((f:FilaCarga)=>f.radicado));
        for(const t of d.trabajos??[]) if(actuales.has(t.radicado))nuevas[t.radicado]=t.resultado??{ok:false,pendiente:true,mensaje:t.estado==='consultando'?'Consultando la Rama Judicial, puede tardar hasta un minuto':'En cola'};
        const fusion=fusionarResultados(c.resultados??{},nuevas);setResultados(fusion);persistirProgreso(clave,{...c,resultados:Object.fromEntries(Object.entries(fusion).filter(([,r])=>!r.reservado))});if(Object.keys(nuevas).length&&Object.values(nuevas).every(r=>!r.pendiente)){sinCola=true;const total=Object.keys(nuevas).length;const ok=Object.values(nuevas).filter(r=>r.ok).length;setMensaje(`Listo: ${total} de ${c.filas.filter((f:FilaCarga)=>f.estado==='valida').length} procesos procesados; ${ok} consultas respondidas y ${total-ok} sin respuesta. Revise el estado de cada fila.`);}
        guardarCartera(c.filas.filter((f:FilaCarga)=>f.estado==='valida'&&nuevas[f.radicado]&&!nuevas[f.radicado].pendiente&&!nuevas[f.radicado].reservado).map((f:FilaCarga)=>({radicado:f.radicado,datos:f.datos,resultado:nuevas[f.radicado],novedades:nuevas[f.radicado]?novedadesResultado(nuevas[f.radicado]):[]})));
      }catch{sinCola=true;setMensaje('No se pudo actualizar el progreso; la cola del servidor se conserva.');}finally{consultando=false;if(intentos>=24)setMensaje('Se pausó la consulta del progreso. La cola se conserva; recargue esta vista para revisarla.');}
    }
    const reiniciar=()=>{sinCola=false;intentos=0;void refrescar();};window.addEventListener('atalaya-cola-iniciada',reiniciar);
    const timer=setInterval(()=>void refrescar(),2500);return()=>{sinCola=true;clearTimeout(restaurar);clearInterval(timer);window.removeEventListener('atalaya-cola-iniciada',reiniciar);};
  },[]);

  async function consultar() {
    if(bloqueo.current||!validas.length)return;
    const operacion=crearOperacionCarga(cancelacion.current.signal);
    bloqueo.current=true;setOcupado(true);
    try {
      guardar();
      const clave=operacion.clave;let anterior;try{anterior=JSON.parse(localStorage.getItem(clave)??'null');}catch{anterior=null;}
      const token=anterior?.token??crypto.randomUUID();
      if(!await hayColaDisponible(operacion.pedir,token)){await consultarDirecto(operacion);return;}
      operacion.comprobar();persistirProgreso(clave,{token,filas,resultados});
      const r=await operacion.pedir('/api/consulta/cola',{method:'POST',headers:{'Content-Type':'application/json','x-cola-token':token},body:JSON.stringify({radicados:validas.map(f=>f.radicado)})});
      if(r.status===503||r.status===404){ operacion.comprobar();persistirProgreso(clave,{filas,resultados}); await consultarDirecto(operacion); return; }
      const d=await r.json();operacion.comprobar();if(!r.ok)throw Error(d.mensaje);window.dispatchEvent(new Event('atalaya-cola-iniciada'));
      setMensaje('Procesos guardados. Se consultan hasta 20; los demás quedan En cola. La cola conserva el progreso. Su continuación con el navegador cerrado requiere el trabajador del servidor en ejecución.');
    }catch(e){setMensaje(mensajeError(e));}finally{bloqueo.current=false;setOcupado(false);}
  }

  // Modo directo: sin cola persistente configurada, el navegador consulta la tanda una a una (tres a la vez).
  async function consultarDirecto(operacion:ReturnType<typeof crearOperacionCarga>) {
    setMensaje('Comprobando el cupo y consultando las filas pendientes.');
    const progreso={...resultados};let guardado=true;
    const carga=await consultarCargaDirecta(validas.map(f=>f.radicado),resultados,(radicado,resultado)=>{
      operacion.comprobar();progreso[radicado]=resultado;
      setResultados(prev=>({...prev,[radicado]:resultado}));
      try{localStorage.setItem(operacion.clave,JSON.stringify({filas,resultados:Object.fromEntries(Object.entries(progreso).filter(([,r])=>!r.reservado))}));}
      catch{guardado=false;}
    },operacion.pedir,limite,operacion.signal);
    operacion.comprobar();
    const acumulado=carga.resultados;
    setResultados(acumulado);
    try{
      guardarCartera(validas.filter(f=>acumulado[f.radicado]&&!acumulado[f.radicado].reservado).map(f=>{
        const novedades=novedadesResultado(acumulado[f.radicado]);
        const base=historicas?lineaBase(novedades,new Date().toISOString().slice(0,10),cuentaDemo()?.id??'demostracion'):{novedades,bitacora:[]};
        return {radicado:f.radicado,datos:f.datos,resultado:acumulado[f.radicado],...base};
      }));
      setMensaje(carga.mensaje+(guardado?'':' No se pudo guardar el progreso en este navegador; exporte los resultados antes de salir.'));
    }catch{setMensaje('Se consultaron los procesos, pero no se pudo guardar la cartera en este navegador.');}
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
    <p className="text-ui text-texto">Consulta real en la Rama Judicial. Hasta {limite} consultas inmediatas y 300 procesos guardados por carga.</p>
    <p className="mt-2 text-meta text-texto-2">Puede importar cientos de filas. El servidor consulta una tanda y conserva el resto en cola. Solo se envían los radicados al consultar; los demás campos se guardan en su navegador. Sus alias y notas no se envían con el archivo. Exporte un respaldo antes de borrar los datos o cambiar de equipo. <a href="/privacidad">Privacidad y conservación</a>.</p><p className="mt-2 text-meta text-texto-2">Disponibilidad: hasta 300 procesos por carga; 1.000 procesos es una ilustración del video, no un cupo garantizado; la cola y las consultas dependen del servicio. Si la cola no está disponible, usted puede consultar la siguiente tanda desde esta pantalla.</p>
    <p className="mt-2 text-meta text-texto-2">Al repetir un archivo se conservan los resultados recibidos y su fecha de consulta. Iniciar nueva consulta permite volver a solicitar los datos. Durante cinco minutos el servidor puede reutilizar una captura completa de esta sesión, conservando su fecha. El cupo se restablece a medianoche, hora de Colombia.</p>
    <div className="mt-5 grid gap-6 lg:grid-cols-2">
      <div><Campo etiqueta="Pegue los radicados" ayuda="Uno por línea o separados por coma, con o sin guiones." como="textarea" id={id} rows={5} value={texto} disabled={ocupado} onChange={e => setTexto(e.target.value)} aria-describedby={`${id}-ayuda`} className="mt-2 w-full min-w-0 border border-control bg-hoja p-3 font-mono text-ui" /><button type="button" className={BOTON} disabled={ocupado || !texto.trim()} onClick={revisar}>Revisar radicados</button></div>
      <div><Campo etiqueta="Subir archivo .xlsx, .xls o .csv" id={`${id}-archivo`} type="file" accept=".xlsx,.xls,.csv" disabled={ocupado} onChange={e => void subir(e.target.files?.[0])} className="mt-2 min-h-fila w-full min-w-0 text-ui file:min-h-fila file:border file:border-control file:bg-hoja file:text-texto" /><p className="mt-2 text-meta text-texto-2">La columna radicado debe ser de texto para conservar los 23 dígitos. Se detecta por su encabezado, en la primera hoja que la contenga. Al importar el CSV en Excel, seleccione Texto como tipo de la columna radicado. Verifique que Excel conserve los ceros iniciales.</p><div className="mt-3 flex flex-wrap gap-2"><button className={BOTON} onClick={() => descargar(plantilla(), "xlsx", "plantilla-atalaya")}>Plantilla .xlsx</button><button className={BOTON} onClick={() => descargar(plantilla(), "csv", "plantilla-atalaya")}>Plantilla .csv</button></div></div>
    </div>
    <h3 className="mt-6 text-ui font-semibold">Formato del archivo</h3>
    <table className="tabla-carga mt-2 w-full table-fixed text-left text-meta"><thead><tr>{["Columna", "Obligatoria", "Ejemplo ilustrativo", "Qué hace Atalaya"].map(c => <th key={c} className="border-b border-filete p-2">{c}</th>)}</tr></thead><tbody>{COLUMNAS.map((c, i) => <tr key={c}><th scope="row" className="border-b border-filete p-2">{c}</th><td data-columna="Obligatoria" className="border-b border-filete p-2">{i === 0 ? "Sí, 23 dígitos" : "No"}</td><td data-columna="Ejemplo" className="break-all border-b border-filete p-2">{plantilla()[0][c] || (i === 6 ? "10" : "Opcional")}</td><td data-columna="Uso" className="border-b border-filete p-2">{USOS[i]}</td></tr>)}</tbody></table>
    <p className="mt-3 text-meta text-texto-2">Tipos admitidos: civil, familia, laboral, contencioso, tutela y otro. Fechas: AAAA-MM-DD. Filas repetidas: se conserva la primera válida y sus datos. Filas vacías: se omiten. Filas con errores: no se consultan; corríjalas en el archivo o en el texto y vuelva a revisar. La fecha de notificación y los días no activan el semáforo: este usa únicamente las fechas límite que usted registra en Mis fechas.</p>
    {filas.length ? <>
      <label className="mt-4 flex min-h-fila items-center gap-3 text-ui"><input type="checkbox" className="h-6 w-6" checked={historicas} onChange={e=>setHistoricas(e.target.checked)}/>Marcar actuaciones anteriores a hoy como históricas y revisadas. Se conserva el historial y queda registro en bitácora.</label>
      <p role="status" className="mt-6 text-ui font-semibold">{consultados.size} de {validas.length} consultados; {validas.length - consultados.size ? "los demás permanecen En cola, sujetos al cupo diario" : "no quedan procesos en cola"}. {filas.filter(f => f.estado === "error").length} filas con errores.</p>
      <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => void consultar()} disabled={ocupado || !tanda.length} className={BOTON}>{ocupado ? "Consultando la Rama Judicial, puede tardar hasta un minuto" : `Consultar ${tanda.length} procesos`}</button><button onClick={()=>{setResultados({});setMensaje("Pulse Consultar. Una captura completa de los últimos cinco minutos puede reutilizarse con su fecha original.");try{localStorage.setItem(claveCartera()+".cola",JSON.stringify({filas}));}catch{setMensaje("No se pudo reiniciar la carga guardada.");}}} disabled={ocupado || !Object.keys(resultados).length} className={BOTON}>Iniciar nueva consulta</button><button onClick={guardar} disabled={ocupado || !validas.length} className={BOTON}>Guardar en mi cartera</button><button onClick={() => exportar("xlsx")} disabled={!validas.length} className={BOTON}>Exportar a Excel</button><button onClick={() => exportar("csv")} disabled={!validas.length} className={BOTON}>Exportar a CSV</button></div>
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
  return <>{fechaVisible(r.ultimaActuacion ?? ultima?.fecha)}<p>{ultima?.tipo}</p></>;
}
function ActuacionesLote({ resultado: r, radicado }: { resultado: ResultadoConsulta; radicado: string }) {
  const actuaciones = r.actuaciones ?? [];
  return <>{r.totalActuaciones ?? "—"} · {r.fuente ?? "Pendiente"}
    {r.consultado ? <p>Consultado: {fechaVisible(r.consultado)}</p> : null}
    {urlSegura(r.enlace) ? <a className="flex min-h-fila items-center" href={r.enlace} target="_blank" rel="noreferrer">Abrir portal oficial (otra pestaña)</a> : null}
    {actuaciones.length ? <details><summary className="min-h-fila cursor-pointer py-3">Ver actuaciones recibidas y documentos</summary>
      {(r.totalActuaciones ?? 0) > actuaciones.length ? <p>La fuente entregó {actuaciones.length} de {r.totalActuaciones} actuaciones. Revise las demás en el portal oficial.</p> : null}
      <ol>{actuaciones.map((a, i) => <li key={i} className="border-t border-filete py-3"><p>{i + 1}. {a.tipo} · {fechaVisible(a.fecha)}</p><DocumentosConsulta a={a} radicado={radicado} despacho={r.despacho} fuente={r.fuente} /></li>)}</ol>
    </details> : null}
  </>;
}
