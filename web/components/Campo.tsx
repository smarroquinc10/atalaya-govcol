"use client";
import { useId, useRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';
import { bloquesRadicado, formatoEntrada, fuenteRadicado, limpiarRadicado } from '@/lib/radicado';
type Base = { etiqueta: string; ayuda?: ReactNode; error?: string; contador?: ReactNode };
type Props = Base & (
  | ({ como?: 'input' } & InputHTMLAttributes<HTMLInputElement>)
  | ({ como: 'select' } & SelectHTMLAttributes<HTMLSelectElement>)
  | ({ como: 'textarea' } & TextareaHTMLAttributes<HTMLTextAreaElement>)
);
export function Campo(props: Props) {
  const generado = useId(); const { etiqueta, ayuda, error, contador, ...control } = props;
  const id = props.id ?? generado;
  const comunes = { id, className: 'campo-control', 'aria-invalid': !!error, 'aria-describedby': [ayuda && `${id}-ayuda`, error && `${id}-error`, contador && `${id}-contador`].filter(Boolean).join(' ') || undefined };
  let entrada;
  if (control.como === 'select') { const { como, ...resto } = control; entrada = como && <select {...resto} {...comunes} />; }
  else if (control.como === 'textarea') { const { como, ...resto } = control; entrada = como && <textarea {...resto} {...comunes} />; }
  else { const { como, ...resto } = control; entrada = <input {...resto} {...comunes} data-control={como ?? 'input'} />; }
  return <div className="campo"><label htmlFor={id} className="text-ui font-medium">{etiqueta}</label>{entrada}
    {contador ? <p id={`${id}-contador`} className="campo-contador text-meta text-texto-2">{contador}</p> : null}
    {ayuda ? <div id={`${id}-ayuda`} className="text-meta text-texto-2">{ayuda}</div> : null}
    {error ? <p id={`${id}-error`} className="text-meta text-falla-texto" role="alert"><span aria-hidden="true">▲ </span>{error}</p> : null}
  </div>;
}
export function CampoRadicado({ value, onChange, disabled = false }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const referencia = useRef<HTMLInputElement | null>(null);
  const limpio = limpiarRadicado(value); const fuente = fuenteRadicado(value);
  const error = !limpio ? '' : !/^\d+$/.test(limpio) ? 'Use solo dígitos; puede pegar guiones, espacios o puntos.' : limpio.length !== 23 ? 'Complete los 23 dígitos del radicado.' : '';
  function cambiar(e: React.ChangeEvent<HTMLInputElement>) {
    referencia.current = e.target;
    const posicion = limpiarRadicado(e.target.value.slice(0,e.target.selectionStart ?? 0)).length;
    const formato = formatoEntrada(e.target.value); onChange(formato);
    requestAnimationFrame(() => { let cursor = 0, n = 0; while (cursor < formato.length && n < posicion) { if (/\d/.test(formato[cursor])) n++; cursor++; } referencia.current?.setSelectionRange(cursor,cursor); });
  }
  const nombres = ['Departamento y municipio','Entidad','Especialidad','Despacho','Año','Consecutivo','Recurso'];
  return <Campo etiqueta="Radicado de 23 dígitos" value={value} onChange={cambiar} disabled={disabled} inputMode="numeric" autoComplete="off" placeholder="11001 31 03 012 2025 90456 00" contador={`${limpio.replace(/\D/g,'').length} de 23 dígitos`} error={error}
    ayuda={<><p>Escriba o pegue el radicado. Los separadores se acomodan automáticamente.</p><p role="status">{fuente ? `Fuente prevista: ${fuente}. La consulta confirmará si tiene información del proceso.` : 'La entidad (dígitos 6 y 7) determina la fuente.'}</p>{limpio.length === 23 && !error ? <p className="lectura-radicado">{bloquesRadicado(limpio).map((b,i) => `${nombres[i]}: ${b}`).join(' · ')}</p> : null}</>} />;
}
