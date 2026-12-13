import Link from 'next/link';
import {Recorrido} from '@/components/Recorrido';
export default function Ayuda(){return <article className="pagina-institucional mx-auto max-w-lectura px-4 py-10"><h1 className="titular text-titulo-1">Ayuda para empezar</h1><Recorrido/><Link className="enlace-tactil" href="/crear-cuenta">Abrir formulario de registro</Link><Link className="enlace-tactil" href="/registrar">Registrar mis procesos</Link></article>;}
