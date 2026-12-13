import type { ReactNode } from 'react';
import { SEMAFORO, type EstadoTermino } from '../lib/terminos';
import { AVISO_COLORES } from '../lib/vistas-proceso';
import { plazoProceso } from '../lib/mis-procesos';
import type { ProcesoLocal } from '../lib/cartera';
import { formatoRadicado } from '../lib/formato';

const PALETA: Record<EstadoTermino, readonly [string, string, string]> = {
  verde: ['#ECFDF3', '#16A34A', '#15803D'],
  amarillo: ['#FEF9C3', '#CA8A04', '#854D0E'],
  rojo: ['#FEE2E2', '#DC2626', '#991B1B'],
  vencido: ['#3B0808', '#DC2626', '#FECACA'],
  gris: ['#F1F5F9', '#CBD5E1', '#475569'],
};

export function LucesPlazo({ tono }: { tono: EstadoTermino }) {
  return <div className="plazo-luces" aria-hidden="true">{(['rojo', 'amarillo', 'verde'] as const).map(color =>
    <span key={color} className={`plazo-luz ${color}`} data-encendida={tono === color || (color === 'rojo' && tono === 'vencido')} />
  )}</div>;
}

export function SemaforoProceso({ proceso, hoy }: { proceso: ProcesoLocal; hoy: string }) {
  const plazo = plazoProceso(proceso, hoy);
  return <section className="plazo-destacado" aria-label="Semáforo del proceso">
    <LucesPlazo tono={plazo.tono} />
    <div className="plazo-panel">
      <p className="text-meta">{proceso.datos['tipo de proceso'] || proceso.resultado?.tipo || 'Proceso judicial'}</p>
      <h2 className="titular text-titulo-2">{proceso.datos.alias || 'Plazo del proceso'}</h2>
      <p className="plazo-radicado">{formatoRadicado(proceso.radicado)}</p>
      <p className="plazo-contador">Días por confirmar</p>
      <SemaforoPlazo tono={plazo.tono} detalle={plazo.texto} />
      <p className="text-meta">Cálculo según datos registrados; confirme el término en el expediente.</p>
      <p className="text-meta">{AVISO_COLORES}</p>
    </div>
  </section>;
}

export function ResumenSemaforo({ procesos, hoy }: { procesos: ProcesoLocal[]; hoy: string }) {
  const tonos = procesos.map(p => plazoProceso(p, hoy).tono);
  const orden: EstadoTermino[] = ['vencido', 'rojo', 'amarillo', 'verde', 'gris'];
  return <ul aria-label="Resumen de plazos">{orden.map(tono => {
    const cantidad = tonos.filter(t => t === tono).length;
    return <li key={tono}><SemaforoPlazo tono={tono} detalle={`${cantidad} ${cantidad === 1 ? 'proceso' : 'procesos'}`} /></li>;
  })}</ul>;
}

export function SemaforoPlazo({ tono, detalle, compacto = false }: {
  tono: EstadoTermino; detalle?: ReactNode; compacto?: boolean;
}) {
  const [background, borde, color] = PALETA[tono];
  const { forma, texto } = SEMAFORO[tono];
  return <span className="semaforo-plazo" data-tono={tono} data-compacto={compacto} title={AVISO_COLORES}
    style={{ background, color, borderLeft: `${compacto ? 3 : 4}px solid ${borde}` }}>
    <strong>{forma} {texto}</strong>{detalle && <span> · {detalle}</span>}
  </span>;
}
