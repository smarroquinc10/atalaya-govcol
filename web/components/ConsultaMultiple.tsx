"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";
import {flushSync} from 'react-dom';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {Suspense,useEffect,useId,useRef,useState} from 'react';
import {leerEntrada,leerExcelConsulta,consultarTanda} from '@/lib/consulta-multiple';
import {estadoResultado,guardarCartera,novedadesResultado,type ResultadoConsulta} from '@/lib/cartera';
import type {FilaCarga} from '@/lib/carga';
import {useCuenta} from './SesionCuenta';
import {consultarPublico,recordarConsulta} from '@/lib/consulta-publica';

const boton='min-h-fila rounded-sello border border-control bg-hoja px-4 py-2 text-texto';
export function ConsultaMultiple({inicial="",ejemplo=""}:{inicial?:string;ejemplo?:string}){
 return <Suspense fallback={<p>Cargando consulta…</p>}><ConsultaPorDireccion inicial={inicial} ejemplo={ejemplo}/></Suspense>;
}
function ConsultaPorDireccion({inicial,ejemplo}:{inicial:string;ejemplo:string}){
 const parametros=useSearchParams();
 return <FormularioConsulta ejemplo={ejemplo} key={parametros.toString()} inicial={parametros.get('radicado')??(parametros.get('buscar')==='otro'?'':inicial)}/>;
}
function FormularioConsulta({inicial,ejemplo}:{inicial:string;ejemplo:string}){
 const id=useId();const cuenta=useCuenta();const campo=useRef<HTMLTextAreaElement>(null);const archivo=useRef<HTMLInputElement>(null);const bloqueo=useRef(false);
 const iniciada=useRef(false);
 const [texto,setTexto]=useState(inicial);const [importadas,setImportadas]=useState<FilaCarga[]|null>(null);
 const [resultados,setResultados]=useState<Record<string,{estado:string;resultado?:ResultadoConsulta}>>({});
 const [ocupado,setOcupado]=useState(false);const [mensaje,setMensaje]=useState('');const [limite,setLimite]=useState(10);const [limiteResultados,setLimiteResultados]=useState(10);
 const filas=importadas??leerEntrada(texto);const validas=filas.filter(f=>f.estado==='valida');
 const pendientes=validas.map(f=>f.radicado).filter(r=>!resultados[r]||resultados[r].resultado?.pendiente);
 async function ejecutar(radicados:string[]){
  if(bloqueo.current||!radicados.length)return;bloqueo.current=true;setOcupado(true);
  try{await consultarTanda(radicados,consultarPublico,(r,estado,resultado)=>{setResultados(prev=>({...prev,[r]:{estado,resultado}}));if(resultado)recordarConsulta(resultado);});}
  finally{bloqueo.current=false;setOcupado(false);}
 }
 useEffect(()=>{const parametros=new URLSearchParams(window.location.search);const r=parametros.get('radicado');const otro=parametros.get('buscar')==='otro';if(iniciada.current||(!r&&!otro))return;const timer=setTimeout(()=>{iniciada.current=true;if(otro)campo.current?.focus();else void ejecutar(leerEntrada(r??'').filter(f=>f.estado==='valida').map(f=>f.radicado));},0);return()=>clearTimeout(timer);},[]);
 async function subir(f?:File){
  if(!f||bloqueo.current)return;
  bloqueo.current=true;setOcupado(true);setMensaje(`Leyendo ${f.name}…`);
  try{
   if(!/\.(xlsx|xls|csv)$/i.test(f.name))throw Error('Elija un archivo .xlsx, .xls o .csv.');
   if(f.size>10*1024*1024)throw Error('El archivo supera 10 MB. Divídalo en archivos más pequeños.');
   const nuevas=leerExcelConsulta(await f.arrayBuffer(),/\.csv$/i.test(f.name));
   setImportadas(nuevas);setTexto(nuevas.map(f=>f.radicado).join('\n'));setResultados({});setLimite(10);setLimiteResultados(10);
   const validas=nuevas.filter(f=>f.estado==='valida');setMensaje(`${validas.length} radicados válidos. ${nuevas.length-validas.length} filas descartadas. Revise los motivos por renglón.`);
   bloqueo.current=false;await ejecutar(validas.map(f=>f.radicado));
  }catch(e){setMensaje(e instanceof Error?e.message:'No se pudo leer el archivo.');}
  finally{bloqueo.current=false;setOcupado(false);if(archivo.current)archivo.current.value='';}
 }
 function guardar(){try{const entradas=Object.entries(resultados).flatMap(([radicado,{resultado:r}])=>r?.ok&&r.encontrado&&!r.reservado?[{radicado,datos:{origen:'registrado'},resultado:r,novedades:novedadesResultado(r).map(n=>({...n,revisada:true}))}]:[]);guardarCartera(entradas);setMensaje(`${entradas.length} procesos guardados en su cartera. La primera consulta es el punto de partida.`);}catch{setMensaje('No se pudo guardar. Los resultados siguen disponibles en esta pantalla.');}}
 function renglon(){const el=campo.current;if(!el)return;const pos=el.selectionStart;const nuevo=texto.slice(0,pos)+'\n'+texto.slice(el.selectionEnd);flushSync(()=>{setImportadas(null);setTexto(nuevo);});el.focus();el.setSelectionRange(pos+1,pos+1);}
 return <section aria-label="Consulta múltiple" className="consulta-multiple my-5 min-w-0 rounded-sello border border-filete bg-hoja p-4 text-texto" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void subir(e.dataTransfer.files[0]);}}>
  <form onSubmit={e=>{e.preventDefault();void ejecutar(pendientes);}}>
   <label className="block font-semibold" htmlFor={id}>Radicados a consultar</label>
   <textarea ref={campo} id={id} rows={3} disabled={ocupado} value={texto} placeholder={ejemplo?`Ejemplo: ${ejemplo}`:"Un radicado de 23 dígitos por renglón"} aria-describedby={`${id}-ayuda`} className="mt-2 w-full min-w-0 rounded-sello border border-control bg-hoja p-3 font-mono text-ui" onChange={e=>{setTexto(e.target.value);setImportadas(null);}} onKeyDown={e=>{if(e.key!=='Enter'||e.nativeEvent.isComposing)return;e.preventDefault();if(e.altKey||e.shiftKey)renglon();else void ejecutar(pendientes);}}/>
   {ejemplo&&<button type="button" disabled={ocupado} className="boton-texto text-meta" onClick={()=>{setImportadas(null);setTexto(ejemplo);campo.current?.focus();}}>Probar con un radicado de ejemplo</button>}
   <p id={`${id}-ayuda`} className="text-meta">Escriba un radicado por renglón (23 dígitos). También puede copiar una columna desde Excel y pegarla aquí. <span className="atajos-teclado">Enter consulta todos. Alt+Enter o Shift+Enter agrega otro renglón.</span></p>
   <p role="status" className="my-2 font-semibold">{validas.length} {validas.length===1?'proceso listo':'procesos listos'}</p>
   <div className="flex flex-wrap gap-3"><button className="boton-primario" disabled={ocupado||!pendientes.length}>{ocupado?'Consultando de a tres procesos…':Object.keys(resultados).length&&pendientes.length?'Consultar los siguientes 20':'Consultar procesos'}</button><button type="button" className={boton} disabled={ocupado} onClick={()=>archivo.current?.click()}>Subir Excel</button><button type="button" className="boton-texto" disabled={ocupado} onClick={renglon}>Agregar otro renglón</button></div>
   <input ref={archivo} type="file" accept=".xlsx,.xls,.csv" aria-label="Subir Excel" className="sr-only" disabled={ocupado} onChange={e=>void subir(e.target.files?.[0])}/>
   <p className="mt-2 text-meta">También puede arrastrar el archivo aquí. Sin plantilla obligatoria. Hasta 20 procesos por envío; los restantes quedan listos para el siguiente.</p>
  </form>
  <p role="status" className="my-3">{mensaje}</p>
  <details className="my-3"><summary>Validación por renglón · {filas.filter(f=>f.estado!=='valida'&&f.estado!=='vacia').length} por revisar</summary><ul>{filas.slice(0,limite).map((f,i)=><li key={i} className="break-words text-meta">Renglón {f.fila}: {f.mensaje}</li>)}</ul>{filas.length>limite&&<button className={boton} onClick={()=>setLimite(n=>n+10)}>Ver más renglones</button>}</details>
  {Object.keys(resultados).length>0&&<><div className="max-w-full overflow-x-auto" tabIndex={0} aria-label="Tabla comparativa de procesos"><table className="w-full text-left text-meta"><caption className="text-left font-semibold">Resultados de la consulta · {Object.values(resultados).filter(r=>r.resultado).length} terminados</caption><thead><tr>{['Radicado','Despacho','Fuente','Última actuación','Fecha','Actuaciones','Estado'].map(t=><th className="border-b border-filete p-2" key={t}>{t}</th>)}</tr></thead><tbody>{Object.entries(resultados).slice(0,limiteResultados).map(([r,{estado,resultado:s}])=><tr key={r}><td className="p-2"><Link href={`/proceso/${r}`} onClick={()=>{if(s)recordarConsulta(s);}}>{r}</Link></td><td className="p-2">{s?.despacho??'Sin dato'}</td><td className="p-2">{s?.fuente??'Por consultar'}<p>{fechaVisible(s?.consultado??s?.ultimoIntento)}</p></td><td className="p-2">{s?.actuaciones?.toSorted((a,b)=>(b.fecha??'').localeCompare(a.fecha??''))[0]?.tipo??'Sin dato'}</td><td className="p-2">{fechaVisible(s?.ultimaActuacion)}</td><td className="p-2">{s?.totalActuaciones??s?.actuaciones?.length??'—'}</td><td className="p-2" role="status">{s?estadoResultado(s):estado}{s?.mensaje&&<p>{s.mensaje}</p>}</td></tr>)}</tbody></table></div>{Object.keys(resultados).length>limiteResultados&&<button className={boton} onClick={()=>setLimiteResultados(n=>n+10)}>Ver 10 resultados más</button>}{cuenta&&<button className={`${boton} mt-4`} disabled={ocupado} onClick={guardar}>Guardar todos en mi cartera</button>}</>}
  <p className="mt-3 text-meta">Aviso informativo; no reemplaza la notificación del despacho.</p>
 </section>;
}
