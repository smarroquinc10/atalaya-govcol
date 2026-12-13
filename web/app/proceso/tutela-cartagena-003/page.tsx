import Link from 'next/link';
export const metadata = { title: 'Proceso ilustrativo del video', robots: { index: false, follow: false } };
export default function Pagina() {
  return <section className="mx-auto max-w-lectura px-4 py-8">
    <h1 className="titular text-titulo-1">El proceso del video era ilustrativo</h1>
    <p className="my-4">Esta dirección aparece en la presentación. Sus nombres, radicado y actuaciones no corresponden a un expediente público verificado. Por eso no se muestran como hechos.</p>
    <p>Para abrir una ficha real, consulte el radicado de 23 dígitos. La ficha mostrará únicamente la información que entregue la fuente pública.</p>
    <Link className="enlace-tactil mt-4" href="/consulta">Consultar un proceso público</Link>
    <Link className="enlace-tactil" href="/bandeja">Volver a Mis procesos</Link>
  </section>;
}
