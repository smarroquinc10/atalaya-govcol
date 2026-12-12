import { REINTENTOS_DEMO } from '@/data/demo';
export function ReintentosFuente() {
  const r = REINTENTOS_DEMO;
  return <div className="text-meta my-3"><p>Próximo reintento: {r.proximo} · intento {r.intento} de {r.maximo}</p><details><summary className="enlace-tactil">Historial de intentos (datos ficticios)</summary><ol>{r.historial.map(h => <li key={h.hora}>{h.hora} · {h.resultado}</li>)}</ol><p>Se detiene al responder, agotar el presupuesto de cortesía o terminar la ventana de la mañana.</p></details></div>;
}
