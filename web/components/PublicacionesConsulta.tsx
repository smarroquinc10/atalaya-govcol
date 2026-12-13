"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";
import {SelloCaptura} from './SelloCaptura';
import type {ActuacionConsulta} from '@/lib/cartera';
import { useState } from 'react';
import { enlacePublicaciones } from '@/lib/publicaciones';
import { oficial } from '@/lib/seguridad-consulta';
interface Estado { avisoSello?:string; sello?:ActuacionConsulta["sello"]; url:string; titulo:string; numero:string; fechaEstado:string|null; fechaPublicacion:string|null; nota:string; documentos:{avisoSello?:string;sello?:ActuacionConsulta["sello"];nombre:string;url:string;fecha:string|null}[] }
export function PublicacionesConsulta({radicado,fecha,codigoDespacho}:{radicado:string;fecha:string;codigoDespacho?:string|null}) {
  const [estados,setEstados]=useState<Estado[]>([]);const [mensaje,setMensaje]=useState('');const [ocupado,setOcupado]=useState(false);
  // Un despacho desconocido no se reemplaza silenciosamente por el de origen.
  const despacho=codigoDespacho && /^\d{12}$/.test(codigoDespacho)?codigoDespacho:null;
  async function consultar() {
    setOcupado(true);setMensaje('Consultando estados y anexos del despacho…');
    try {
      const r=await fetch('/api/publicaciones',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({radicado,fecha,despacho})});
      const d=await r.json();if(!r.ok)throw Error(d.mensaje);
      setEstados(d.estados);setMensaje((d.avisoSello?`${d.avisoSello}. `:'')+(d.parcial?`${d.mensaje} Consulta: ${fechaVisible(d.consultado)}`:d.estados.length?`Consulta: ${fechaVisible(d.consultado)}`:`Este despacho no tiene publicaciones para esta búsqueda. Consulta: ${fechaVisible(d.consultado)}`));
    } catch {setMensaje('No se pudo leer; abrir en fuente oficial');} finally {setOcupado(false);}
  }
  return <div className="mt-3 border-t border-filete pt-3">
    {despacho?<button className="enlace-tactil" disabled={ocupado} onClick={()=>void consultar()}>Ver estado y anexos</button>:<p>No se informó el código del despacho actual; seleccione el despacho vigente en el portal oficial.</p>}
    <a className="enlace-tactil" href={enlacePublicaciones(despacho??'',fecha)} target="_blank" rel="noreferrer">Abrir Publicaciones Procesales · buscar {radicado.slice(12,16)}-{radicado.slice(16,21)}</a>
    <p role="status">{mensaje}</p>{estados.map((e,i)=><section key={i}><h4>Documentos del estado No. {e.numero} del {fechaVisible(e.fechaEstado)} de este despacho</h4><p>{e.titulo}</p><SelloCaptura sello={e.sello}/>{e.avisoSello?<p>{e.avisoSello}</p>:null}<p>Fecha de publicación: {fechaVisible(e.fechaPublicacion)}</p><p>{e.nota}</p>{oficial(e.url)?<a className="enlace-tactil" href={e.url} target="_blank" rel="noreferrer">Abrir estado en fuente oficial</a>:null}<ul>{e.documentos.filter(d=>oficial(d.url)).map(d=><li key={d.url}><a className="enlace-tactil" href={d.url} target="_blank" rel="noreferrer">{d.nombre}</a> · Incorporación: {fechaVisible(d.fecha)}<SelloCaptura sello={d.sello}/>{d.avisoSello?<p>{d.avisoSello}</p>:null}</li>)}</ul></section>)}
  </div>;
}
