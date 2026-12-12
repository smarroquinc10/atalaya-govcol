"use client";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useCartera } from "./CarteraLocal";
import { GRUPOS, IndiceCartera, atributos, type Filtros } from "@/lib/filtros";
import { descargar } from "@/lib/carga";

const escuchar=(fn:()=>void)=>{window.addEventListener('popstate',fn);return()=>window.removeEventListener('popstate',fn);};
export function TableroCartera() {
  const {procesos}=useCartera();
  const consulta=useSyncExternalStore(escuchar,()=>window.location.search,()=> '');
  const params=new URLSearchParams(consulta);
  const filtros:Filtros=Object.fromEntries(GRUPOS.map(g=>[g,params.getAll(g)]));
  const busqueda=params.get('q')??'';
  const indice=useMemo(()=>new IndiceCartera(procesos),[procesos]);
  const visibles=indice.filtrar(filtros,busqueda);
  const [desplazamiento,setDesplazamiento]=useState(0);
  const [mensaje,setMensaje]=useState('');
  const desde=Math.min(Math.floor(desplazamiento/136),Math.max(0,visibles.length-6));
  function cambiar(grupo:string,valor:string) {
    const nueva=new URLSearchParams(consulta);const seleccion=nueva.getAll(grupo);nueva.delete(grupo);
    if(grupo==='q') {if(valor)nueva.set('q',valor);} else for(const v of seleccion.includes(valor)?seleccion.filter(v=>v!==valor):[...seleccion,valor]) nueva.append(grupo,v);
    window.history.pushState(null,'',`?${nueva}`);window.dispatchEvent(new PopStateEvent('popstate'));setDesplazamiento(0);
  }
  function exportar() { try {descargar(visibles.map(p=>({...p.datos,radicado:p.radicado,...atributos(p)})),'xlsx','atalaya-cartera-filtrada');}catch{setMensaje('No se pudo exportar el tablero.');} }
  return <section className="mt-6 min-w-0" aria-label="Tablero de cartera">
    <h2 className="titular text-titulo-2">Así va su cartera</h2><p className="text-ui">{visibles.length} procesos. Cada cifra permite filtrar la lista.</p>
    <label className="mt-4 block text-ui">Buscar radicado, despacho, cliente o anotación<input className="min-h-fila w-full border border-control bg-hoja p-3" value={busqueda} onChange={e=>cambiar('q',e.target.value)}/></label>
    <details className="mt-4 border border-filete p-3" open><summary className="min-h-fila cursor-pointer text-ui">Filtros y estadísticas</summary><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{GRUPOS.map(grupo=><fieldset key={grupo} className="min-w-0"><legend className="text-ui font-semibold">{grupo}</legend>{[...indice.conteos(grupo,filtros,busqueda)].map(([valor,n])=><button key={valor} aria-pressed={filtros[grupo].includes(valor)} onClick={()=>cambiar(grupo,valor)} className="relative flex min-h-fila w-full items-center justify-between gap-3 border-b border-filete px-2 text-left text-meta"><span aria-hidden className="absolute inset-y-0 left-0 bg-hoja-2" style={{width:`${100*n/Math.max(1,procesos.length)}%`}}/><span className="relative">{valor}</span><span className="relative">{n}</span></button>)}</fieldset>)}</div></details>
    <div className="my-3 flex flex-wrap gap-2">{Object.entries(filtros).flatMap(([g,vs])=>vs.map(v=><button className="min-h-fila border border-control px-3 text-meta" key={`${g}-${v}`} onClick={()=>cambiar(g,v)}>{g}: {v} · Quitar</button>))}<button className="min-h-fila border border-control px-3 text-ui" onClick={exportar}>Exportar {visibles.length} procesos a Excel</button></div>
    <p role="status" className="text-ui">{mensaje}</p>
    <div className="h-[544px] overflow-y-auto border border-filete" tabIndex={0} aria-label="Procesos filtrados" onScroll={e=>setDesplazamiento(e.currentTarget.scrollTop)}><div style={{height:visibles.length*136,position:'relative'}}>{visibles.slice(desde,desde+8).map((p,i)=><article key={p.radicado} className="absolute left-0 right-0 h-[136px] overflow-hidden border-b border-filete bg-hoja p-3" style={{top:(desde+i)*136}}><Link className="flex min-h-fila items-center truncate text-ui font-semibold" href={`/proceso/local#${p.radicado}`}>{p.datos.alias||p.radicado}</Link><p className="truncate text-meta">{atributos(p).fase} · {atributos(p).despacho}</p><p className="truncate text-meta">Última actuación: {p.resultado?.ultimaActuacion??'Sin dato en la fuente'}</p></article>)}</div></div>
  </section>;
}
