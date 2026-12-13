"use client";
import { fechaHora24 } from "@/lib/formato";
import {useState} from 'react';
import * as catalogoJson from '@/data/casos-reales.json';
const catalogo = ((catalogoJson as unknown as { default?: typeof catalogoJson }).default ?? catalogoJson);
import {consultarPublico,recordarConsulta} from '@/lib/consulta-publica';
import type {ResultadoConsulta} from '@/lib/cartera';
import Link from 'next/link';
export function CasoPortada(){
 const [resultado,setResultado]=useState<ResultadoConsulta|null>(catalogo.casos[0].resultado);
 const [ocupado,setOcupado]=useState(false);const [actualizado,setActualizado]=useState(false);
 async function actualizar(){
  if(ocupado)return;setOcupado(true);
  try{const r=await consultarPublico(catalogo.casos[0].radicado);setResultado(r);recordarConsulta(r);setActualizado(true);}
  catch{setResultado({ok:false,fuente:'CPNU'});}
  finally{setOcupado(false);}
 }
 return <section className="mx-auto max-w-pagina px-4 pb-10"><h2 className="titular text-titulo-2">Un proceso consultado en las fuentes</h2><p>{actualizado?'Consulta solicitada desde esta pantalla.':'Copia del catálogo con su fecha original; no es una consulta en vivo.'}</p><button className="enlace-tactil" disabled={ocupado} onClick={()=>void actualizar()}>{ocupado?'Consultando…':'Actualizar consulta'}</button>{!resultado?<p role="status">No hay una copia disponible. Pulse Actualizar consulta.</p>:resultado.ok&&resultado.encontrado?<><p className="break-all">{resultado.radicado} · {resultado.despacho}</p><p>Fuente: {resultado.fuente} · Consultado el {resultado.consultado ? fechaHora24(resultado.consultado) : "sin hora"}, hora de Colombia</p><Link className="enlace-tactil" href={'/proceso/'+resultado.radicado}>Ver la ficha del proceso</Link></>:<p>No pudimos consultar este proceso en {resultado.fuente??'CPNU'}. Esto no significa que no haya novedades. Pruebe con el buscador o consulte directamente la fuente.</p>}</section>;
}
