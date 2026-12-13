"use client";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useCartera} from './CarteraLocal';
import {useCuenta} from './SesionCuenta';
import {consultarPublico,recordarConsulta} from '@/lib/consulta-publica';
import {novedadesResultado,type ResultadoConsulta} from '@/lib/cartera';
import {LineaTiempo} from './LineaTiempo';
import {NotaSirna} from './NotaSirna';
import {DatosPublicos} from './DatosPublicos';
import {DocumentosConsulta} from './DocumentosConsulta';
export function FichaProceso({radicado}:{radicado:string}){
 const {procesos}=useCartera();const cuenta=useCuenta();const guardado=procesos.find(p=>p.radicado===radicado);
 const [resultado,setResultado]=useState<ResultadoConsulta|null>(null);const [ocupado,setOcupado]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{let activo=true;const timer=setTimeout(async()=>{try{const texto=sessionStorage.getItem('atalaya.consulta.'+radicado);if(texto){const r=JSON.parse(texto);if(r.radicado===radicado){if(activo)setResultado(r);return;}}if(guardado)return;setOcupado(true);const r=await consultarPublico(radicado);if(activo){setResultado(r);recordarConsulta(r);}}catch{if(activo)setError('No pudimos consultar CPNU / SAMAI. Esto no significa que no haya novedades.');}finally{if(activo)setOcupado(false);}},0);return()=>{activo=false;clearTimeout(timer);};},[radicado,guardado]);
 const r=resultado??guardado?.resultado;
 if(ocupado||!r)return <div className="p-6"><p role="status">{error||'Consultando las actuaciones en CPNU / SAMAI…'}</p><Link href="/consulta">Volver a Consultar</Link></div>;
 if(r.reservado)return <p className="p-6">Reservado en la fuente oficial. No se muestran datos.</p>;
 const p={radicado,datos:guardado?.datos??{'tipo de proceso':'civil'},resultado:r,novedades:novedadesResultado(r)};
 return <div className="mx-auto max-w-pagina px-4 py-8"><Link href="/consulta" className="enlace-tactil">Consultar procesos</Link><h1 className="titular break-all text-titulo-2">{radicado}</h1><p>{r.despacho}</p>{!r.ok&&<p role="alert">{r.mensaje??'No pudimos consultar la fuente.'} Aviso informativo; no reemplaza la notificación del despacho.</p>}{r.parcial&&<p>Historial parcial; consulte el expediente original.</p>}<DatosPublicos res={r}/>{cuenta?.rol==='despacho_judicial'&&<section><h2 className="titular text-titulo-2">Abogados vinculados</h2>{r.partes?.filter(a=>/apoderad|abogad/i.test(a.rol??'')).map((a,i)=><NotaSirna key={i} abogado={{nombre:a.nombre??'Abogado vinculado'}}/>)}{!r.partes?.some(a=>/apoderad|abogad/i.test(a.rol??''))&&<p>La fuente consultada no informa abogados vinculados. La verificación en SIRNA y la confirmación del correo están pendientes.</p>}</section>}<LineaTiempo proceso={p}/><details><summary className="enlace-tactil">Documentos publicados</summary>{r.actuaciones?.slice(0,10).map((a,i)=><DocumentosConsulta key={i} a={a} radicado={radicado} fuente={r.fuente} despacho={r.despacho} consultado={r.consultado}/>)}</details></div>;
}
