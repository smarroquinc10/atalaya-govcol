import type { Metadata } from 'next';
import { TableroTerminos } from '@/components/TableroTerminos';
export const metadata: Metadata = { title: 'Términos' };
export default function Terminos() { return <><h1 className="titular text-titulo-1 mx-auto max-w-pagina px-4 pt-8">Términos</h1><TableroTerminos /></>; }
