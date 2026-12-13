"use client";
import {fechaHora as fechaVisible} from '@/lib/formato';
import {cargarDocumentos} from '@/lib/documentos-ficha';
import {DocumentoOficial,useDocumentos} from './PublicacionesConsulta';
export function ListadoSamai({url,radicado}:{url:string;radicado:string}) {
 const pedido={radicado,despacho:radicado.slice(0,12),fechas:[],url};
 const vista=useDocumentos(pedido);
 const documentos=vista.datos.flatMap(d=>d.documentos??[]);
 return <div>
  <button className="enlace-tactil" disabled={vista.ocupado} onClick={()=>void cargarDocumentos(pedido,true)}>{vista.consultado?'Actualizar documentos':'Traer documentos del expediente'}</button>
  <p role="status">{vista.mensaje||(vista.consultado&&!documentos.length?'No encontramos documentos públicos en este expediente. Revise la fuente oficial.':'')}</p>
  {vista.datos.map((d,i)=><div key={i}>{d.consultado&&<p>Consulta: {fechaVisible(d.consultado)}</p>}{d.avisoSello&&<p>{d.avisoSello}</p>}</div>)}
  <ul>{documentos.map((d,i)=><DocumentoOficial key={`${d.url}-${i}`} d={d}/>)}</ul>
  <a className="enlace-tactil" href={url} target="_blank" rel="noreferrer">Abrir documentos en SAMAI ↗</a>
  <p className="text-meta">Documentos públicos del expediente. Si SAMAI no entrega un enlace individual, abra la página oficial y seleccione el documento por su nombre.</p>
 </div>;
}
