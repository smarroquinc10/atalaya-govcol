'use client';
import type { ComponentProps } from 'react';
import { cargarDocumentos, pedidoDocumental } from '@/lib/documentos-ficha';
import { DocumentosConsulta } from './DocumentosConsulta';

export function DocumentosDesplegables(props: ComponentProps<typeof DocumentosConsulta>) {
  return <details onToggle={evento => {
    if (!evento.currentTarget.open) return;
    const pedido = pedidoDocumental(props.a, props.radicado, props.fuente);
    if (pedido) void cargarDocumentos(pedido);
  }}><summary className="enlace-tactil">Documentos y anexos</summary><DocumentosConsulta {...props} /></details>;
}
