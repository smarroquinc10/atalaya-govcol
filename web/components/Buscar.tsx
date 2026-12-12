"use client";
import { Campo } from './Campo';
export function Buscar({ valor, cambiar }: { valor: string; cambiar: (s: string) => void }) {
  return <Campo etiqueta="Buscar en esta vista" type="search" value={valor} onChange={e => cambiar(e.target.value)} placeholder="Radicado, alias, despacho o actuación" ayuda="Resultados instantáneos. Puede omitir tildes, mayúsculas y separadores del radicado." />;
}
