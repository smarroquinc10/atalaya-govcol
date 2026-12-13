'use client';
import { useState } from 'react';
import Link from 'next/link';
import { procesosVideo } from '@/lib/video';
import { radicadoVideo as formatoRadicado } from '@/lib/video';
import { AvisoVideo, CabeceraVideo, MarcoVideo, ModalVideo } from './BaseVideo';

export function SelloVideo() {
  return <section className="v-panel"><h2>Sello de procedencia</h2><h3>CPNU <span className="v-check">✓</span></h3><p>Consultado</p><strong>11 dic. 2026 · 06:15</strong><p><a href="https://consultaprocesos.ramajudicial.gov.co/Procesos/Index" target="_blank" rel="noreferrer">Verificar en la fuente oficial ↗</a></p><div className="v-huella"><p>Huella digital SHA-256</p><code>76fa1be1491ac2c247b64161820a8cb5ff0d3863576e7ba1deb4f7b65b427926</code></div><AvisoVideo>Huella literal del video, no calculada sobre este expediente. No acredita autenticidad ni fecha oficial.</AvisoVideo></section>;
}
export function EstampadoVideo() {
  return <section className="v-estampado"><div className="v-panel"><h2>Fallo de tutela de primera instancia</h2><p>Decisión registrada · 10 dic. 2026</p></div><div className="v-sello-circular"><span>• FECHA • HORA • HUELLA • FUente •</span><strong>✓</strong><b>11 DIC 2026<br />06:15</b></div><AvisoVideo>Sello visual de la presentación. No es una certificación judicial.</AvisoVideo></section>;
}
export function FichaVideo({ cabecera = true }: { cabecera?: boolean }) {
  const p = procesosVideo()[0];
  const [copiado, setCopiado] = useState('');
  async function copiar() {
    try { await navigator.clipboard.writeText(p.radicado); setCopiado('Radicado copiado.'); }
    catch { setCopiado('No se pudo copiar. Seleccione el radicado para copiarlo.'); }
  }
  return <div className="video-ui"><MarcoVideo ruta="/proceso/tutela-cartagena-003">{cabecera && <CabeceraVideo />}<div className="v-contenido"><Link href="/bandeja">← Volver a la bandeja</Link><div className="v-panel v-dos"><div><p>Radicado</p><h1 className="v-radicado">{formatoRadicado(p.radicado)}</h1><button onClick={() => void copiar()}>Copiar radicado</button><p role="status">{copiado}</p><p>Partes no incluidas en el catálogo público.</p></div><dl><dt>Alias</dt><dd>Proceso público de Manizales</dd><dt>Despacho</dt><dd>{p.resultado.despacho}</dd><dt>Clase de proceso</dt><dd>Sin dato en la fuente</dd><dt>Especialidad</dt><dd>Civil</dd><dt>Plataforma del expediente</dt><dd>{p.resultado.fuente}</dd></dl></div><p>La dirección conserva el identificador del video. La ficha muestra un caso real del catálogo; el ejemplo de tutela que sigue es independiente.</p><h2>Fuentes de este proceso</h2><a href={p.resultado.enlace} target="_blank" rel="noreferrer">{p.resultado.fuente} ↗</a><p>{p.resultado.actuaciones[0]?.fecha} · {p.resultado.actuaciones[0]?.tipo}</p><Link href={'/proceso/' + p.radicado}>Abrir ficha real completa</Link><section className="v-panel"><AvisoVideo>Actuación de tutela del video. No pertenece al proceso real de arriba ni constituye notificación.</AvisoVideo><div className="v-tabla-scroll"><table className="v-actuaciones"><thead><tr><th>N.º</th><th>FECHA DE ACTUACIÓN</th><th>ACTUACIÓN</th></tr></thead><tbody><tr><td>002</td><td>10 dic. 2026</td><td><h3>Fallo de tutela de primera instancia <span className="v-badge">Para revisar</span></h3><ModalVideo titulo="Novedad de tutela" boton="No leída · Abrir novedad"><ExtractoTutela /></ModalVideo><ExtractoTutela /><p>CPNU ¹ · CORREO ²</p><a className="v-button" href="https://consultaprocesos.ramajudicial.gov.co/Procesos/Index" target="_blank" rel="noreferrer">↗ Abrir portal oficial de CPNU</a><details><summary>Ver la procedencia completa</summary><h3>Misma actuación en 2 fuentes</h3><p>1 | CPNU | Modo demostración · consultado en CPNU el 11 dic. 2026, 06:15 (simulado)</p><p>2 | CORREO | Modo demostración · recibido el 11 dic. 2026, 06:02 (simulado)</p><ModalVideo titulo="Original en su buzón de correo" boton="Original en su buzón de correo"><AvisoVideo>El correo del video no está disponible. Atalaya no accede a su buzón.</AvisoVideo></ModalVideo></details><ModalVideo titulo="Sello de procedencia" boton="Sello de procedencia"><SelloVideo /></ModalVideo></td></tr></tbody></table></div></section></div></MarcoVideo><EstampadoVideo /></div>;
}
function ExtractoTutela() {
  return <><blockquote className="v-extracto">Tutelar el derecho fundamental a la salud. Ordenar a la accionada autorizar el servicio en un término de cuarenta y ocho (48) horas. Esta decisión puede impugnarse dentro de los tres (3) días siguientes a su notificación. <sup>1,2</sup></blockquote><p>Explicación en lenguaje claro: El juez decidió la tutela a favor de la accionante.</p><p className="v-pequeno">Explicación redactada por un modelo de lenguaje. Puede contener errores. El texto original está al lado y es el que vale.</p><AvisoVideo>Texto de la presentación, sin efecto en los términos de su proceso.</AvisoVideo></>;
}
