import { fechaHora as fechaVisible } from "@/lib/formato";
import type {ActuacionConsulta} from '@/lib/cartera';
import {urlSegura} from '@/lib/cartera';
export function SelloCaptura({sello}:{sello:ActuacionConsulta['sello']}) {
  if(!sello)return null;
  return <details className="my-3 border border-filete bg-hoja p-3 text-meta">
    <summary className="enlace-tactil">Sello de procedencia · {sello.fuente} · {fechaVisible(sello.capturado)}</summary>
    <p>Capturado el {fechaVisible(sello.capturado)}</p>
    <p className="break-all">Huella digital SHA-256: {sello.huella}</p>
    {urlSegura(sello.url) && <a className="enlace-tactil" href={sello.url} target="_blank" rel="noreferrer">Verificar en la fuente oficial (otra pestaña)</a>}
    {/^[a-f0-9]{64}$/i.test(sello.huella)&&<a className="enlace-tactil" href={`/verificar-sello?huella=${encodeURIComponent(sello.huella)}`}>Verificar integridad de la captura</a>}
    <p>La huella permite comparar la captura guardada; no acredita autenticidad, notificación ni valor probatorio por sí sola.</p>
  </details>;
}
