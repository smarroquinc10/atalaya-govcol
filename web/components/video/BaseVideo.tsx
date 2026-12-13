'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { MarcaGovcol } from '../marca/Marca';

export function AvisoVideo({ children }: { children?: ReactNode }) {
  return <p className="v-aviso"><strong>Ejemplo ilustrativo</strong>{children && <> · {children}</>}</p>;
}
export function MarcoVideo({ ruta, children }: { ruta: string; children: ReactNode }) {
  return <section className="v-browser"><div className="v-browser-bar"><span aria-hidden="true">● ● ●</span><Link href={ruta}>atalayagovcol.tech{ruta}</Link></div><p className="v-etiqueta-prototipo">Pantallas del prototipo · datos ficticios</p>{children}</section>;
}
export function CabeceraVideo() {
  const links = [['/ingresar','Ingresar'],['/consulta','Consulta'],['/ayuda','Ayuda'],['/presentacion/bandeja','Bandeja · ejemplo'],['/cartera','Mi cartera'],['/mi-cuenta','Mi cuenta'],['/agenda','Agenda'],['/terminos','Términos'],['/fuentes','Fuentes · sin consulta'],['/registrar','Registrar'],['/como-funciona','Cómo funciona']];
  return <><header className="v-header"><Link href="/" aria-label="Atalaya GovCol"><MarcaGovcol /></Link><nav aria-label="Navegación de la presentación">{links.map(([href, texto]) => <Link key={href} href={href}>{texto}</Link>)}</nav></header><div className="v-role">Está viendo como: Abogado independiente · Cartera personal · <Link href="/seleccionar-perfil">Cambiar</Link><AvisoVideo>Cifras y rol de la presentación; no acreditan consultas. Los enlaces abren las funciones del sitio.</AvisoVideo></div></>;
}
export function ModalVideo({ titulo, boton, children, desdeNovedad = false }: { titulo: string; boton: string; children: ReactNode; desdeNovedad?: boolean }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (desdeNovedad && new URLSearchParams(window.location.search).get('novedad') === '1') dialogo.current?.showModal();
  }, [desdeNovedad]);
  return <><button className="v-button" onClick={() => dialogo.current?.showModal()}>{boton}</button><dialog ref={dialogo} className="v-modal" aria-label={titulo} onClick={e => { if (e.target === e.currentTarget) dialogo.current?.close(); }}><div className="v-modal-top"><h2>{titulo}</h2><button autoFocus onClick={() => dialogo.current?.close()} aria-label={'Cerrar ' + titulo}>Cerrar ×</button></div>{children}</dialog></>;
}
