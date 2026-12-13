import {ReiniciarRecorrido} from '@/components/Recorrido';
import Link from 'next/link';
export default function Ayuda(){return <article className="pagina-institucional mx-auto max-w-lectura px-4 py-10">
<h1 className="titular text-titulo-1">Ayuda</h1><ReiniciarRecorrido/>
<h2 className="titular mt-6 text-titulo-2">Ciudadano: consultar sin cuenta</h2>
<p className="mt-2 text-[1.125rem]">Escriba el número del proceso, de 23 dígitos, en la página Consultar. Para varios procesos, ponga uno por línea o suba un archivo de Excel con los números en una columna.</p>
<p className="mt-3"><Link className="enlace-tactil" href="/consulta">Consultar un proceso</Link></p>
<h2 className="titular mt-8 text-titulo-2">Si tiene cuenta de abogado o de despacho de la Rama Judicial</h2>
<p className="mt-2 text-[1.125rem]">El perfil Entidad tiene un tablero de ejemplo para organizar dependencias y asignaciones. Al entrar por primera vez verá una bienvenida con las opciones principales. Puede verla otra vez aquí.</p>
<p className="mt-3"><Link className="enlace-tactil" href="/ayuda?bienvenida=1">Ver la bienvenida</Link></p>
<h2 className="titular mt-8 text-titulo-2">Qué significan los colores</h2>
<p className="mt-2 text-[1.125rem]">Verde: plazo al día. Amarillo: plazo por vencerse. Rojo: plazo vencido. Los colores son una ayuda de Atalaya y no reemplazan el cómputo oficial de términos ni la notificación del despacho.</p>
</article>;}
