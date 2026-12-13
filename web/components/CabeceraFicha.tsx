"use client";
import {plazoProceso} from '@/lib/mis-procesos';
import {hoyBogota} from '@/lib/fechas';
import {AVISO_COLORES} from '@/lib/vistas-proceso';
import {SemaforoPlazo} from './SemaforoPlazo';
import {useCuenta} from './SesionCuenta';
import Link from 'next/link';
import type { ProcesoLocal } from '@/lib/cartera';
import { formatoRadicado } from '@/lib/formato';
import { RadicadoCopiable } from './BotonCopiar';
import { ProcedenciaConsulta } from './ProcedenciaConsulta';

export function CabeceraFicha({ proceso: p }: { proceso: ProcesoLocal }) {
  const cuenta=useCuenta();
  const regreso=cuenta?.rol==='abogado'?'/bandeja':cuenta?.rol==='despacho_judicial'?'/despacho':cuenta?.rol==='entidad_admin'?'/entidad/procesos':'/consulta';
  const r = p.resultado;
  const campos = [['Alias', p.datos.alias], ['Despacho', r?.despacho], ['Clase de proceso', r?.clase], ['Especialidad', p.datos['tipo de proceso'] || r?.tipo], ['Plataforma del expediente', r?.fuente]];
  return <header className="border-b border-filete pb-6">
    <Link href={regreso} className="enlace-tactil">Volver a {cuenta?.rol==='abogado'?'la bandeja':cuenta?.rol==='despacho_judicial'?'mi despacho':cuenta?.rol==='entidad_admin'?'los procesos de la entidad':'Consultar'}</Link>
    <div className="grid gap-6 lg:grid-cols-2">
      <div><h1 className="sr-only">Ficha del proceso {formatoRadicado(p.radicado)}</h1><RadicadoCopiable valor={p.radicado} /></div>
      <dl>{campos.map(([nombre, valor]) => <div key={nombre} className="border-b border-filete py-2"><dt className="text-meta text-texto-2">{nombre}</dt><dd>{valor || 'Sin dato en la fuente'}</dd></div>)}</dl>
    </div>
    <SemaforoPlazo tono={plazoProceso(p,hoyBogota()).tono} detalle={plazoProceso(p,hoyBogota()).texto} /><p className="text-meta">{AVISO_COLORES}</p>
    <a className="enlace-tactil" href="#documentos-proceso">Ver documentos · {(r?.actuaciones??[]).filter(a=>a.conDocumentos||a.anexos?.length).length} actuaciones con anexos</a><h2 className="titular mt-4 text-titulo-3">Fuentes de este proceso</h2>
    <ProcedenciaConsulta fuente={r?.fuente} consultado={r?.consultado} enlace={r?.enlace} />
    <p className="text-meta">Información pública de consulta. Atalaya no es un canal de notificación oficial ni calcula términos oficiales.</p>
  </header>;
}
