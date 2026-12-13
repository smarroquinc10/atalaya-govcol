"use client";
import { fechaHora as fechaVisible } from "@/lib/formato";
import { useCartera } from './CarteraLocal';
export function ProcesosBasicos() {
  const {procesos,error}=useCartera();
  return <section className="mt-6 grid gap-4"><h2 className="titular text-titulo-2">Sus procesos guardados</h2>{error?<p role="alert">{error}</p>:null}{!procesos.length?<p>No tiene procesos guardados. Consulte uno por su número para comenzar.</p>:null}{procesos.map(p=>{
    const ultima=p.novedades.at(-1);
    const fecha=p.resultado?.actuaciones?.map(a=>a.inicioTermino).filter((f):f is string=>!!f && f>=new Date().toISOString().slice(0,10)).sort()[0];
    return <article key={p.radicado} className="border border-filete bg-hoja p-4"><h3 className="titular text-titulo-3">{p.datos.alias||'Proceso guardado'}</h3><p className="break-all font-mono text-meta">{p.radicado}</p><p className="mt-3">Fase: {p.datos['fecha de cierre']?'El proceso terminó':'El proceso sigue en trámite'}</p><p>Próxima fecha: {fecha?fechaVisible(fecha):'El despacho no ha informado una próxima fecha.'}</p><p>Último movimiento: {ultima?`${ultima.tipo} · ${fechaVisible(ultima.fecha)}`:'No hay movimientos publicados.'}</p><p className="text-meta">{p.resultado?.demostracion?'Datos ficticios. ':''}Consulte el expediente para confirmar.</p></article>;
  })}</section>;
}
