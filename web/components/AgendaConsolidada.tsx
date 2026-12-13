"use client";
import {despachoVigente} from '@/lib/resumen';
import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import Link from 'next/link';
import {SEMAFORO, type EstadoTermino} from '@/lib/terminos';
import {SemaforoPlazo} from './SemaforoPlazo';
import {formatoRadicado, hora24, fechaHora24} from '@/lib/formato';
import {guardarCartera, type ProcesoLocal} from '@/lib/cartera';
import {integrarAudiencias} from '@/lib/integrar-audiencias';
import {useCartera} from './CarteraLocal';
import {useCuenta} from './SesionCuenta';
import {eventosProcesos, idActuacion, urgenciaFecha, AVISO_COLORES, calendarioIcs} from '@/lib/vistas-proceso';
import {hoyBogota} from '@/lib/fechas';
import {AudienciasConsulta} from './AudienciasConsulta';

type Vista = 'lista' | 'semana';
type Evento = ReturnType<typeof eventosProcesos>[number];
const CLAVE = 'atalaya.agenda.vista';
const TONOS = Object.keys(SEMAFORO) as EstadoTermino[];
const diaVisible = (dia:string) => new Intl.DateTimeFormat('es-CO', {weekday:'long', day:'numeric', month:'long', timeZone:'UTC'}).format(new Date(dia+'T12:00:00Z')).replace(',', '');
function diasSemana(fecha:string) {
 const inicio = new Date(fecha+'T12:00:00Z');
 inicio.setUTCDate(inicio.getUTCDate()-(inicio.getUTCDay()+6)%7);
 return Array.from({length:7}, (_,i)=> {const d=new Date(inicio);d.setUTCDate(d.getUTCDate()+i);return d.toISOString().slice(0,10);});
}
function preferenciaGuardada():Vista {
 try {return localStorage.getItem(CLAVE)==='semana'?'semana':'lista';} catch {return 'lista';}
}
function suscribirVista(notificar:()=>void) {
 window.addEventListener('storage',notificar);
 return ()=>window.removeEventListener('storage',notificar);
}
function useVistaAgenda(anchoMinimo:number) {
 const contenedor=useRef<HTMLDivElement>(null);
 const guardada=useSyncExternalStore(suscribirVista,preferenciaGuardada,():Vista=>'lista');
 const [eleccion,setElegida]=useState<Vista|null>(null);
 const elegida=eleccion??guardada;
 const [cabe,setCabe]=useState(false);
 useEffect(()=> {
  const nodo=contenedor.current;if(!nodo)return;
  const medir=()=>setCabe((nodo.clientWidth-parseFloat(getComputedStyle(nodo).paddingLeft)-parseFloat(getComputedStyle(nodo).paddingRight)) >= anchoMinimo*parseFloat(getComputedStyle(document.documentElement).fontSize));
  const observer=new ResizeObserver(medir);observer.observe(nodo);observer.observe(document.documentElement);
  return ()=>observer.disconnect();
 },[anchoMinimo]);
 function elegir(v:Vista) {setElegida(v);try{localStorage.setItem(CLAVE,v);}catch { /* Preferencia solo durante esta visita. */ }}
 return {contenedor,elegida,elegir,vista:elegida==='semana'&&cabe?'semana':'lista',adaptada:elegida==='semana'&&!cabe};
}
function detalleEvento(e:Evento, procesos:ProcesoLocal[]) {
 const resultado=procesos.find(p=>p.radicado===e.radicado)?.resultado;
 const actuacion=resultado?.actuaciones?.find((a,i)=>e.id===e.radicado+'-'+idActuacion(a,i));
 return {despacho:resultado?.despacho??'Despacho no informado',anotacion:actuacion?.anotacion};
}
export function TarjetaAgenda({e,semana,hoy,despacho,anotacion}:{e:Evento;semana:boolean;hoy:string;despacho:string;anotacion?:string|null}) {
 const u=urgenciaFecha(e.fecha,hoy);
 const radicado=formatoRadicado(e.radicado).replaceAll('-', ' ');
 const consulta=e.consultado&&Number.isFinite(Date.parse(e.consultado))?fechaHora24(e.consultado):'Sin fecha de consulta';
 return <article className="agenda-tarjeta" aria-label={`${e.titulo} · ${diaVisible(e.fecha)} · ${e.esVencimiento?SEMAFORO[u.tono].texto:u.texto}`}>
  <p className="agenda-hora">{e.inicio?.includes('T')?hora24(e.inicio):e.esVencimiento?'Todo el día':'Hora no informada'}</p>
  <div className="agenda-contenido"><h3>{e.titulo}</h3>
   {!semana&&anotacion&&<p className="agenda-literal" aria-label="Texto del despacho">{anotacion}</p>}
   <p className="agenda-radicado" aria-label={'Radicado '+radicado} title={radicado}>{semana?`${e.radicado.slice(12,16)}-${e.radicado.slice(16,21)} · ${e.radicado.slice(-2)}`:radicado}</p>
   <p className="agenda-despacho">{despacho}</p>
  </div>
  <div className="agenda-acciones">{e.esVencimiento?<SemaforoPlazo tono={u.tono} compacto/>:<span className="agenda-estado" title={u.texto}>{u.forma} {u.color==='rojo'?'Pasada o hoy':u.color==='ambar'?'Próxima':'Lejana'}</span>}
   <Link href={e.href} className="agenda-enlace" aria-label={'Ver proceso '+radicado}>Ver proceso</Link>
  </div>
  <p className="agenda-fuente" title={`Fuente: ${e.fuente} · Consulta: ${consulta}`}>Fuente: {e.fuente} · Consulta: {consulta}</p>
 </article>;
}
export function AgendaConsolidada() {
 const {procesos,error}=useCartera();const cuenta=useCuenta();const hoy=hoyBogota();
 const [fecha,setFecha]=useState(hoy);const [tipo,setTipo]=useState('');const [tono,setTono]=useState('');
 const propios=cuenta?.rol==='despacho_judicial'?procesos.filter(p=>!!cuenta.codigoDespacho&&despachoVigente(p)===cuenta.codigoDespacho):procesos;
 const eventos=eventosProcesos(propios);const dias=diasSemana(fecha);
 const periodo=eventos.filter(e=>dias.includes(e.fecha)&&(!tipo||e.categoria===tipo));
 const visibles=periodo.filter(e=>!tono||(e.esVencimiento&&urgenciaFecha(e.fecha,hoy).tono===tono));
 const fuera=eventos.filter(e=>!dias.includes(e.fecha)&&(!tipo||e.categoria===tipo)&&(!tono||(e.esVencimiento&&urgenciaFecha(e.fecha,hoy).tono===tono))).sort((a,b)=>a.fecha.localeCompare(b.fecha));
 const proxima=fuera.find(e=>e.fecha>dias[6])??fuera.at(-1);
 const grupos=dias.map(dia=>({dia,eventos:visibles.filter(e=>e.fecha===dia).sort((a,b)=>(a.inicio??a.fecha).localeCompare(b.inicio??b.fecha))}));
 const minimo=grupos.reduce((s,g)=>s+(g.eventos.length?12.5:5),0)+3;
 const {contenedor,elegida,elegir,vista,adaptada}=useVistaAgenda(Math.max(48,minimo));
 function mover(signo:number) {const d=new Date(fecha+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+signo*7);setFecha(d.toISOString().slice(0,10));}
 function exportar() {const url=URL.createObjectURL(new Blob([calendarioIcs(eventos)],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='atalaya-agenda.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <div className="agenda mx-auto max-w-pagina px-4 py-8" ref={contenedor}>
  <h1 className="titular text-titulo-1">Agenda</h1><p>Audiencias, estados y términos publicados en sus procesos. Horas de Colombia.</p>
  <p className="text-meta">{AVISO_COLORES}</p>{error&&<p role="alert">{error}</p>}
  <div className="agenda-controles">
   <div role="group" aria-label="Vista de agenda">{(['lista','semana'] as const).map(v=><button key={v} aria-pressed={elegida===v} onClick={()=>elegir(v)}>{v==='lista'?'Lista':'Semana'}</button>)}</div>
   <div role="group" aria-label="Semana de agenda"><button onClick={()=>mover(-1)}>Semana anterior</button><button onClick={()=>setFecha(hoy)}>Hoy</button><button onClick={()=>mover(1)}>Semana siguiente</button></div>
   <label>Fecha<input type="date" value={fecha} onChange={e=>{if(/^\d{4}-\d{2}-\d{2}$/.test(e.target.value))setFecha(e.target.value);}}/></label>
   <label>Tipo<select value={tipo} onChange={e=>setTipo(e.target.value)}><option value="">Todos</option><option value="audiencias">Audiencias</option><option value="estados">Estados</option><option value="terminos">Términos</option></select></label>
   <label>Semáforo de vencimientos<select value={tono} onChange={e=>setTono(e.target.value)}><option value="">Todos</option>{TONOS.map(t=><option key={t} value={t}>{SEMAFORO[t].forma} {SEMAFORO[t].texto}</option>)}</select></label>
  </div>
  <p className="agenda-periodo">{diaVisible(dias[0])} — {diaVisible(dias[6])} de {dias[6].slice(0,4)}</p>
  <ul className="agenda-conteos" aria-label="Vencimientos por estado">{TONOS.map(t=><li key={t}>{SEMAFORO[t].forma} {SEMAFORO[t].texto}: {periodo.filter(e=>e.esVencimiento&&urgenciaFecha(e.fecha,hoy).tono===t).length}</li>)}</ul>
  <p role="status">{`${adaptada?'Vista en lista por el tamaño de la pantalla. ':''}${visibles.length} ${visibles.length===1?'evento':'eventos'} en esta semana`}</p>
  {proxima&&<p>{fuera.length} eventos en otras semanas con los filtros elegidos. <button onClick={()=>setFecha(proxima.fecha)}>{proxima.fecha>dias[6]?'Ir a la próxima fecha con eventos':'Ir a la fecha anterior con eventos'}</button></p>}
  {!eventos.length&&<p>No hay fechas publicadas en las actuaciones consultadas. Esto no significa que no haya audiencias programadas. Registre procesos y consulte sus actuaciones.</p>}
  {!visibles.length&&eventos.length>0&&<p>No hay eventos en esta semana con los filtros elegidos.</p>}
  <div className={`agenda-dias agenda-${vista}`} data-vista={vista} style={vista==='semana'?{gridTemplateColumns:grupos.map(g=>g.eventos.length?'minmax(12.5rem, 1fr)':'minmax(5rem, .3fr)').join(' ')}:undefined}>
   {grupos.filter(g=>vista==='semana'||g.eventos.length).map(g=><section key={g.dia} className="agenda-dia" aria-label={diaVisible(g.dia)}>
    <h2 className="titular">{diaVisible(g.dia)} {g.dia===hoy&&<span className="agenda-hoy">Hoy</span>}</h2>
    {!g.eventos.length&&<p>Sin eventos</p>}
    {g.eventos.map(e=><TarjetaAgenda key={e.id} e={e} semana={vista==='semana'} hoy={hoy} {...detalleEvento(e,propios)}/>)}
   </section>)}
  </div>
  <button disabled={!eventos.length} onClick={exportar}>Exportar calendario (.ics)</button>
  <p className="text-meta">Las fechas pueden cambiar. Atalaya no actualiza los eventos que usted ya copió a su calendario.</p>
  <AudienciasConsulta onResultados={(filas,consultado)=>guardarCartera(integrarAudiencias(propios,filas,consultado))} despacho={cuenta?.rol==='despacho_judicial'?cuenta.codigoDespacho:undefined}/>
 </div>;
}
