import {ReiniciarRecorrido} from '@/components/Recorrido';
import Link from 'next/link';
export default function Ayuda(){return <article className="pagina-institucional mx-auto max-w-lectura px-4 py-10">
<h1 className="titular text-titulo-1">Ayuda</h1><ReiniciarRecorrido/>
<h2 className="titular mt-6 text-titulo-2">Ciudadano: consultar sin cuenta</h2>
<p className="mt-2 text-[1.125rem]">Escriba el número del proceso, de 23 dígitos, en la página Consultar. Para varios procesos, ponga uno por línea o suba un archivo de Excel con los números en una columna.</p>
<p className="mt-3"><Link className="enlace-tactil" href="/consulta">Consultar un proceso</Link></p>
<h2 className="titular mt-8 text-titulo-2">Abogado: su cartera personal</h2>
<p className="mt-2 text-[1.125rem]">Consulte y guarde sus procesos, revise novedades y organice la agenda y los términos con los datos que usted confirma.</p>
<p className="mt-3"><Link className="enlace-tactil" href="/ayuda?bienvenida=1">Ver la bienvenida</Link></p>
<h2 className="titular mt-8 text-titulo-2">Entidad: trabajo por dependencias</h2><p>El tablero de ejemplo permite organizar dependencias, asignar procesos y exportar los registros. La exportación descarga un archivo a su equipo; usted decide con quién compartirlo. Los datos de este prototipo permanecen en este navegador: exporte un respaldo antes de borrarlos o cambiar de equipo. Entidad representa el trabajo en equipo del video; no habilita automáticamente una firma ni una conexión institucional.</p><h2 className="titular mt-8 text-titulo-2">Juzgado: despacho de la Rama Judicial</h2><p>Consulte los procesos del despacho y organice su carga y programación. La revisión del remitente es independiente de la autorización de acceso al expediente; la escena de SIRNA es una simulación.</p><h2 className="titular mt-8 text-titulo-2">Qué significan los colores</h2>
<p className="mt-2 text-[1.125rem]">Los colores acompañan un estado escrito; no reemplazan el cómputo oficial de términos ni la notificación del despacho.</p>
<ul className="leyenda-colores"><li><span data-color="verde">A tiempo</span> Verde: plazo al día.</li><li><span data-color="amarillo">Atención</span> Amarillo: se acerca el término.</li><li><span data-color="rojo">Vence pronto</span> Rojo: requiere revisión prioritaria.</li><li><span data-color="vencido">Vencido</span> Oscuro: la fecha registrada ya pasó.</li></ul></article>;}
