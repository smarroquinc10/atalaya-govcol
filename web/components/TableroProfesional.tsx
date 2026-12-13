"use client";
import {SemaforoPlazo} from './SemaforoPlazo';
import {PanelResumen} from './PanelResumen';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import {crearOperacionCarga} from '@/lib/operacion-carga';
import { filtrarBandeja, SIN_FILTROS, tieneActuacionHoy, pendientesProceso } from '@/lib/bandeja';
import { FiltrosDeBandeja, ResumenDelDia, EstadisticasBandeja } from './ResumenBandeja';
import {RotuloDependencia} from './Entidad';
import { useCartera } from './CarteraLocal';
import { useCuenta } from './SesionCuenta';
import { hoyBogota } from '@/lib/fechas';
import { fechaHora, fechaLarga, formatoRadicado } from '@/lib/formato';
import { guardarCartera, novedadesResultado, revisarSeleccion, urlSegura, PORTAL_CPNU, type ProcesoLocal } from '@/lib/cartera';
import { consultarTanda } from '@/lib/consulta-multiple';
import { consultarPublico } from '@/lib/consulta-publica';
import { LineaFases } from './LineaFases';
import { lineaTemporal } from '@/lib/fases';
import { NotaSirna } from './NotaSirna';
import { eventosProcesos, AVISO_COLORES } from '@/lib/vistas-proceso';
import { PLAZOS, requiereAvisoConsulta, conservarConsulta, contarPlazos, filtrarPorPlazo, fuentesConsultadas, lecturaActuacion, plazoProceso, ultimaActuacion, type Plazo } from '@/lib/mis-procesos';

export function TarjetaProfesional({ p, hoy, juez = false }: { p: ProcesoLocal; hoy: string; juez?: boolean }) {
  return <article className="tarjeta-profesional linea-evento bg-hoja">
    <PrimerasLineas p={p} hoy={hoy} />
    <p className="text-meta">{tieneActuacionHoy(p, hoy) ? 'Actuación de hoy · ' : ''}{pendientesProceso(p)} actuaciones sin revisar</p>
    <FaseTarjeta p={p} hoy={hoy} />
    <SemaforoPlazo tono={plazoProceso(p,hoy).tono} detalle={plazoProceso(p,hoy).texto} />
    <p className="text-meta">{AVISO_COLORES}</p>
    <PartesTarjeta p={p} />
    <p>{p.resultado?.despacho || 'Aún no consultado. Toque Actualizar.'}</p>
    <TextoDespacho p={p} />
    <AccionesTarjeta p={p} />
    <FuenteTarjeta p={p} />
    {juez && <AbogadosTarjeta p={p} />}
  </article>;
}
function PrimerasLineas({ p, hoy }: { p: ProcesoLocal; hoy: string }) {
  const plazo = plazoProceso(p, hoy);
  const ultima = ultimaActuacion(p);
  const lectura = lecturaActuacion(ultima?.tipo ?? 'Aún no hay actuaciones cargadas.');
  return <><p className="text-meta">{plazo.texto}</p>
    <h2 className="my-3 text-[18px] font-bold">{fechaLarga(ultima?.fecha)} · {lectura.claro}</h2>
    <p>Qué hacer: {ultima ? lectura.accion : 'Toque Actualizar para consultar las actuaciones.'}</p></>;
}
function FaseTarjeta({ p,hoy }: { p: ProcesoLocal;hoy:string }) {
  const tipo = p.datos['tipo de proceso'] ?? p.resultado?.tipo ?? 'Tipo no informado';
  return <div className="my-3"><p>{tipo}</p><LineaFases compacto tipo={tipo} clase={p.resultado?.clase ?? p.resultado?.tipo} despacho={p.resultado?.despacho} actuaciones={p.resultado?.actuaciones ?? p.novedades} etapa={p.resultado?.etapa} hoy={hoy} tono={plazoProceso(p,hoy).tono} /></div>;
}
function PartesTarjeta({ p }: { p: ProcesoLocal }) {
  return p.resultado?.partes?.map((parte, i) => <p key={i}>{parte.rol || 'Parte'}: {parte.nombre || 'Nombre no informado'}</p>);
}
function TextoDespacho({ p }: { p: ProcesoLocal }) {
  const ultima = ultimaActuacion(p);
  const lectura = lecturaActuacion(ultima?.tipo ?? '');
  return <div className="my-3 border-l-2 border-filete pl-3"><p className="whitespace-pre-wrap">Texto del despacho: {ultima?.tipo}{ultima?.anotacion ? ` — ${ultima.anotacion}` : ''}{!ultima && 'Aún no consultado. Toque Actualizar.'}</p><p>Ayuda de lectura. Puede no coincidir.</p>{lectura.aviso.startsWith('Sin lectura') && <p>{lectura.aviso}</p>}</div>;
}
function FuenteTarjeta({ p }: { p: ProcesoLocal }) {
  return <>{p.resultado?.consultado && <p>Fuente: {p.resultado.fuente || 'No informada'} · Consultado el {fechaHora(p.resultado.consultado)}</p>}
    {requiereAvisoConsulta(p.resultado) && <p role="status">La actualización está pendiente. Conservamos el último dato disponible: {fechaHora(p.resultado?.consultado)}.</p>}
    {p.resultado?.parcial && <p>La consulta está incompleta. Confirme la última actuación en el portal oficial.</p>}</>;
}
function AbogadosTarjeta({ p }: { p: ProcesoLocal }) {
  return p.resultado?.partes?.filter(a => /apoderad|abogad/i.test(a.rol ?? '')).map((a, i) => <NotaSirna key={i} abogado={{ nombre: a.nombre ?? 'Abogado vinculado' }} />);
}
function EstadoVista({ p, vista }: { p: ProcesoLocal; vista: boolean }) {
  const fecha = p.bitacora?.filter(e => e.accion === 'revisar').map(e => e.fecha).sort().at(-1);
  return <p>{vista ? (fecha ? `Vista el ${fechaHora(fecha)}` : 'Vista') : 'Sin abrir'}</p>;
}
function AccionesTarjeta({ p }: { p: ProcesoLocal }) {
  const [mensaje, setMensaje] = useState('');
  const vista = p.novedades.length > 0 && p.novedades.every(n => n.revisada);
  async function copiar() {
    try { await navigator.clipboard.writeText(p.radicado); setMensaje('Radicado copiado.'); }
    catch { setMensaje('No se pudo copiar. Seleccione el radicado y cópielo.'); }
  }
  function marcar() {
    try {
      const ids = p.novedades.map(n => n.id);
      if (vista) {
        const eventos = p.novedades.map(n => ({ novedad: n.id, autor: '', fecha: '', vista: 'bandeja', accion: 'revisar' as const, anterior: false, huella: n.huella }));
        revisarSeleccion({ [p.radicado]: ids }, { [p.radicado]: eventos });
      } else revisarSeleccion({ [p.radicado]: ids });
      setMensaje(vista ? 'Marcada como no vista.' : 'Marcada como vista.');
    } catch { setMensaje('No se pudo guardar. Vuelva a intentarlo.'); }
  }
  return <><p className="break-all">Radicado: <Link href={'/proceso/' + p.radicado}>{formatoRadicado(p.radicado)}</Link></p>
    <div className="acciones-proceso"><button onClick={() => void copiar()}>Copiar radicado</button><a href={urlSegura(p.resultado?.enlace) ? p.resultado.enlace : PORTAL_CPNU} target="_blank" rel="noreferrer">Ver en el portal oficial<span className="sr-only"> (otra pestaña)</span></a></div>
    <Link className="enlace-tactil" href={'/proceso/' + p.radicado}>Abrir ficha</Link>
    <EstadoVista p={p} vista={vista} />
    <button disabled={!p.novedades.length} onClick={marcar}>{vista ? 'Marcar como no vista' : 'Marcar como vista'}</button><p role="status">{mensaje}</p></>;
}

export function TableroProfesional() {
  const cancelacion=useRef(new AbortController());
  useEffect(()=>{cancelacion.current=new AbortController();return()=>cancelacion.current.abort();},[]);
  const { procesos, error } = useCartera();
  const cuenta = useCuenta();
  const juez = cuenta?.rol === 'despacho_judicial';
  const [buscar, setBuscar] = useState('');
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [plazo, setPlazo] = useState<Plazo | ''>('');
  const [limite, setLimite] = useState(10);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const codigo = cuenta?.codigoDespacho;
  const propios = procesosDelDespacho(procesos, juez, codigo);
  const hoy = hoyBogota();
  const visibles = filtrarBandeja(filtrarPorPlazo(propios, plazo, buscar, hoy), filtros, hoy);
  const cuentas = contarPlazos(propios, hoy);
  const ultima = propios.map(p => p.resultado?.consultado).filter(Boolean).sort().at(-1);
  const fallidos = propios.filter(p => requiereAvisoConsulta(p.resultado));
  async function actualizar() {
    if (ocupado) return;
    const operacion=crearOperacionCarga(cancelacion.current.signal);
    setOcupado(true);
    setMensaje('Consultando los procesos…');
    try {
      for (let inicio = 0; inicio < propios.length; inicio += 20) {
        await consultarTanda(propios.slice(inicio, inicio + 20).map(p => p.radicado), rad=>consultarPublico(rad,operacion.pedir), (r, estado, resultado) => {
          operacion.comprobar();
          setMensaje(formatoRadicado(r) + ' · ' + estado);
          if (resultado) {
            const p = propios.find(p => p.radicado === r)!;
            guardarCartera([{ ...p, resultado: conservarConsulta(p.resultado, resultado, new Date().toISOString()), novedades: novedadesResultado(resultado) }]);
          }
        });
      }
      setMensaje('Consulta terminada. Revise los avisos de cada fuente.');
    } catch { setMensaje('No se pudo completar la actualización. Vuelva a intentarlo.'); }
    finally { setOcupado(false); }
  }
  return <div className="tablero-profesional mx-auto max-w-pagina px-4 py-8">
    <h1 className="titular text-titulo-1">{juez ? 'Juzgado' : 'Mis procesos'}</h1>
    <RotuloDependencia />
    {juez && <p>Rama Judicial</p>}
    <IdentidadDespacho juez={juez} codigo={codigo} />
    <p className="my-3">{propios.length} procesos. Última consulta: {textoUltimaConsulta(ultima)}</p>
    <div className="acciones-proceso"><button disabled={ocupado || !propios.length} onClick={() => void actualizar()}>{ocupado ? 'Consultando…' : 'Actualizar'}</button><Link href="/registrar">Agregar radicado</Link></div>
    <ResumenDelDia procesos={propios} hoy={hoy} />
    <PanelResumen procesos={propios} hoy={hoy} compacto />
    <Link className="enlace-tactil" href="/registrar#varios">Cargar varios procesos (Excel o CSV)</Link>
    <p className="my-4 border border-filete p-3">La frase en claro es una ayuda. Vale el texto del despacho. Confirme en el portal oficial.</p>
    <p role="status">{mensaje}</p><ErrorCartera error={error} />
    <AvisoConsulta cantidad={fallidos.length} ultima={ultima} ocupado={ocupado} actualizar={actualizar} />
    <label className="my-4 block">Buscar por radicado, parte o juzgado<input type="search" placeholder="Radicado, alias, despacho o actuación" className="mt-2 block w-full border border-control p-3" value={buscar} onChange={e => { setBuscar(e.target.value); setLimite(10); }} /></label>
    <p className="text-meta">También puede buscar por alias o actuación, con tildes, mayúsculas y separadores del radicado.</p>
    <FiltrosDeBandeja procesos={propios} filtros={filtros} cambiar={f => { setFiltros(f); setLimite(10); }} />
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="Filtrar por plazo">{PLAZOS.map(f => <button key={f.id} className="plazo-proceso" data-plazo={f.id} aria-pressed={plazo === f.id} onClick={() => { setPlazo(plazo === f.id ? '' : f.id); setLimite(10); }}>{f.forma} {f.nombre} · {cuentas[f.id]}</button>)}</div>
    <p className="my-3">Según el vencimiento publicado o calculado con la duración registrada. Vence pronto: hoy o dentro de dos días calendario. Atención: de tres a cinco días. A tiempo: más de cinco días. Confirme en el expediente si el plazo sigue vigente.</p>
    {[plazo, buscar, ...Object.values(filtros)].some(Boolean) && <button onClick={() => { setPlazo(''); setBuscar(''); setFiltros(SIN_FILTROS); setLimite(10); }}>Mostrar todos los procesos</button>}
    <VacioProfesional propios={propios} visibles={visibles} error={error} />
    <div className="grid gap-4 lg:grid-cols-2">{visibles.slice(0, limite).map(p => <TarjetaProfesional key={p.radicado} p={p} hoy={hoy} juez={juez} />)}</div>
    {visibles.length > limite && <button onClick={() => setLimite(n => n + 10)}>Ver más procesos</button>}
    <section className="my-6"><h2 className="titular text-titulo-2">Próximas actuaciones publicadas</h2><p>{eventosProcesos(propios).length} fechas publicadas. <Link href="/agenda">Abrir Agenda</Link></p></section>
    {juez && <details className="my-6"><summary>Tiempos observados por fase</summary><p>Días calendario entre actuaciones; no son términos legales.</p>{visibles.slice(0, limite).map(p => <TiemposProceso key={p.radicado} p={p} hoy={hoy} />)}</details>}
    <EstadisticasBandeja procesos={propios} hoy={hoy} />
    <FuentesProfesionales procesos={propios} />
  </div>;
}
function TiemposProceso({ p, hoy }: { p: ProcesoLocal; hoy: string }) {
  const fases = lineaTemporal(p.datos['tipo de proceso'] ?? '', p.novedades, hoy);
  return <details><summary>{formatoRadicado(p.radicado)}</summary>{fases.length ? <ul>{fases.map((f, i) => <li key={i}>{f.fase}: {f.dias} días observados · {p.resultado?.fuente} · consulta {fechaHora(p.resultado?.consultado)}</li>)}</ul> : <p>Fase por confirmar. Las actuaciones disponibles no contienen señales suficientes.</p>}</details>;
}

function VacioProfesional({ propios, visibles, error }: { propios: ProcesoLocal[]; visibles: ProcesoLocal[]; error: string }) {
  if (error) return null;
  if (!propios.length) return <div className="my-4 border border-filete p-4"><p>No tiene procesos en esta lista. Agregue un radicado de 23 dígitos para consultarlo.</p><div className="acciones-proceso"><Link href="/registrar">Agregar radicado</Link><Link href="/registrar#varios">Subir Excel</Link></div></div>;
  if (!visibles.length) return <p>No hay procesos que coincidan con su búsqueda o plazo. Pruebe otro filtro.</p>;
  return null;
}
function FuentesProfesionales({ procesos }: { procesos: ProcesoLocal[] }) {
  return <section><h2 className="titular text-titulo-2">Disponibilidad de las fuentes</h2><ul className="grid gap-3 sm:grid-cols-2">{fuentesConsultadas(procesos).map(([fuente, r]) => <li key={fuente} className="border border-filete p-3"><strong>{fuente}</strong><p>{r.ok ? 'Respondió a la consulta.' : r.ultimoIntento ? 'Conservamos los últimos datos disponibles; la actualización está pendiente.' : 'Pendiente de consulta.'}</p><p>Datos consultados el {fechaHora(r.consultado)}</p>{r.ultimoIntento && <p>Último intento: {fechaHora(r.ultimoIntento)}</p>}</li>)}</ul><p className="my-3">Correo, SGDE y SIUGJ: no se consultan automáticamente</p></section>;
}

function IdentidadDespacho({ juez, codigo }: { juez: boolean; codigo?: string }) {
  return juez ? <p>Código del despacho: {codigo || 'No informado'}</p> : null;
}
function textoUltimaConsulta(fecha?: string) {
  return fecha ? fechaHora(fecha) : 'Aún no consultado. Toque Actualizar.';
}

function procesosDelDespacho(procesos: ProcesoLocal[], juez: boolean, codigo?: string) {
  return juez ? procesos.filter(p => p.radicado.startsWith(codigo ?? 'sin-codigo')) : procesos;
}
export function AvisoConsulta({ cantidad, ultima, ocupado, actualizar }: { cantidad: number; ultima?: string; ocupado: boolean; actualizar: () => Promise<void> }) {
  if (!cantidad) return null;
  return <div role="alert"><p>Conservamos los últimos datos disponibles de {cantidad} procesos. La actualización está pendiente. Último dato: {fechaHora(ultima)}.</p><button disabled={ocupado} onClick={() => void actualizar()}>Volver a consultar</button></div>;
}
function ErrorCartera({ error }: { error: string }) {
  return error ? <p role="alert">{error}</p> : null;
}
