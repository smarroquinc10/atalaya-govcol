"use client";
import { fechaHora24 } from "@/lib/formato";
import {useEffect,useState} from 'react';
import catalogo from '@/data/casos-reales.json';
import {consultarPublico,recordarConsulta} from '@/lib/consulta-publica';
import type {ResultadoConsulta} from '@/lib/cartera';
import Link from 'next/link';
export function CasoPortada(){
 const [resultado,setResultado]=useState<ResultadoConsulta|null>(null);
 useEffect(()=>{let activo=true;const timer=setTimeout(()=>{void consultarPublico(catalogo.casos[0].radicado).then(r=>{if(activo){setResultado(r);recordarConsulta(r);}}).catch(()=>{if(activo)setResultado({ok:false,fuente:'CPNU'});});},0);return()=>{activo=false;clearTimeout(timer);};},[]);
 return <section className="mx-auto max-w-pagina px-4 pb-10"><h2 className="titular text-titulo-2">Un proceso consultado en las fuentes</h2>{!resultado?<p role="status">Consultando el proceso en CPNU…</p>:resultado.ok&&resultado.encontrado?<><p className="break-all">{resultado.radicado} · {resultado.despacho}</p><p>Fuente: {resultado.fuente} · Consultado el {resultado.consultado ? fechaHora24(resultado.consultado) : "sin hora"}, hora de Colombia</p><Link className="enlace-tactil" href={'/proceso/'+resultado.radicado}>Ver la ficha del proceso</Link></>:<p>No pudimos consultar este proceso en {resultado.fuente??'CPNU'}. Esto no significa que no haya novedades. Pruebe con el buscador o consulte directamente la fuente.</p>}</section>;
}
