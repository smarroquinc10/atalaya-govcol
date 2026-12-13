"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { FECHA_TERMINOS_DEMO, TERMINOS } from '@/data/demo';
import { antesHabiles, calcular, estado, NOTA_TERMINOS, parsearTerminos, SEMAFORO, VERSION_REGLAS, type Termino } from '@/lib/terminos';
import { hoyBogota } from '@/lib/fechas';
import { coincideBusqueda, limpiarRadicado } from '@/lib/radicado';
import { Campo, CampoRadicado } from './Campo';
import { Buscar } from './Buscar';
import { BotonIcs } from './BotonIcs';
import { Radicado } from './Radicado';
import { clavePrivada } from '@/lib/cuentas';

const CLAVE = 'atalaya.terminos.v1';
const BOTON = 'enlace-tactil border border-control px-4';
function suscribir(fn: () => void) {
  window.addEventListener('storage', fn); window.addEventListener('atalaya-terminos', fn);
  const reloj = window.setInterval(fn, 60000);
  return () => { window.removeEventListener('storage', fn); window.removeEventListener('atalaya-terminos', fn); window.clearInterval(reloj); };
}
function snapshot() { try { return localStorage.getItem(clavePrivada(CLAVE)) ?? '[]'; } catch { return '!'; } }
function useTerminos() {
  const [modoDemo, setModoDemo] = useState(false);
  const texto = useSyncExternalStore(suscribir, snapshot, () => '[]');
  const hoy = useSyncExternalStore(suscribir, hoyBogota, () => FECHA_TERMINOS_DEMO);
  const datos = useMemo(() => { try { return { propios: parsearTerminos(texto), error: '' }; } catch { return { propios: [] as Termino[], error: 'No se pudieron leer sus términos. Conserve los datos guardados antes de intentar recuperarlos.' }; } }, [texto]);
  function guardar(t: Termino) {
    if (datos.error) throw new Error(datos.error);
    const lista = [...datos.propios.filter(x => x.id !== t.id), t];
    parsearTerminos(JSON.stringify(lista));
    localStorage.setItem(clavePrivada(CLAVE), JSON.stringify(lista)); window.dispatchEvent(new Event('atalaya-terminos'));
  }
  return { ...datos, hoy, guardar, modoDemo, setModoDemo, lista: modoDemo ? TERMINOS : datos.propios };
}
function evaluar(t: Termino, hoy: string) {
  const calculo = calcular(t); const referencia = t.ejemplo ? FECHA_TERMINOS_DEMO : hoy;
  return { ...calculo, referencia, color: estado(calculo.vencimiento, referencia, t.confirmado, t) };
}
export function ResumenTerminos() {
  const { lista, hoy, error } = useTerminos(); const estados = lista.map(t => evaluar(t, hoy).color);
  return <aside className="border-y border-filete bg-hoja p-4" aria-label="Resumen de términos"><Link className="enlace-tactil" href="/terminos">{estados.filter(e => e === 'amarillo').length} términos en amarillo, {estados.filter(e => e === 'rojo').length} en rojo</Link><p className="text-meta">{estados.filter(e => e === 'vencido').length} vencidos · {estados.filter(e => e === 'gris').length} sin confirmar. Ejemplos ficticios al 11 dic. 2026; sus términos usan la fecha actual.</p>{error && <p role="alert">{error}</p>}</aside>;
}
export function AvisoTerminos() {
  const ruta = usePathname();
  return ['/', '/como-funciona'].includes(ruta) ? null : <ResumenTerminos />;
}
function DetalleTermino({ t, hoy, editar }: { t: Termino; hoy: string; editar?: (t: Termino) => void }) {
  const r = evaluar(t, hoy); const s = SEMAFORO[r.color];
  const total = Date.parse(r.vencimiento) - Date.parse(t.notificacion);
  const progreso = Math.min(100, Math.max(0, (Date.parse(r.referencia) - Date.parse(t.notificacion)) / total * 100));
  return <article className="termino-fila border-t border-filete py-6" data-estado={r.color}>
    <p className="termino-estado font-semibold"><span aria-hidden="true">{s.forma} </span>{s.texto}</p><h3 className="titular text-titulo-3">{t.alias}</h3><Radicado valor={t.radicado} /><p>{t.despacho}</p><p className="mt-2">Actuación: {t.actuacion}</p>
    <p>Notificación: <time>{t.notificacion}</time> · {t.confirmado ? 'Confirmada por usted' : 'Transcrita de la fuente; confírmela'}</p>
    <p>{t.dias} {t.dias === 1 ? 'día' : 'días'} {t.tipo === 'calendario' ? 'calendario' : t.dias === 1 ? 'hábil' : 'hábiles'} · Vacancia {t.vacancia === false ? 'desactivada para este despacho' : 'activada'}</p>
    <p>{t.ejemplo && <strong>Ejemplo; verifique la norma aplicable. </strong>}Norma registrada: {t.norma}</p>
    <p className="mt-2 font-semibold">Vencimiento calculado: <time>{r.vencimiento}</time>{!t.confirmado && ' (pendiente de confirmar)'}</p><p className="text-meta">Cálculo según datos registrados · {t.ejemplo ? `Datos ficticios al ${r.referencia}` : `Hoy: ${r.referencia}`}</p>
    <div className="termino-progreso" role="progressbar" aria-label="Tiempo transcurrido del término" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progreso)} aria-valuetext={`Hoy ${r.referencia}; vencimiento ${r.vencimiento}`}><span style={{ width: `${progreso}%` }} /><i style={{ left: `${progreso}%` }} aria-hidden="true" /></div><p className="text-meta">Marca vertical: hoy{t.ejemplo ? ' en la demostración' : ''}</p>
    <details className="mt-3"><summary className="enlace-tactil">Ver cómo se calculó</summary><p className="text-meta break-all">Reglas: {r.version}. Se empieza a contar el día siguiente a la notificación.</p><ol>{r.detalle.map(d => <li key={d.fecha} className="text-ui py-1">{d.fecha} · {d.cuenta ? 'Cuenta' : 'Se excluye'} · {d.motivo}</li>)}</ol></details>
    {t.confirmado ? <BotonIcs texto="Avisarme en mi calendario" variante="secundario" eventos={[{ id: t.id, titulo: `${t.alias}: ${t.actuacion}`, dia: r.vencimiento, descripcion: `${NOTA_TERMINOS} ${t.ejemplo ? 'Datos ficticios.' : ''}`, alarmas: [3, 1].map(n => `${antesHabiles(r.vencimiento, n, t)}T09:00:00-05:00`) }]} /> : <p className="text-meta">Confirme la fecha al registrar el término para activar los avisos.</p>}
    {editar && !t.ejemplo && <button type="button" className={BOTON} onClick={() => editar(t)}>Revisar datos y suspensiones</button>}
  </article>;
}
function FormularioTermino({ guardar, inicial }: { guardar: (t: Termino) => void; inicial?: Termino }) {
  const [radicado, setRadicado] = useState(inicial?.radicado ?? ''); const [mensaje, setMensaje] = useState('');
  const [suspensiones, setSuspensiones] = useState<{ desde: string; hasta: string; nota: string }[]>(inicial?.suspensiones ?? []);
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const d = new FormData(form); const texto = (k: string) => String(d.get(k) ?? '').trim();
    try {
      const t: Termino = { id: inicial?.id ?? `${limpiarRadicado(radicado)}-${texto('actuacion')}-${texto('notificacion')}`, radicado: limpiarRadicado(radicado), alias: texto('alias'), despacho: texto('despacho'), actuacion: texto('actuacion'), norma: texto('norma'), notificacion: texto('notificacion'), dias: Number(texto('dias')), tipo: texto('tipo') as 'habiles' | 'calendario', vacancia: d.has('vacancia'), confirmado: d.has('confirmado'), acuerdo2026: d.has('acuerdo'), suspensiones, version: VERSION_REGLAS };
      guardar(t); form.reset(); setRadicado(''); setSuspensiones([]); setMensaje('Término guardado en este navegador.');
    } catch (error) { setMensaje(error instanceof Error ? error.message : 'No se pudo guardar el término.'); }
  }
  return <details id="formulario-termino" open={inicial ? true : undefined} className="mt-6 border-y border-filete py-4"><summary className="enlace-tactil">{inicial ? "Revisar término" : "Agregar término"}</summary><form onSubmit={enviar} className="grid gap-4 mt-4">
    <CampoRadicado value={radicado} onChange={setRadicado} /><Campo etiqueta="Alias del proceso" name="alias" defaultValue={inicial?.alias} required /><Campo etiqueta="Despacho" name="despacho" defaultValue={inicial?.despacho} required /><Campo etiqueta="Actuación que abre el término" name="actuacion" defaultValue={inicial?.actuacion} required />
    <Campo etiqueta="Fecha de notificación" name="notificacion" defaultValue={inicial?.notificacion} type="date" required /><Campo etiqueta="Confirmo la fecha de notificación en el expediente" name="confirmado" type="checkbox" defaultChecked={inicial?.confirmado ?? false} ayuda="Si no la confirma, aparecerá Sin confirmar y no se enviarán avisos." />
    <Campo etiqueta="Número de días" name="dias" defaultValue={inicial?.dias} type="number" min={1} max={3660} required /><Campo como="select" etiqueta="Clase de días" name="tipo" defaultValue={inicial?.tipo ?? "habiles"}><option value="habiles">Hábiles</option><option value="calendario">Calendario (por ejemplo, tutela; verifique la norma)</option></Campo>
    <Campo etiqueta="Norma que usted aplica" name="norma" defaultValue={inicial?.norma} required ayuda="Ejemplo; verifique la norma aplicable: artículo 118 del Código General del Proceso." />
    <Campo etiqueta="Excluir vacancia judicial para este despacho" name="vacancia" type="checkbox" defaultChecked={inicial?.vacancia !== false} ayuda="Del 20 de diciembre al 10 de enero. Puede desactivarla; no se aplica a días calendario." />
    <Campo etiqueta="Aplicar suspensión PCSJA26-12615" name="acuerdo" type="checkbox" defaultChecked={inicial?.acuerdo2026 !== false} ayuda="13 a 17 de noviembre de 2026, en días hábiles. Verifique las excepciones aplicables al proceso." />
    <fieldset className="grid gap-3"><legend>Suspensiones de términos registradas</legend>{suspensiones.map((s, i) => <div key={i} className="grid gap-3 border border-filete p-3">{(['desde','hasta','nota'] as const).map(k => <Campo key={k} etiqueta={k === 'desde' ? 'Desde' : k === 'hasta' ? 'Hasta' : 'Nota o acuerdo'} type={k === 'nota' ? 'text' : 'date'} value={s[k]} required onChange={e => setSuspensiones(xs => xs.map((v,j) => j === i ? {...v,[k]:e.target.value} : v))} />)}<button type="button" className={BOTON} onClick={() => setSuspensiones(xs => xs.filter((_,j) => j !== i))}>Quitar suspensión {i + 1}</button></div>)}<button type="button" className={BOTON} onClick={() => setSuspensiones(xs => [...xs,{desde:'',hasta:'',nota:''}])}>Agregar suspensión</button></fieldset>
    <button className={BOTON}>Guardar término</button><p role="status">{mensaje}</p>
  </form></details>;
}
export function TableroTerminos({ compacto = false, busquedaExterna, permitirDemo = true }: { compacto?: boolean; busquedaExterna?: string; permitirDemo?: boolean }) {
  const { lista, hoy, guardar, error, modoDemo, setModoDemo } = useTerminos(); const [busqueda, setBusqueda] = useState(''); const [aviso, setAviso] = useState('');
  const [edicion, setEdicion] = useState<Termino | undefined>();
  const [avisosActivos, setAvisosActivos] = useState(false); const ultimoAviso = useRef('');
  const visibles = lista.filter(t => coincideBusqueda(busquedaExterna ?? busqueda, [t.radicado,t.alias,t.despacho,t.actuacion])).sort((a,b) => SEMAFORO[evaluar(a,hoy).color].orden - SEMAFORO[evaluar(b,hoy).color].orden || calcular(a).vencimiento.localeCompare(calcular(b).vencimiento));
  const urgentes = lista.filter(t => !t.ejemplo && t.confirmado && ['rojo','amarillo','vencido'].includes(evaluar(t,hoy).color));
  const claveAviso = `${hoy}:${urgentes.map(t => `${t.id}:${evaluar(t,hoy).color}`).sort().join('|')}`;
  const cantidadUrgentes = urgentes.length;
  useEffect(() => {
    if (!avisosActivos || Notification.permission !== 'granted' || ultimoAviso.current === claveAviso) return;
    try {
      new Notification('Términos de Atalaya', { body: `${cantidadUrgentes} términos registrados requieren revisión.`, tag: 'atalaya-terminos' });
      ultimoAviso.current = claveAviso;
    } catch { /* El estado visible del tablero sigue disponible si el navegador bloquea el aviso. */ }
  }, [avisosActivos, claveAviso, cantidadUrgentes]);
  async function notificar() {
    if (!('Notification' in window)) { setAviso('Este navegador no admite notificaciones.'); return; }
    try {
      if (await Notification.requestPermission() !== 'granted') { setAviso('No se activaron las notificaciones.'); return; }
      new Notification('Términos de Atalaya', { body: `${cantidadUrgentes} términos registrados requieren revisión.`, tag: 'atalaya-terminos' });
      ultimoAviso.current = claveAviso;
      setAvisosActivos(true);
      setAviso('Avisos activados mientras esta página esté abierta. Se revisa la fecha cada minuto; no se ejecuta en segundo plano.');
    } catch { setAviso('No se pudo enviar el aviso en este navegador.'); }
  }
  return <section className="mx-auto max-w-pagina px-4 py-6 min-w-0"><div className="my-4" role="group" aria-label="Datos del tablero"><button type="button" className={BOTON} aria-pressed={!modoDemo} onClick={() => setModoDemo(false)}>Mis términos registrados</button>{permitirDemo && <button type="button" className={BOTON} aria-pressed={modoDemo} onClick={() => setModoDemo(true)}>Modo demostración</button>}<p>{modoDemo ? 'Datos ficticios. Los términos propios no se muestran en esta vista.' : 'Datos registrados por usted. Confirme las fechas en el expediente.'}</p></div><h2 className="titular text-titulo-2">Términos · cálculo según datos registrados</h2><p role="note" className="nota-terminos my-4">{NOTA_TERMINOS}</p><p className="text-meta mb-4">Más de 5 días hábiles: A tiempo. De 2 a 5: Atención. 1 día restante o el día del vencimiento: Vence pronto. Fecha pasada: Vencido. Sin fecha confirmada: Sin confirmar.</p>{busquedaExterna === undefined && <Buscar valor={busqueda} cambiar={setBusqueda} />}{error && <p role="alert">{error}</p>}
    {!compacto && <><FormularioTermino key={edicion?.id ?? "nuevo"} inicial={edicion} guardar={t => { guardar(t); setEdicion(undefined); }} /><button type="button" onClick={notificar} className={BOTON}>Permitir y recibir avisos del navegador</button>{avisosActivos && <button type="button" className={BOTON} onClick={() => { setAvisosActivos(false); setAviso('Avisos desactivados en esta página.'); }}>Desactivar avisos</button>}<p role="status">{aviso}</p></>}
    {!visibles.length && <p role="status">No hay términos que coincidan con su búsqueda.</p>}{visibles.map(t => <DetalleTermino key={t.id} t={t} hoy={hoy} editar={compacto ? undefined : t => { setEdicion(t); document.getElementById("formulario-termino")?.scrollIntoView({block:"start"}); }} />)}
  </section>;
}
