'use client';
import {SemaforoPlazo} from '../SemaforoPlazo';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { estadoSemaforo, FUENTES_VIDEO, procesosVideo } from '@/lib/video';
import { radicadoVideo as formatoRadicado } from '@/lib/video';
import { MarcaGovcol, Simbolo } from '../marca/Marca';
import { AvisoVideo, ModalVideo } from './BaseVideo';

export function FuentesVideo() {
  return <section className="v-panel"><h2>Seis fuentes, una sola bandeja</h2><div className="v-fuentes"><svg className="v-conexiones" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">{["M250 50 C360 50 350 150 500 150", "M250 150 H500", "M250 250 C360 250 350 150 500 150", "M750 50 C640 50 650 150 500 150", "M750 150 H500", "M750 250 C640 250 650 150 500 150"].map(d => <g key={d}><path d={d} /><path d={d} className="v-pulso" /></g>)}</svg><div>{FUENTES_VIDEO.slice(0, 3).map((f, i) => <Fuente key={f} nombre={f} indice={i} />)}</div><div className="v-hub"><Simbolo tono="negativo" /></div><div>{FUENTES_VIDEO.slice(3).map((f, i) => <Fuente key={f} nombre={f} indice={i + 3} />)}</div></div><AvisoVideo>Los checks representan la conexión del video. No acreditan consultas ni acceso al correo.</AvisoVideo><Link href="/fuentes">Consultar el estado y alcance real de las fuentes</Link></section>;
}
function Fuente({ nombre, indice }: { nombre: string; indice: number }) {
  return <div className="v-fuente" style={{ animationDelay: `${indice * .35}s` }}><span>{nombre}</span><span className="v-check" aria-label="Conexión ilustrativa">✓</span></div>;
}
export function DocumentoVideo() {
  return <section><h2>Auto que fija fecha de audiencia</h2><AvisoVideo>No es una notificación oficial. Documento y anexos de la presentación.</AvisoVideo><div className="v-documentos"><article className="v-documento"><span className="v-marca-ficticio">FICTICIO</span><h3>DESPACHO FICTICIO DEL VIDEO</h3><p>Bogotá, D. C., once (11) de diciembre de 2026</p><p className="v-radicado">Radicado: 00000 31 03 000 2099 00001 00</p><p>Asunto: Fija fecha de audiencia inicial</p><p>Vencido el término de traslado, el Despacho dispone señalar fecha para la audiencia inicial prevista en el artículo 372 del Código General del Proceso, la cual se celebrará el día <mark>22 de enero de 2027, a las 9:00 a. m.</mark></p><p>NOTIFÍQUESE Y CÚMPLASE</p><p>Anexos: tres (3) archivos</p><small>Documento ficticio de demostración</small></article><aside>{['Constancia de traslado', 'Enlace de la audiencia', 'Lista de asistentes'].map((t, i) => <article className="v-panel" key={t}><h3>Anexo {i + 1}</h3><p>{t} · PDF</p><AvisoVideo>Vista previa simulada; sin archivo PDF adjunto.</AvisoVideo></article>)}</aside></div></section>; // FICTICIO: identificador exclusivo del guion
}
export function AlertaVideo() {
  return <section className="v-alerta"><span className="v-check" aria-hidden="true">✓</span><div><p>Novedad · hoy, 06:15</p><strong>Auto que fija fecha de audiencia</strong><p className="v-radicado">00000 31 03 000 2099 00001 00</p><AvisoVideo>No es una notificación oficial.</AvisoVideo></div><ModalVideo titulo="Auto que fija fecha de audiencia" boton="Abrir documento" desdeNovedad><DocumentoVideo /></ModalVideo></section>; // FICTICIO: identificador exclusivo del guion
}
export function EtapasVideo() {
  const etapas = ['Demanda', 'Reparto', 'Admisión', 'Notificación', 'Audiencia inicial', 'Pruebas', 'Alegatos', 'Sentencia', 'Recursos'];
  return <section className="v-panel"><p>contencioso</p><h2>Proceso de ejemplo</h2><p className="v-radicado">00000 33 03 000 2025 90012 00</p><AvisoVideo>Por verificar con la norma. No es un plazo legal ni una predicción.</AvisoVideo><ol className="v-etapas">{etapas.map((e, i) => <li key={e} data-estado={i < 4 ? 'completa' : i === 4 ? 'actual' : 'pendiente'} aria-current={i === 4 ? 'step' : undefined}>{i === 4 && <span className="v-tooltip">Va en la mitad</span>}<span className="v-segmento" />{e}</li>)}</ol><h3>Fase 5 de 9: Audiencia inicial</h3><p>Sigue: Audiencia de pruebas · faltan 4 etapas</p></section>; {/* FICTICIO: radicado ilustrativo del video */}
}
export function SemaforoVideo({ dias = 20 }: { dias?: number }) {
  const [paso, setPaso] = useState<number | null>(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  useEffect(() => {
    if (!reproduciendo) return;
    const reloj = setInterval(() => setPaso(p => ((p ?? 0) + 1) % 5), 1000);
    return () => clearInterval(reloj);
  }, [reproduciendo]);
  const valor = paso === null ? dias : [20, 7, 5, 2, 1][paso];
  const estado = estadoSemaforo(valor);
  return <section className="v-semaforo" data-color={estado.color}><div className="v-luces" aria-label={'Semáforo ' + estado.color}>{['rojo', 'amarillo', 'verde'].map(c => <span key={c} data-encendida={c === estado.color} className={'v-luz ' + c} />)}</div><div className="v-panel"><p>civil</p><h2>Contestación de la demanda</h2><p className="v-radicado">00000 31 03 000 2099 00001 00</p><p className="v-contador"><strong>{valor}</strong><span>{valor === 1 ? 'día hábil' : 'días hábiles'}<br />para que venza el término</span></p><SemaforoPlazo tono={estado.color} detalle={estado.color === 'amarillo' ? 'se acerca el término' : estado.color === 'rojo' ? 'actúa hoy' : undefined} /><p className="v-pequeno">Cálculo según datos registrados</p><p className="v-aviso-semaforo">Ejemplo de colores. No calcula términos de su proceso.</p><AvisoVideo>No es un cómputo oficial. Verifique el término en el expediente.</AvisoVideo><button onClick={() => { setPaso(0); setReproduciendo(!reproduciendo); }}>{reproduciendo ? 'Pausar semáforo' : 'Reproducir semáforo'}</button></div></section>; // FICTICIO: identificador exclusivo del guion
}
export function EstadisticasVideo() {
  const tipos: [string, number][] = [['civil', 6], ['contencioso', 3], ['laboral', 1], ['familia', 1], ['tutela', 1]];
  const reales = procesosVideo().slice(0, 4);
  return <section><AvisoVideo>Cifras y orden de prioridad del video; no describen el estado jurídico de los expedientes ficticios.</AvisoVideo><div className="v-dos"><div><article className="v-panel"><h2>Procesos por tipo</h2>{tipos.map(([t, n]) => <div className="v-barra" key={t}><span>{t}</span><span style={{ width: `${n / 6 * 100}%` }} /><strong>{n}</strong></div>)}</article><article className="v-panel"><h2>Procesos por fuente</h2><div className="v-dos"><div className="v-dona" role="img" aria-label="Ejemplo ilustrativo: 12 procesos, 3 por fuente"><span>12</span></div><ul>{['CPNU', 'SAMAI', 'Publicaciones', 'Audiencias'].map(f => <li key={f}>{f} <strong>3</strong></li>)}</ul></div></article></div><article className="v-panel"><h2>Qué atender primero</h2>{reales.map((p, i) => <div className={'v-prioridad ' + (i === 0 ? 'v-primero' : '')} key={p.radicado}>{i === 0 && <span className="v-badge">Atienda este primero</span>}<p>{p.especialidad}</p><Link href={'/presentacion/proceso/' + p.radicado} className="v-radicado">{formatoRadicado(p.radicado)}</Link><p>{p.resultado.despacho}</p><SemaforoPlazo tono={i === 0 ? 'rojo' : i === 3 ? 'verde' : 'amarillo'} compacto /></div>)}</article></div></section>;
}
export function EscalaVideo({ cantidad = 1000 }: { cantidad?: number }) {
  const reales = procesosVideo();
  return <section className="v-escala"><div className="v-mosaico" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <div key={i}>{formatoRadicado(reales[i % reales.length].radicado)}<br />Proceso · {reales[i % reales.length].resultado.fuente}</div>)}</div><div className="v-escala-cifra"><strong>{cantidad.toLocaleString("es-CO")} procesos</strong><AvisoVideo>Cifra y mosaico de presentación; no es una cartera consultada.</AvisoVideo></div></section>;
}
export function ImportacionVideo() {
  return <section className="v-panel v-importacion"><h3>mis_radicados.xlsx · 300 radicados</h3><AvisoVideo>Animación de importación del video. No carga ni consulta expedientes.</AvisoVideo><div className="v-radicados-volando" aria-hidden="true">{procesosVideo().slice(0, 12).map((p, i) => <span style={{ animationDelay: `${i * .12}s` }} key={p.radicado}>{formatoRadicado(p.radicado)}</span>)}</div><MarcaGovcol /></section>;
}
