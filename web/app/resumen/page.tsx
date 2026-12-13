import { Dinamico } from '@/components/Dinamico';
import { Resumen } from '@/components/Resumen';
export default function Pagina() {
  return <section className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Resumen</h1><Dinamico><Resumen /></Dinamico></section>;
}
