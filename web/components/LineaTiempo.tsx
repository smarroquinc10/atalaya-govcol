"use client";
import {SemaforoPlazo} from './SemaforoPlazo';
import { fechaHora as fechaVisible } from "@/lib/formato";
import {useEffect,useState,useSyncExternalStore} from 'react';
import type {ProcesoLocal} from '@/lib/cartera';
import {urlSegura} from '@/lib/cartera';
import {AVISO_COLORES,idActuacion,urgenciaFecha} from '@/lib/vistas-proceso';
import {hoyBogota} from '@/lib/fechas';
import {MiniFases} from './FeedLocal';
import {DocumentosConsulta} from './DocumentosConsulta';
import {lecturaActuacion,explicaActuacion} from '@/lib/mis-procesos';
import {estimarFase} from '@/lib/fases';
function escucharFragmento(fn:()=>void){window.addEventListener('hashchange',fn);return()=>window.removeEventListener('hashchange',fn);}
export function LineaTiempo({proceso:p}:{proceso:ProcesoLocal}){
 const fragmento=useSyncExternalStore(escucharFragmento,()=>window.location.hash.slice(1),()=> '');
 const [soloDocumentos,setSoloDocumentos]=useState(false);
 const [tipo,setTipo]=useState('');const [fuente,setFuente]=useState('');const [limite,setLimite]=useState(10);
 const actuaciones=(p.resultado?.actuaciones??[]).map((a,i)=>({a,id:idActuacion(a,i)})).sort((x,y)=>(x.a.fecha??'').localeCompare(y.a.fecha??''));
 const visibles=actuaciones.filter(({a})=>(!soloDocumentos||a.conDocumentos||!!a.anexos?.length)&&(!tipo||a.tipo===tipo)&&(!fuente||(a.fuente??p.resultado?.fuente)===fuente));
 const posicion=visibles.findIndex(v=>v.id===fragmento);const desde=posicion<0?0:Math.floor(posicion/10)*10;
 useEffect(()=>{if(fragmento)document.getElementById(fragmento)?.scrollIntoView();},[fragmento,posicion]);
 return <section id="documentos-proceso" className="my-6"><h2 className="titular text-titulo-2">Línea de tiempo</h2><button className="enlace-tactil" aria-pressed={soloDocumentos} onClick={()=>{setSoloDocumentos(!soloDocumentos);setLimite(10);}}>Ver documentos y anexos publicados</button><MiniFases tipo={p.datos['tipo de proceso']??p.resultado?.tipo??''} fase={estimarFase(p.datos['tipo de proceso']??p.resultado?.tipo??'',p.novedades,p.resultado?.etapa)}/><p className="sticky top-0 z-10 my-4 border border-filete bg-hoja p-3 text-meta">{AVISO_COLORES}</p><div className="flex flex-wrap gap-4"><label>Tipo de actuación<select className="enlace-tactil max-w-full" value={tipo} onChange={e=>{setTipo(e.target.value);setLimite(10);}}><option value="">Todos</option>{[...new Set(actuaciones.map(x=>x.a.tipo).filter(Boolean))].map(t=><option key={t} value={t!}>{t}</option>)}</select></label><label>Fuente<select className="enlace-tactil" value={fuente} onChange={e=>setFuente(e.target.value)}><option value="">Todas</option>{[...new Set(actuaciones.map(({a})=>a.fuente??p.resultado?.fuente).filter(Boolean))].map(f=><option key={f}>{f}</option>)}</select></label></div>{!visibles.length&&<p className="my-4">No hay actuaciones para estos filtros. Consulte el proceso o revise directamente la fuente.</p>}<ol>{visibles.slice(desde,desde+limite).map(({a,id})=>{const urgencia=urgenciaFecha(a.fechaEvento??a.finTermino??a.inicioTermino,hoyBogota());return <li id={id} key={id} className="linea-evento"><SemaforoPlazo tono={urgencia.tono} /><h3 className="font-semibold">{a.tipo??'Actuación'}</h3><p>Fecha de la actuación: {fechaVisible(a.fecha)}</p>{(a.fechaEvento||a.finTermino||a.inicioTermino)&&<p>Fecha publicada: {fechaVisible(a.fechaEvento??a.finTermino??a.inicioTermino)}</p>}{a.anotacion&&<details><summary className="enlace-tactil">Texto del despacho · Expandir anotación completa</summary><p className="texto-original whitespace-pre-wrap break-words">{a.anotacion}</p></details>}{explicaActuacion(a.tipo??'',a.anotacion)&&<p className="my-3 text-ui">Explicación en lenguaje claro: {lecturaActuacion(a.tipo??'').claro} {lecturaActuacion(a.tipo??'').aviso} Vale el texto del despacho.</p>}<details><summary className="enlace-tactil">Documentos y anexos</summary><DocumentosConsulta a={a} radicado={p.radicado} despacho={p.resultado?.despacho} fuente={a.fuente??p.resultado?.fuente} consultado={a.consultado??p.resultado?.consultado}/></details><p className="text-meta">Fuente: {a.fuente??p.resultado?.fuente} · Consultado el {fechaVisible(a.consultado??p.resultado?.consultado)}</p>{urlSegura(a.enlace??p.resultado?.enlace)&&<a className="enlace-tactil" href={a.enlace??p.resultado?.enlace??undefined} target="_blank" rel="noreferrer">Ver en la fuente</a>}</li>;})}</ol>{visibles.length>desde+limite&&<button className="enlace-tactil" onClick={()=>setLimite(n=>n+10)}>Ver 10 actuaciones más</button>}</section>;
}
