import { fechaHora as fechaVisible } from "@/lib/formato";
import type {ActuacionConsulta} from '@/lib/cartera';
export function SelloCaptura({sello}:{sello:ActuacionConsulta['sello']}) {
  if(!sello)return null;
  return <p className="text-meta break-all">Sello: capturado el {fechaVisible(sello.capturado)} · huella {sello.huella.slice(0,8)}… <a className="enlace-tactil" href={`/verificar-sello?huella=${sello.huella}`}>Verificar</a></p>;
}
