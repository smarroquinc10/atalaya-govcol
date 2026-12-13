import {TableroProfesional} from '@/components/TableroProfesional';
import {Dinamico} from '@/components/Dinamico';
export default function Pagina(){return <section className="mx-auto max-w-pagina px-4 py-8"><h1 className="titular text-titulo-1">Mi bandeja</h1><p>Qué está viendo: su cartera de procesos públicos, con actuaciones, fechas y agenda según la última consulta.</p><Dinamico><TableroProfesional/></Dinamico></section>;}
