"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";
import {SelloCaptura} from './SelloCaptura';
import {versionAudiencia,inicioBogota,rangoAudiencias,diaAudiencia} from '@/lib/audiencias';
import {useState} from 'react';
import {hoyBogota} from '@/lib/fechas';
import {sumarDias} from '@/lib/festivos';
import {urlSegura} from '@/lib/cartera';
import {BotonIcs} from './BotonIcs';
import type {AudienciaPublica} from '@/lib/audiencias-servidor';
export function AudienciasConsulta({despacho,onResultados}:{despacho?:string;onResultados?:(filas:AudienciaPublica[],consultado:string)=>void}) {
 const [calendario,setCalendario]=useState(false);const [diaElegido,setDiaElegido]=useState('');
 const [valor,setValor]=useState(despacho??'');const [tipo,setTipo]=useState(despacho?'despacho':'proceso');const [dias,setDias]=useState(despacho?0:30);const [filas,setFilas]=useState<(AudienciaPublica&{secuencia:number;reprogramada:boolean})[]>([]);const [mensaje,setMensaje]=useState('');
 async function consultar() {
  setMensaje('Consultando el Sistema de Audiencias…');
  try {const {inicio,fin}=rangoAudiencias(hoyBogota(),dias);const r=await fetch('/api/audiencias',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tipo,valor,inicio,fin})});const d=await r.json();if(!r.ok)throw Error(d.mensaje);
   const anteriores=JSON.parse(localStorage.getItem('atalaya.audiencias')??'{}');
   const nuevas=d.agendamientos.map((a:AudienciaPublica)=>versionAudiencia(a,anteriores[a.agendamientoID]));
   for(const a of nuevas)anteriores[a.agendamientoID]=a;localStorage.setItem('atalaya.audiencias',JSON.stringify(anteriores));setFilas(nuevas);onResultados?.(nuevas,d.consultado);setMensaje(`${d.avisoSello?d.avisoSello+'. ':''}${d.mensaje} · consulta ${fechaVisible(d.consultado)}`);
  }catch{setMensaje('No se pudo completar la consulta del Sistema de Audiencias');}
 }
 return <section className="my-6"><h2 className="titular text-titulo-2">Audiencias publicadas</h2><label>Buscar por<select className="enlace-tactil" value={tipo} onChange={e=>setTipo(e.target.value)}><option value="proceso">Radicado</option><option value="despacho">Código de despacho</option></select></label><input className="border p-2" aria-label="Radicado o código de despacho" value={valor} onChange={e=>setValor(e.target.value)}/><div>{[[0,'Hoy'],[7,'Esta semana'],[30,'Próximos 30 días']].map(([n,t])=><button className="enlace-tactil" key={n} aria-pressed={dias===n} onClick={()=>setDias(Number(n))}>{t}</button>)}</div><button className="enlace-tactil" onClick={()=>void consultar()}>Consultar audiencias</button><p role="status">{mensaje}</p><div className="flex flex-wrap gap-3"><button className="enlace-tactil" aria-pressed={!calendario} onClick={()=>{setCalendario(false);setDiaElegido('');}}>Lista de audiencias</button><button className="enlace-tactil" aria-pressed={calendario} onClick={()=>setCalendario(true)}>Calendario</button></div>{calendario?<div className="grid grid-cols-7 gap-1" aria-label="Calendario de audiencias">{Array.from({length:rangoAudiencias(hoyBogota(),dias).cantidad},(_,i)=>sumarDias(rangoAudiencias(hoyBogota(),dias).inicio,i)).map(d=><button className="min-h-16 border border-filete p-1 text-meta" key={d} aria-pressed={diaElegido===d} onClick={()=>setDiaElegido(d)}>{fechaVisible(d)}<span className="block">{filas.filter(a=>diaAudiencia(a.fechaRealizacion)===d).length}</span></button>)}</div>:null}<ol>{filas.filter(a=>!diaElegido||diaAudiencia(a.fechaRealizacion)===diaElegido).map(a=><li className="border-b py-3" key={a.agendamientoID}><strong>{fechaVisible(a.fechaRealizacion)} · {a.tipoAudiencia}</strong><SelloCaptura sello={a.sello}/>{a.avisoSello?<p>{a.avisoSello}</p>:null}<p>{a.despachoSolicitante} {a.reprogramada?'· Audiencia reprogramada':''}</p>{urlSegura(a.urlSala??a.enlaceAudiencia)?<a className="enlace-tactil" href={a.urlSala??a.enlaceAudiencia} target="_blank" rel="noreferrer">Unirse</a>:<p>La fuente no publicó enlace de sala.</p>}<BotonIcs texto="Agregar a mi calendario" eventos={[{id:`audiencia-${a.agendamientoID}`,titulo:a.tipoAudiencia??'Audiencia',descripcion:'Transcrito del Sistema de Audiencias; confirme en la fuente',inicio:inicioBogota(a.fechaRealizacion),secuencia:a.secuencia,cancelado:/cancelad/i.test(a.estado??'')}]} /></li>)}</ol></section>;
}
