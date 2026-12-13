"use client";
import {SemaforoPlazo} from './SemaforoPlazo';
import { fechaHora as fechaVisible } from "@/lib/formato";
import Link from 'next/link';
import {guardarCartera} from '@/lib/cartera';
import {integrarAudiencias} from '@/lib/integrar-audiencias';
import {useState} from 'react';
import {useCartera} from './CarteraLocal';
import {useCuenta} from './SesionCuenta';
import {eventosProcesos,urgenciaFecha,AVISO_COLORES,calendarioIcs} from '@/lib/vistas-proceso';
import {hoyBogota} from '@/lib/fechas';
import {AudienciasConsulta} from './AudienciasConsulta';
export function AgendaConsolidada(){
 const {procesos,error}=useCartera();const cuenta=useCuenta();const [vista,setVista]=useState('mes');const [fecha,setFecha]=useState(hoyBogota());const [limite,setLimite]=useState(10);
 const propios=cuenta?.rol==='despacho_judicial'?procesos.filter(p=>p.radicado.startsWith(cuenta.codigoDespacho??'sin-codigo')):procesos;
 const eventos=eventosProcesos(propios);const base=new Date(fecha+'T12:00:00Z');const inicio=new Date(base);
 if(vista==='mes')inicio.setUTCDate(1);else inicio.setUTCDate(base.getUTCDate()-(base.getUTCDay()+6)%7);
 const total=vista==='mes'?new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth()+1,0)).getUTCDate():7;
 const dias=Array.from({length:total},(_,i)=>{const d=new Date(inicio);d.setUTCDate(d.getUTCDate()+i);return d.toISOString().slice(0,10);});
 function mover(signo:number){const d=new Date(base);if(vista==='mes'){d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+signo);}else d.setUTCDate(d.getUTCDate()+signo*7);setFecha(d.toISOString().slice(0,10));}
 function exportar(){const url=URL.createObjectURL(new Blob([calendarioIcs(eventos)],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='atalaya-agenda.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const evento=(e:typeof eventos[number])=>{const u=urgenciaFecha(e.fecha,hoyBogota());return <article key={e.id} className="linea-evento bg-hoja"><SemaforoPlazo tono={u.tono} /><strong>{e.titulo}</strong><p>{fechaVisible(e.inicio??e.fecha)}</p><Link className="enlace-tactil break-all" href={e.href}>Ver en la línea de tiempo · {e.radicado}</Link><p className="text-meta">Fuente: {e.fuente} · Consultado el {fechaVisible(e.consultado)}</p></article>;};
 return <div className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Agenda</h1><p className="my-3">Audiencias, diligencias y fechas publicadas en sus procesos.</p><p className="text-meta">{AVISO_COLORES}</p>{error&&<p role="alert">{error}</p>}<div className="my-4 flex flex-wrap gap-3" role="group" aria-label="Vista de agenda">{['mes','semana','lista'].map(v=><button className="enlace-tactil" aria-pressed={vista===v} key={v} onClick={()=>setVista(v)}>{v==='mes'?'Mes':v==='semana'?'Semana':'Lista'}</button>)}<button className="enlace-tactil" disabled={!eventos.length} onClick={exportar}>Exportar calendario (.ics)</button></div><p className="text-meta">Las fechas pueden cambiar. Atalaya no actualiza los eventos que usted ya copió a su calendario.</p>{!eventos.length&&<p className="my-4">No hay fechas publicadas en las actuaciones consultadas. Esto no significa que no haya audiencias programadas. Registre procesos y consulte sus actuaciones.</p>}{vista==='lista'?<>{eventos.slice(0,limite).map(evento)}{eventos.length>limite&&<button className="enlace-tactil" onClick={()=>setLimite(n=>n+10)}>Ver 10 eventos más</button>}</>:<><div className="my-3 flex flex-wrap items-center gap-3"><button className="enlace-tactil" onClick={()=>mover(-1)}>Anterior</button><label>Fecha<input type="date" value={fecha} onChange={e=>{if(e.target.value)setFecha(e.target.value);}} className="enlace-tactil"/></label><button className="enlace-tactil" onClick={()=>mover(1)}>Siguiente</button><button className="enlace-tactil" onClick={()=>setFecha(hoyBogota())}>Ir a hoy</button></div><div className="grid grid-cols-7 gap-1">{dias.map(d=><section className="min-w-0 border border-filete p-2" key={d}><h2 className="text-meta font-semibold">{new Intl.DateTimeFormat('es-CO',{weekday:'short',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}</h2>{eventos.filter(e=>e.fecha===d).map(e=><div key={e.id}><Link className="block break-words text-meta lg:hidden" href={e.href} aria-label={e.titulo+' · '+fechaVisible(e.fecha)}><SemaforoPlazo tono={urgenciaFecha(e.fecha,hoyBogota()).tono} compacto /></Link><div className="hidden lg:block">{evento(e)}</div></div>)}</section>)}</div></>}<AudienciasConsulta onResultados={(filas,consultado)=>guardarCartera(integrarAudiencias(propios,filas,consultado))} despacho={cuenta?.rol==='despacho_judicial'?cuenta.codigoDespacho:undefined}/></div>;
}
