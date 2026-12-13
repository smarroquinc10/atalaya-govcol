import type { ReactNode } from 'react';
import { SEMAFORO, type EstadoTermino } from '../lib/terminos';
import { AVISO_COLORES } from '../lib/vistas-proceso';

const PALETA: Record<EstadoTermino, readonly [string, string, string]> = {
  verde: ['#ECFDF3', '#16A34A', '#15803D'],
  amarillo: ['#FEF9C3', '#CA8A04', '#854D0E'],
  rojo: ['#FEE2E2', '#DC2626', '#991B1B'],
  vencido: ['#3B0808', '#DC2626', '#FECACA'],
  gris: ['#F1F5F9', '#CBD5E1', '#64748B'],
};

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
