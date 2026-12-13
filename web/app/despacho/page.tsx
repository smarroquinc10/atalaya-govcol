import {Despacho} from '@/components/Despacho';
import {Dinamico} from '@/components/Dinamico';
import {RevisionSirna} from '@/components/RevisionSirna';
export default function Pagina(){return <section className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Procesos del despacho</h1><p>Qué está viendo: los procesos públicos del despacho de su cuenta, sus fechas publicadas y la guía de revisión profesional.</p><Dinamico><Despacho/></Dinamico><RevisionSirna/></section>;}
