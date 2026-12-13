import { Suspense, type ReactNode } from 'react';
import { connection } from 'next/server';
// Envuelve pantallas que dependen de la fecha de hoy o del navegador: se arman en cada solicitud.
async function Interno({ children }: { children: ReactNode }) { await connection(); return <>{children}</>; }
export function Dinamico({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="mx-auto max-w-pagina px-4 py-8">Cargando…</p>}><Interno>{children}</Interno></Suspense>;
}
