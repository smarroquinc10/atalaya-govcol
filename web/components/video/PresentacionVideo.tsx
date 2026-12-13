'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { escenasVideo, escenaEn, procesosVideo, FUENTES_VIDEO } from '@/lib/video';
import { radicadoVideo as formatoRadicado } from '@/lib/video';
import { MarcaGovcol } from '../marca/Marca';
import { AvisoVideo, MarcoVideo } from './BaseVideo';
import { BandejaVideo } from './BandejaVideo';
import { AlertaVideo, DocumentoVideo, EscalaVideo, EstadisticasVideo, EtapasVideo, FuentesVideo, ImportacionVideo, SemaforoVideo } from './ModulosVideo';
import { EstampadoVideo, FichaVideo, SelloVideo } from './FichaVideo';
import { MontajesVideo } from './MontajesVideo';
import { SirnaVideo } from './SirnaVideo';

const NUBE = ['11001 31 03 012 2025 90456 00','76001 31 03 007 2025 97655 00','05001 31 03 011 2025 95217 00','68001 31 03 024 2025 93106 00','76001 31 03 012 2024 93108 00','76001 31 03 072 2025 94884 00','76001 31 03 077 2025 97655 00','05001 31 03 021 2025 90777 00']; // FICTICIO: números transcritos del relato audiovisual, no consultados
const CORREOS = ['Notificación por estado', 'Traslado de la demanda', 'Auto interlocutorio', 'Se fija fecha', 'Requerimiento', 'Memorial recibido', 'Notificación electrónica', 'Actuación registrada', 'Copia del expediente', 'Oficio remisorio'];
const SUBTITULOS = [
  'Seis plataformas. Veinte correos. Mil páginas. Y un plazo que vence mañana... sin que nadie lo vea.',
  'Hoy, las firmas pagan plataformas privadas o ponen a alguien a revisar portales todos los días. Y el ciudadano ni siquiera sabe dónde buscar.',
  'Todo a la vista. Todo en un solo lugar. Todo a tiempo.',
  'Así nace Atalaya GovCol. Una atalaya es desde donde se ve todo y se avisa lo que se descubre. Desde aquí, nada se le escapa.',
  'Busque sus radicados y Atalaya consulta por usted las plataformas de la Rama.',
  'Seis fuentes, una sola bandeja.', 'Cada mañana, solo lo que cambió.', '¿Mil procesos?',
  'Filtre lo de hoy o lo que no ha revisado.', '¿Llegó un auto nuevo? Ahí está, con sus anexos, listo para leer.',
  'Vea en qué etapa va cada proceso y qué le falta.', 'El semáforo le avisa cuando se acerca un término,',
  'y sus estadísticas le dicen qué atender primero.', 'Cada dato muestra su fuente oficial y queda con sello de tiempo. Nadie puede desconocer lo que ya se decidió.',
  'Cada perfil ve lo que le corresponde, con los procesos reservados protegidos.',
  'Y los juzgados reciben solicitudes de acceso ya verificadas por SIRNA. Resultado simulado; no se consulta SIRNA.',
  'Menos tiempo buscando. Más tiempo resolviendo. Atalaya GovCol.',
];
export function ProblemaVideo({ segundo = 0, completo = false }: { segundo?: number; completo?: boolean }) {
  return <div className="v-problema"><div className="v-reloj" role="img" aria-label="Reloj de la presentación" hidden={!completo && segundo >= 1}><span>12</span><span>3</span><span>6</span><span>9</span><i /><b /></div><div className="v-dos" hidden={!completo && (segundo >= 2)}><div><h2>6 plataformas</h2><p>Ilustración del video. No escriba aquí.</p></div><div className="v-portales">{FUENTES_VIDEO.slice(0,5).map(f => <article key={f}><h3>{f}</h3><p>Portal de consulta</p><p>Consulta de procesos</p><div className="v-input-falso">Número de radicado...</div><span className="v-button">Consultar</span></article>)}</div></div><div className="v-dos" hidden={!completo && (segundo < 2 || segundo >= 3)}><h2>20 correos sin leer</h2><div className="v-correos">{CORREOS.map(c => <div key={c}><span>✉ {c}</span><span className="v-punto-rojo">●</span><small>Juzgado · sin leer</small></div>)}</div></div><div className="v-paginas" hidden={!completo && (segundo < 3 || segundo >= 5)}><h2>1.000 páginas</h2>{Array.from({ length: 9 }, (_, i) => <span key={i} style={{ animationDelay: `${i * .2}s` }} aria-hidden="true">▤</span>)}</div><div className="v-dos" hidden={!completo && (segundo < 5)}><h2>Un plazo que <em>vence mañana</em></h2><div className="v-calendario"><h3>Diciembre 2026</h3><div>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <b key={i}>{d}</b>)}<span />{Array.from({ length: 31 }, (_, i) => <span key={i} data-marcado={i === 14}>{i < 14 ? <span className="v-dia-tachado">{i + 1}<b>×</b></span> : i + 1}</span>)}</div><div className="v-calendario-portales" hidden={!completo && segundo < 7}>{["CPNU", "Correo institucional", "Copia del expediente", "Publicaciones Procesales"].map(f=><span key={f}>{f}</span>)}</div></div></div><AvisoVideo>Cifras y vencimiento de presentación.</AvisoVideo></div>;
}
export function DoloresVideo({ segundo = 8, completo = false }: { segundo?: number; completo?: boolean }) {
  return <div className="v-contenido"><div className="v-dispersion" hidden={!completo && segundo < 17.5} aria-label="Dispersión de portales y correos">{[...FUENTES_VIDEO,"Notificación por estado","Copia del expediente"].map((f,i)=><span key={f} style={{animationDelay:`${i*.08}s`}}>{f}</span>)}</div><div className="v-facturas" hidden={!completo && (segundo >= 11)}>{['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio'].map(m => <article className="v-panel" key={m}><div className="v-fila"><h2>Factura</h2><span className="v-badge">{m}</span></div><p>Plataforma privada de consulta judicial</p><p>Suscripción mensual / Se renueva automáticamente</p><strong>$ •••</strong></article>)}</div><div className="v-dos"><section className="v-panel" hidden={!completo && (segundo < 11 || segundo >= 15)}><div className={"v-dias" + (completo ? " v-dias-completos" : "")}>{['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map((d, i) => <h2 key={d} style={{ animationDelay: `${i}s` }}>{d}</h2>)}</div><h3>Revisar portales, uno por uno</h3><ul>{FUENTES_VIDEO.map(f => <li key={f}><span className="v-check">✓</span> {f === 'Correo' ? 'Correo institucional' : f}</li>)}</ul></section><section className="v-dudas" hidden={!completo && (segundo < 15)}><h2>¿Dónde buscar?</h2>{['¿CPNU?', '¿SAMAI?', '¿SIUGJ?', '¿Publicaciones?', '¿Juzgado 12?', '¿SGDE?'].map(t => <span key={t}>{t}</span>)}</section></div></div>;
}
export function MarcaVideo() {
  return <div className="v-marca"><AvisoVideo>Metáfora del video; no garantiza detectar todas las novedades.</AvisoVideo><MarcaGovcol tono="negativo" /><div className="v-haz" aria-hidden="true" /><div className="v-nube">{NUBE.map((numero, i) => <span key={numero}>{numero} {i % 2 === 0 && <b>Novedad</b>}</span>)}</div></div>;
}
export function RegistroEscena() {
  return <MarcoVideo ruta="/registrar"><div className="v-contenido"><h1>Registrar varios procesos</h1><p>Consulta real en la Rama Judicial. Hasta 20 consultas inmediatas y 300 procesos guardados por carga.</p><p>Puede importar cientos de filas. El servidor consulta una tanda y conserva el resto en cola. Solo se envían los radicados al consultar; los demás campos se guardan en su navegador.</p><AvisoVideo>Esta escena no realiza consultas. El servicio real depende del cupo y la disponibilidad de las fuentes.</AvisoVideo><div className="v-dos"><div><h3>Pegue los radicados</h3><div className="v-input-falso v-radicado">{formatoRadicado(procesosVideo()[0].radicado)}</div><p>Uno por línea o separados por coma, con o sin guiones.</p><Link className="v-button" href="/registrar">Revisar radicados</Link></div><div><h3>Subir archivo .xlsx, .xls o .csv</h3><p className="v-input-falso">Seleccionar archivo · Sin archivos seleccionados</p><p>La columna radicado debe ser de texto para conservar los 23 dígitos. Se detecta por su encabezado, en la primera hoja que la contenga. Al importar el CSV en Excel, seleccione Texto como tipo de la columna radicado.</p><Link href="/registrar">Plantilla .xlsx</Link> · <Link href="/registrar">Plantilla .csv</Link></div></div><h2>Formato del archivo</h2><ImportacionVideo /></div></MarcoVideo>;
}
export function PerfilesVideo() {
  const perfiles = [['Abogado', 'Su cartera completa', '/ingresar'], ['Ciudadano', 'Su propio proceso', '/consulta'], ['Entidad', 'Un tablero para el equipo', '/entidad'], ['Juzgado', 'Los procesos de su despacho', '/despacho']];
  const reales = procesosVideo();
  return <section className="v-contenido"><div className="v-perfiles">{perfiles.map(([p, texto, href]) => <Link key={p} href={href}><div className="v-foto-neutra" aria-hidden="true" /><h2>{p}</h2><p>{texto}</p>{p === 'Ciudadano' && <small>Público, sin cuenta</small>}{p === 'Juzgado' && <small>Rama Judicial</small>}{p === 'Entidad' && <small>Firma en el video · perfil Entidad</small>}{p === 'Abogado' && <small>Abogada en el video</small>}</Link>)}</div><div className="v-panel v-reserva"><p>Ejemplo · civil<br />{formatoRadicado(reales[0].radicado)} <span>Visible para su perfil</span></p><div><h2>Proceso reservado</h2><p>***** ** ** *** **** ***** ** <span aria-label="Acceso restringido">🔒</span></p></div><p>Ejemplo · laboral<br />{formatoRadicado(reales[9].radicado)} <span>Visible para su perfil</span></p></div><AvisoVideo>La fila enmascarada no contiene datos reservados. Si la fuente marca reserva, el resultado se excluye de la consulta pública. Los perfiles de ejemplo no acreditan autorización sobre un expediente.</AvisoVideo></section>;
}
export function CierreVideo() {
  return <section className="v-cierre"><MarcaGovcol tono="negativo" /><h2>Todo su proceso.<br />Un solo lugar.<br /><span>Ningún plazo perdido.</span></h2><AvisoVideo>Atalaya no garantiza la detección de novedades ni el cumplimiento de plazos. Verifique en la fuente oficial.</AvisoVideo><p>atalayagovcol.tech · Proyecto independiente · Prototipo con datos ficticios</p><p>Los expedientes del video son ficticios; cifras y simulaciones están rotuladas.</p></section>;
}
function ContenidoEscena({ id, segundo, completo = false, version = 2 }: { id: string; segundo: number; completo?: boolean; version?:1|2 }) {
  const contenido: Record<string, React.ReactNode> = {
    problema: <ProblemaVideo segundo={segundo} completo={completo} />, dolores: <DoloresVideo segundo={segundo} completo={completo} />,
    manifiesto: <div className="v-manifiesto"><p hidden={!completo && segundo >= 20}>Todo a la vista.</p><p hidden={!completo && (segundo < 20 || segundo >= 22)}>Todo en un solo lugar.</p><p hidden={!completo && segundo < 22}>Todo a tiempo.</p><AvisoVideo>Eslogan del video; no garantiza la detección de novedades ni el cumplimiento de plazos.</AvisoVideo></div>,
    marca: <MarcaVideo />, registro: <RegistroEscena />, fuentes: <FuentesVideo />,
    bandeja: <BandejaVideo key={version} version={version} />, escala: <EscalaVideo cantidad={Math.min(1000, Math.round(195 + Math.max(0, segundo - 44) * 1074))} />, filtros: <><BandejaVideo version={version} key={`${version}-${segundo < 47 ? "hoy" : "pendientes"}`} filtrosIniciales={segundo < 47} noRevisadosIniciales={segundo >= 47} /><MontajesVideo /></>,
    documento: completo ? <><AlertaVideo /><DocumentoVideo /></> : segundo < 50 ? <AlertaVideo /> : <DocumentoVideo />, etapas: <EtapasVideo />,
    semaforo: <SemaforoVideo dias={segundo < 57.5 ? 20 : segundo < 58 ? 7 : segundo < 59 ? 5 : segundo < 59.5 ? 2 : 1} />,
    estadisticas: <EstadisticasVideo />, ficha: completo ? <><FichaVideo /><SelloVideo /></> : segundo >= 67 ? <EstampadoVideo /> : segundo >= 65 ? <SelloVideo /> : <FichaVideo />,
    perfiles: <PerfilesVideo />, sirna: <SirnaVideo key={segundo >= 78 ? "vigente" : "pendiente"} verificado={segundo >= 78} />, cierre: <CierreVideo />,
  };
  return contenido[id];
}
export function PresentacionVideo({ completa = false }: { completa?: boolean }) {
  const [segundo, setSegundo] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [todas, setTodas] = useState(completa);
  const [version,setVersion] = useState<1|2>(2);
  const escenas = escenasVideo(version);
  const actual = escenaEn(segundo,version);
  const reducido = useSyncExternalStore(escucharMovimiento, movimientoReducido, () => false);
  useEffect(() => {
    if (!reproduciendo || segundo >= 89) return;
    const reloj = setInterval(() => setSegundo(s => Math.min(89, s + .25)), 250);
    return () => clearInterval(reloj);
  }, [reproduciendo, segundo]);
  function reproducir() {
    if (segundo >= 89) setSegundo(0);
    setTodas(false); setReproduciendo(segundo >= 89 || !reproduciendo);
  }
  return <div className="video-ui v-presentacion"><div className="v-controles"><label><span id="video-referencia">Video de referencia</span><select aria-labelledby="video-referencia" value={version} onChange={e=>{setVersion(e.target.value === "1" ? 1 : 2);setSegundo(0);setReproduciendo(false);}}><option value="1">Primer video</option><option value="2">Segundo video</option></select></label><button onClick={reproducir}>{reproduciendo && segundo < 89 ? 'Pausar presentación' : 'Reproducir presentación'}</button><label>Escena<select value={actual.id} onChange={e => { setSegundo(escenas.find(s => s.id === e.target.value)!.inicio); setReproduciendo(false); }}>{escenas.map((s, i) => <option key={s.id} value={s.id}>{i + 1}. {s.titulo}</option>)}</select></label><label>Momento de la presentación<input type="range" min="0" max="89" step="0.25" value={segundo} onChange={e => { setSegundo(Number(e.target.value)); setTodas(false); setReproduciendo(false); }} /></label><span>{Math.floor(segundo)} / 89 s</span><button aria-pressed={todas} onClick={() => { setTodas(!todas); setReproduciendo(false); }}>{todas ? 'Ver una escena' : 'Ver todas las escenas'}</button></div><p className="v-aviso">Recorrido de presentación · Expedientes ficticios. Atalaya no es canal oficial de notificación ni calcula términos oficiales.</p>{escenas.map((s, i) => <section key={s.id} data-escena={i + 1} data-testid={'escena-' + (i + 1)} className="v-escena" hidden={!todas && s.id !== actual.id}><div className="v-escena-titulo"><span>{String(i + 1).padStart(2, '0')} / 17</span><h2>{s.titulo}</h2></div><ContenidoEscena version={version} id={s.id} completo={todas || reducido} segundo={todas || reducido ? s.fin - .01 : segundo} /><p className="v-subtitulo">{SUBTITULOS[i]}</p></section>)}</div>;
}
function movimientoReducido() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
function escucharMovimiento(fn: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', fn);
  return () => media.removeEventListener('change', fn);
}
