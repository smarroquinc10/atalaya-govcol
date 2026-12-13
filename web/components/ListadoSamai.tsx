"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";
import {SelloCaptura} from './SelloCaptura';
import type {ActuacionConsulta} from '@/lib/cartera';
import {useState} from 'react';
export function ListadoSamai({url,radicado}:{url:string;radicado:string}) {
  const [documentos,setDocumentos]=useState<{nombre:string;fecha:string|null;sello?:ActuacionConsulta["sello"]}[]>([]);const [mensaje,setMensaje]=useState('');const [ocupado,setOcupado]=useState(false);
  async function cargar() {
    setOcupado(true);
    try {const r=await fetch('/api/documentos-samai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,radicado})});const d=await r.json();if(!r.ok)throw Error();setDocumentos(d.documentos);setMensaje(`${d.documentos.length} documentos públicos del expediente · consulta ${fechaVisible(d.consultado)}`);}catch{setMensaje('No se pudo leer; abrir en fuente oficial');}finally{setOcupado(false);}
  }
  return <div><button className="enlace-tactil" onClick={()=>void cargar()} disabled={ocupado}>Listar documentos públicos del expediente</button><p role="status">{mensaje}</p><ul>{documentos.map((d,i)=><li key={i}><a className="enlace-tactil" href={url} target="_blank" rel="noreferrer">{d.nombre} · {fechaVisible(d.fecha)}</a><SelloCaptura sello={d.sello}/></li>)}</ul><p className="text-meta">Los enlaces abren la página oficial. La descarga individual se realiza allí.</p></div>;
}
