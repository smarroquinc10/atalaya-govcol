'use client';
import { useState } from 'react';
import Link from 'next/link';
import {LineaFases} from '../LineaFases';
import { procesosVideo } from '@/lib/video';
import { radicadoVideo as formatoRadicado } from '@/lib/video';
import { AvisoVideo, CabeceraVideo, MarcoVideo, ModalVideo } from './BaseVideo';

export function SelloVideo() {
  return <section className="v-panel"><h2>Sello de procedencia</h2><p>La ficha real muestra la fuente y la fecha de consulta y, cuando está disponible, la huella calculada sobre la captura.</p><AvisoVideo>Este expediente ficticio no tiene captura oficial ni huella calculada.</AvisoVideo></section>;
}
export function EstampadoVideo() {
  return <section className="v-estampado"><div className="v-panel"><h2>Fallo de tutela de primera instancia</h2><p>Decisión registrada · 10 dic. 2026</p></div><div className="v-sello-circular"><span>• FECHA • HORA • HUELLA • FUENTE •</span><strong>Ejemplo, no es constancia</strong><b>11 DIC 2026<br />06:15</b></div><AvisoVideo>Sello visual de la presentación. No es una certificación judicial.</AvisoVideo></section>;
}
export function FichaVideo({ cabecera = true, radicado }: { cabecera?: boolean; radicado?:string }) {
  const p = procesosVideo().find(p=>p.radicado===radicado)??procesosVideo()[0];
  const [copiado, setCopiado] = useState('');
  async function copiar() {
    try { await navigator.clipboard.writeText(p.radicado); setCopiado('Radicado copiado.'); }
    catch { setCopiado('No se pudo copiar. Seleccione el radicado para copiarlo.'); }
  }
  return <div className="video-ui"><MarcoVideo ruta={"/presentacion/proceso/"+p.radicado}>{cabecera && <CabeceraVideo />}<div className="v-contenido"><Link href="/presentacion/bandeja">← Volver a la bandeja</Link><div className="v-panel v-dos"><div><p>Radicado</p><h1 className="v-radicado">{formatoRadicado(p.radicado)}</h1><button onClick={() => void copiar()}>Copiar radicado</button><p role="status">{copiado}</p><p>Expediente ficticio de la presentación.</p></div><dl><dt>Alias</dt><dd>Expediente ficticio</dd><dt>Despacho</dt><dd>{p.resultado.despacho}</dd><dt>Clase de proceso</dt><dd>Sin dato en la fuente</dd><dt>Especialidad</dt><dd>Civil</dd><dt>Plataforma del expediente</dt><dd>{p.resultado.fuente}</dd></dl></div><p>Todos los datos de esta ficha son ilustrativos. No describen un proceso real.</p><LineaFases tipo="civil" actuaciones={[]} hoy=""/><h2>Procedencia del ejemplo</h2><p>Guion de presentación; sin consulta a fuentes judiciales.</p><section className="v-panel"><AvisoVideo>Actuación ficticia del video; no constituye notificación.</AvisoVideo><div className="v-tabla-scroll"><table className="v-actuaciones"><thead><tr><th>N.º</th><th>FECHA DE ACTUACIÓN</th><th>ACTUACIÓN</th></tr></thead><tbody><tr><td>002</td><td>10 dic. 2026</td><td><h3>Fallo de tutela de primera instancia <span className="v-badge">Para revisar</span></h3><ModalVideo titulo="Novedad de tutela" boton="No leída · Abrir novedad"><ExtractoTutela /></ModalVideo><ExtractoTutela /><p>CPNU ¹ · CORREO ²</p><a className="v-button" href="https://consultaprocesos.ramajudicial.gov.co/Procesos/Index" target="_blank" rel="noreferrer">↗ Abrir portal oficial de CPNU</a><details><summary>Ver la procedencia completa</summary><h3>Misma actuación en 2 fuentes</h3><p>1 | CPNU | Modo demostración · consultado en CPNU el 11 dic. 2026, 06:15 (simulado)</p><p>2 | CORREO | Modo demostración · recibido el 11 dic. 2026, 06:02 (simulado)</p><ModalVideo titulo="Original en su buzón de correo" boton="Integración con el buzón · demostración"><AvisoVideo>El correo del video no está disponible. Atalaya no accede a su buzón.</AvisoVideo></ModalVideo></details><ModalVideo titulo="Sello de procedencia" boton="Sello de procedencia"><SelloVideo /></ModalVideo></td></tr></tbody></table></div></section></div></MarcoVideo><EstampadoVideo /></div>;
}
function ExtractoTutela() {
  return <><blockquote className="v-extracto">Tutelar el derecho fundamental a la salud. Ordenar a la accionada autorizar el servicio en un término de cuarenta y ocho (48) horas. Esta decisión puede impugnarse dentro de los tres (3) días siguientes a su notificación. <sup>1,2</sup></blockquote><p><strong>Esto no es el fallo.</strong> Explicación en lenguaje claro: El juez decidió la tutela a favor de la accionante.</p><p className="v-pequeno">Texto ilustrativo del guion; no explica una decisión judicial real.</p><AvisoVideo>Texto de la presentación, sin efecto en los términos de su proceso.</AvisoVideo></>;
}
