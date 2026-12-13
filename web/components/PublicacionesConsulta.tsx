"use client";
import {useSyncExternalStore} from 'react';
import {fechaHora as fechaVisible} from '@/lib/formato';
import {enlacePublicaciones,coincidenciaDocumento} from '@/lib/publicaciones';
import {oficial} from '@/lib/seguridad-consulta';
import {despachoDocumental,cargarDocumentos,claveDocumental,escucharDocumentos,verDocumentos,SIN_DOCUMENTOS,type PedidoDocumental,type DocumentoPublicado,type EstadoPublicado} from '@/lib/documentos-ficha';
import {SelloCaptura} from './SelloCaptura';

export function useDocumentos(pedido:PedidoDocumental) {
 const clave=claveDocumental(pedido);
 return useSyncExternalStore(escucharDocumentos,()=>verDocumentos(clave),()=>SIN_DOCUMENTOS);
}
export function DocumentoOficial({d,coincidencia}:{d:DocumentoPublicado;coincidencia?:string|null}) {
 if(!oficial(d.url))return null;
 const paginaSamai=d.url.includes('/DocumentosExpediente.aspx');
 return <li><p>{d.nombre}{coincidencia?` · Coincidencia con el radicado: ${coincidencia}`:''}</p><a className="enlace-tactil" href={d.url} target="_blank" rel="noreferrer">{paginaSamai?'Abrir documento en el expediente oficial ↗':'Abrir documento oficial ↗'}</a>{d.fecha&&<p>Incorporación: {fechaVisible(d.fecha)}</p>}<SelloCaptura sello={d.sello}/>{d.avisoSello&&<p>{d.avisoSello}</p>}</li>;
}
function DocumentosEstado({e,radicado,despacho}:{e:EstadoPublicado;radicado:string;despacho:string}) {
 const coincide=(d:DocumentoPublicado)=>coincidenciaDocumento(d.nombre,radicado,despacho);
 return <section><h4>Documentos del estado de este despacho {e.numero?`No. ${e.numero}`:''} del {fechaVisible(e.fechaEstado)}</h4><p>{e.titulo}</p><p>Fecha de publicación: {fechaVisible(e.fechaPublicacion)}</p><SelloCaptura sello={e.sello}/>{e.avisoSello&&<p>{e.avisoSello}</p>}{!e.documentos.some(coincide)&&<p>No encontramos una coincidencia con el radicado en los nombres de los archivos. Revise los documentos del estado en la fuente oficial.</p>}{e.nota&&<p>{e.nota}</p>}{oficial(e.url)&&<a className="enlace-tactil" href={e.url} target="_blank" rel="noreferrer">Abrir estado en fuente oficial</a>}<ul>{e.documentos.filter(coincide).map(d=><DocumentoOficial key={d.url} d={d} coincidencia={coincide(d)}/>)}</ul>{e.documentos.some(d=>!coincide(d))&&<details><summary>Otros documentos del mismo estado (pueden ser de otros procesos)</summary><ul>{e.documentos.filter(d=>!coincide(d)).map(d=><DocumentoOficial key={d.url} d={d}/>)}</ul></details>}</section>;
}
export function PublicacionesConsulta({radicado,fecha,codigoDespacho,fechaPublicada}:{radicado:string;fecha:string;codigoDespacho?:string|null;fechaPublicada?:string|null}) {
 const despacho=despachoDocumental(codigoDespacho);
 const pedido={radicado,despacho,fechas:[...new Set([fecha,fechaPublicada].filter((f):f is string=>!!f).map(f=>f.slice(0,10)))]};
 const vista=useDocumentos(pedido);
 const estados=[...new Map(vista.datos.flatMap(d=>d.estados??[]).map(e=>[e.url,e])).values()];
 return <div className="mt-3 border-t border-filete pt-3" data-documentos-estado={fecha.slice(0,10)}>
  {despacho&&<button className="enlace-tactil" disabled={vista.ocupado} onClick={()=>void cargarDocumentos(pedido,true)}>{vista.consultado?'Actualizar documentos':'Traer documentos de este estado'}</button>}
  {!despacho&&<p>El despacho vigente no está confirmado. Selecciónelo en el portal oficial para consultar el estado.</p>}
  <a className="enlace-tactil" href={enlacePublicaciones(despacho,fecha)} target="_blank" rel="noreferrer">Abrir Publicaciones Procesales · buscar {radicado.slice(12,16)}-{radicado.slice(16,21)}</a>
  <p role="status">{vista.mensaje|| (vista.consultado&&!estados.length?'No encontramos documentos para estas fechas. Revise el estado en la fuente oficial.':'')}</p>
  {vista.datos.map((d,i)=><div key={i}>{d.consultado&&<p>Consulta: {fechaVisible(d.consultado)}</p>}{d.avisoSello&&<p>{d.avisoSello}</p>}{d.parcial&&<p>{d.mensaje}</p>}</div>)}
  {estados.map(e=><DocumentosEstado key={e.url} e={e} radicado={radicado} despacho={despacho}/>)}
 </div>;
}
