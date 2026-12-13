"use client";
import {hoyBogota} from '@/lib/fechas';
import {SemaforoProceso} from './SemaforoPlazo';
import type { ProcesoLocal } from '@/lib/cartera';
import { formatoRadicado } from '@/lib/formato';
import { RadicadoCopiable } from './BotonCopiar';
import { ProcedenciaConsulta } from './ProcedenciaConsulta';

export function CabeceraFicha({ proceso: p,hoy=hoyBogota() }: { proceso: ProcesoLocal;hoy?:string }) {
  const r = p.resultado;
  const campos = [['Alias', p.datos.alias], ['Despacho', r?.despacho], ['Clase de proceso', r?.clase], ['Especialidad', p.datos['tipo de proceso'] || r?.tipo], ['Plataforma del expediente', r?.fuente]];
  return <header className="border-b border-filete pb-6">
    <div className="grid gap-6 lg:grid-cols-2">
      <div><h1 className="sr-only">Ficha del proceso {formatoRadicado(p.radicado)}</h1><RadicadoCopiable valor={p.radicado} /></div>
      <dl>{campos.map(([nombre, valor]) => <div key={nombre} className="border-b border-filete py-2"><dt className="text-meta text-texto-2">{nombre}</dt><dd>{valor || 'Sin dato en la fuente'}</dd></div>)}</dl>
    </div>
    <SemaforoProceso proceso={p} hoy={hoy} />
    <a className="enlace-tactil" href="#documentos-proceso">Ver documentos · {(r?.actuaciones??[]).filter(a=>a.conDocumentos||a.anexos?.length).length} actuaciones con anexos</a><h2 className="titular mt-4 text-titulo-3">Fuentes de este proceso</h2>
    <ProcedenciaConsulta fuente={r?.fuente} consultado={r?.consultado} enlace={r?.enlace} />
    <p className="text-meta">Información pública de consulta. Atalaya no es un canal de notificación oficial ni calcula términos oficiales.</p>
  </header>;
}
